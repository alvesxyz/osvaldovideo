import type React from "react";
import type { Caption as RemotionCaption } from "@remotion/captions";
import { fade } from "@remotion/transitions/fade";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CaptionSubtitle } from "@/components/remocn/caption-subtitle";
import { glitchCut } from "@/components/remocn/glitch-cut";
import { ClubPost } from "./cenas/anuncio";
import { FanComments } from "./cenas/comentarios";
import { GlitchPhrases } from "./cenas/frases";
import { NightPhone } from "./cenas/noite";
import { OddReveal } from "./cenas/revelacao";
import { Stats } from "./cenas/dados";
import { EndCard } from "./cenas/apelo";
import {
  allCaptions,
  glitchCuts,
  type Scene,
  scenes,
  validate,
  video,
} from "./scenes";
import { C, FONT, GlitchDefs, Grain, hasFile, MEDIUM, SAFE } from "./ui";

validate();

export const meta = {
  durationInFrames: Math.round(video.durationInSeconds * video.fps),
  fps: video.fps,
  width: video.width,
  height: video.height,
};

const TRANSITION_FRAMES = 12;

const SceneView: React.FC<{ s: Scene }> = ({ s }) => {
  switch (s.type) {
    case "club-post":
      return <ClubPost s={s} />;
    case "fan-comments":
      return <FanComments s={s} />;
    case "glitch":
      return <GlitchPhrases s={s} />;
    case "night-phone":
      return <NightPhone s={s} />;
    case "odd-reveal":
      return <OddReveal s={s} />;
    case "stats":
      return <Stats s={s} />;
    case "end-card":
      return <EndCard s={s} />;
  }
};

const captions: RemotionCaption[] = allCaptions().map((c) => ({
  text: c.text,
  startMs: c.start * 1000,
  endMs: c.end * 1000,
  timestampMs: c.start * 1000,
  confidence: 1,
  // Cada frase do ficheiro de dados é uma legenda própria, mesmo que acabe em vírgula.
  pageBreakAfter: true,
}));

const speaking = (sec: number) =>
  allCaptions().some((c) => sec >= c.start - 0.3 && sec <= c.end + 0.3);

// Voz off: um clip por legenda em public/audio/voz/01.mp3, 02.mp3, ... (pela ordem das legendas),
// cada um a começar no início da sua legenda. Se não houver clips, usa um único voz.mp3.
const voiceClip = (i: number) => `audio/voz/${String(i + 1).padStart(2, "0")}.mp3`;

const Sound: React.FC = () => {
  const { fps } = useVideoConfig();
  const caps = allCaptions();
  const clips = caps.map((c, i) => ({ c, src: voiceClip(i) })).filter((x) => hasFile(x.src));
  const single = hasFile(video.voice);
  const voice = clips.length > 0 || single;
  const music = hasFile(video.music);
  return (
    <>
      {clips.length > 0
        ? clips.map(({ c, src }) => (
            <Sequence key={src} from={Math.round(c.start * fps)} layout="none">
              <Audio src={staticFile(src)} />
            </Sequence>
          ))
        : single
          ? <Audio src={staticFile(video.voice)} />
          : null}
      {music ? (
        <Audio
          src={staticFile(video.music)}
          volume={(f) => {
            const sec = f / fps;
            const base =
              voice && speaking(sec) ? video.musicVolumeWithVoice : video.musicVolumeAlone;
            // Quase silêncio desde o início da revelação até as letras se juntarem em "O.D.D.".
            const reveal = scenes.find((x) => x.type === "odd-reveal");
            if (!reveal || reveal.type !== "odd-reveal") return base;
            const dip = interpolate(
              sec,
              [reveal.start - 0.3, reveal.start, reveal.initialsAt, reveal.initialsAt + 0.4],
              [1, video.musicDipVolume, video.musicDipVolume, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            return base * dip;
          }}
        />
      ) : null}
    </>
  );
};

export default function ForaDeJogoRevelacao() {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <GlitchDefs />
      <TransitionSeries>
        {scenes.flatMap((s, i) => {
          const last = i === scenes.length - 1;
          const next = scenes[i + 1];
          // Cada cena dura mais o tempo da transição, para o corte cair no segundo exato do ficheiro de dados.
          const dur =
            Math.round((s.end - s.start) * fps) +
            (last ? 0 : TRANSITION_FRAMES);
          const items = [
            <TransitionSeries.Sequence key={s.id} durationInFrames={dur}>
              <SceneView s={s} />
            </TransitionSeries.Sequence>,
          ];
          if (!last) {
            const isGlitch = glitchCuts.includes(next.start);
            const timing = linearTiming({
              durationInFrames: TRANSITION_FRAMES,
            });
            items.push(
              isGlitch ? (
                <TransitionSeries.Transition
                  key={`${s.id}-t`}
                  presentation={glitchCut({ intensity: 0.8 })}
                  timing={timing}
                />
              ) : (
                <TransitionSeries.Transition
                  key={`${s.id}-t`}
                  presentation={fade()}
                  timing={timing}
                />
              ),
            );
          }
          return items;
        })}
      </TransitionSeries>
      <Grain frame={frame} />
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          right: SAFE.side,
          bottom: SAFE.bottom + 40,
          fontFamily: FONT,
        }}
      >
        <CaptionSubtitle
          captions={captions}
          combineTokensWithinMilliseconds={1}
          holdMs={0}
          fontSize={60}
          fontWeight={MEDIUM}
          color={C.ink}
          box
          boxColor={C.bg}
          boxOpacity={0.85}
        />
      </div>
      <Sound />
    </AbsoluteFill>
  );
}
