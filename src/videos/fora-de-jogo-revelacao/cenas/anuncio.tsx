import type React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
} from "remotion";
import { BOLD, C, hasFile, MEDIUM, Photo } from "../ui";
import { clamp, type Of, Stage, useClock } from "./shared";

// 1) O anúncio: a publicação real do clube, a ser "publicada", com aproximação lenta da câmara.

const POST_W = 900;
const POST_H = (POST_W * 1350) / 1080; // 4:5
const POST_TOP = 270;
const CAPTION_TOP = POST_TOP + POST_H + 40; // ~1435, acima da zona das legendas (1540)

/** Fundo: a mesma imagem, já desfocada no ficheiro *_blur.jpg (o blur CSS piscava no render), a preencher o vertical. */
const BlurredBackdrop: React.FC<{ src: string; f: number }> = ({ src, f }) => {
  const drift = interpolate(f, [0, 180], [1.25, 1.32], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${drift})`,
          opacity: 0.55,
        }}
      >
        <Photo src={src.replace(".jpg", "_blur.jpg")} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#121212B3" }} />
    </AbsoluteFill>
  );
};

/** Texto cinético: as palavras sobem uma a uma; as palavras marcadas ficam em âmbar. */
const KineticLine: React.FC<{
  text: string;
  accentFrom: number;
  f: number;
  fps: number;
  at: number;
}> = ({ text, accentFrom, f, fps, at }) => {
  const words = text.split(" ");
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: "0.28em",
        fontSize: 60,
        fontWeight: BOLD,
        lineHeight: 1.2,
      }}
    >
      {words.map((w, i) => {
        const p = spring({
          frame: f - at - i * 3,
          fps,
          config: { damping: 14, stiffness: 180, mass: 0.6 },
        });
        return (
          <span
            key={`${w}-${i}`}
            style={{
              display: "inline-block",
              overflow: "hidden",
              paddingBottom: 6,
            }}
          >
            <span
              style={{
                display: "inline-block",
                color: i >= accentFrom ? C.accent : C.ink,
                transform: `translateY(${(1 - p) * 90}%)`,
                opacity: interpolate(p, [0, 0.4], [0, 1], clamp),
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export const ClubPost: React.FC<{ s: Of<"club-post"> }> = ({ s }) => {
  const { f, fps } = useClock(s.start);
  const total = Math.round((s.end - s.start) * fps);

  // Entrada rápida (0-14 frames) e depois aproximação lenta e contínua.
  const pop = spring({
    frame: f,
    fps,
    config: { damping: 18, stiffness: 160, mass: 0.7 },
    durationInFrames: 16,
  });
  const push = interpolate(f, [0, total], [1, 1.045], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  const innerZoom = interpolate(f, [0, total], [1.0, 1.09], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const header = spring({
    frame: f - 2,
    fps,
    config: { damping: 20, stiffness: 200 },
    durationInFrames: 12,
  });

  const words = s.postCaption.split(" ");
  const accentFrom = Math.max(0, words.length - 2); // "nunca falha." a âmbar

  return (
    <Stage>
      <BlurredBackdrop src={s.post} f={f} />

      {/* Cabeçalho, como uma publicação a sair */}
      <div
        style={{
          position: "absolute",
          left: (1080 - POST_W) / 2,
          right: (1080 - POST_W) / 2,
          top: 150,
          display: "flex",
          alignItems: "center",
          gap: 24,
          opacity: header,
          transform: `translateX(${(1 - header) * -40}px)`,
        }}
      >
        {hasFile("logos/ul.png") ? (
          <Img
            src={staticFile("logos/ul.png")}
            style={{ width: 84, height: 84 }}
          />
        ) : null}
        <span style={{ fontSize: 56, fontWeight: BOLD }}>{s.club}</span>
        <span style={{ fontSize: 56, fontWeight: MEDIUM, color: C.muted }}>
          · agora
        </span>
      </div>

      {/* A publicação */}
      <div
        style={{
          position: "absolute",
          left: (1080 - POST_W) / 2,
          top: POST_TOP,
          width: POST_W,
          height: POST_H,
          borderRadius: 28,
          overflow: "hidden",
          border: "1px solid #F4F4F21F",
          background: C.panel,
          opacity: interpolate(pop, [0, 0.5], [0, 1], clamp),
          transform: `translateY(${(1 - pop) * 80}px) scale(${(0.9 + pop * 0.1) * push})`,
          transformOrigin: "50% 40%",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `scale(${innerZoom})`,
            transformOrigin: "50% 35%",
          }}
        >
          <Photo src={s.post} />
        </div>
      </div>

      {/* Legenda da publicação, em tipografia cinética */}
      <div
        style={{ position: "absolute", left: 80, right: 80, top: CAPTION_TOP }}
      >
        <KineticLine
          text={s.postCaption}
          accentFrom={accentFrom}
          f={f}
          fps={fps}
          at={14}
        />
      </div>
    </Stage>
  );
};
