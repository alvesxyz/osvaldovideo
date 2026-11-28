import type React from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence } from "remotion";
import { RGBGlitchText } from "@/components/remocn/rgb-glitch-text";
import {
  BOLD,
  burstEnergy,
  C,
  FONT,
  formatPt,
  GlitchLayer,
  MEDIUM,
  Photo,
  SAFE,
} from "../ui";
import { glitchBursts } from "../scenes";
import { clamp, type Of, rise, Stage, useClock } from "./shared";

// 5) A revelação: "Osvaldo Dias Duarte" → as letras caem e as iniciais juntam-se em "O.D.D."
// → os pontos caem e fica "ODD", com "de odds" por baixo. Atrás, um painel de odds a correr.

type Token = { ch: string; kind: "initial" | "rest" | "dot" };

function tokenize(name: string): Token[] {
  const out: Token[] = [];
  name.split(" ").forEach((word, w, words) => {
    [...word].forEach((ch, i) => {
      out.push({ ch, kind: i === 0 ? "initial" : "rest" });
      if (i === 0) out.push({ ch: ".", kind: "dot" });
    });
    if (w < words.length - 1) out.push({ ch: " ", kind: "rest" });
  });
  return out;
}

const SIZE_FROM = 76;
const SIZE_TO = 230;
const TOP_FROM = 1050;
const TOP_TO = 640;
const SPACING = "-0.03em"; // igual ao RGBGlitchText, para a troca ser invisível

const Ticker: React.FC<{ values: number[]; f: number; opacity: number }> = ({
  values,
  f,
  opacity,
}) => {
  const items = values.map((v) => formatPt(v, 2));
  const row = [...items, ...items, ...items];
  return (
    <AbsoluteFill style={{ opacity }}>
      {[200, 410, 1080, 1290].map((rowTop, r) => {
        const dir = r % 2 === 0 ? -1 : 1;
        const x = dir * f * (3 + (r % 3)) - ((r * 370) % 1400) - 400;
        return (
          <div
            key={r}
            style={{
              position: "absolute",
              top: rowTop,
              left: 0,
              whiteSpace: "pre",
              fontSize: 84,
              fontWeight: BOLD,
              color: C.muted,
              fontVariantNumeric: "tabular-nums",
              transform: `translateX(${x}px)`,
              display: "flex",
              gap: 90,
            }}
          >
            {row.map((t, i) => (
              <span key={i} style={{ opacity: (i + r) % 4 === 0 ? 1 : 0.55 }}>
                {t}
              </span>
            ))}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const OddReveal: React.FC<{ s: Of<"odd-reveal"> }> = ({ s }) => {
  const { f, fps, g } = useClock(s.start);
  const at = (sec: number) => Math.round((sec - s.start) * fps);
  const I = at(s.initialsAt);
  const W = at(s.wordAt);
  const V = at(s.vanishAt);
  const SWAP = W + 18; // a partir daqui o "ODD" é o RGBGlitchText do remocn
  const energy = burstEnergy(g, fps);

  // Foto: escurece quando as iniciais se juntam e desfaz-se em vanishAt.
  const photo =
    interpolate(f, [I - 6, I + 12], [1, 0.28], clamp) *
    interpolate(f, [V, V + 36], [1, 0], clamp);
  const decay = interpolate(f, [V, V + 36], [0, 1], clamp);
  const push = interpolate(f, [0, 8 * fps], [1, 1.08], clamp);

  // Nome → iniciais.
  const highlight = interpolate(f, [I - 24, I - 6], [0, 1], clamp);
  const c = interpolate(f, [I, I + 22], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const size = SIZE_FROM + (SIZE_TO - SIZE_FROM) * c;
  const top = TOP_FROM + (TOP_TO - TOP_FROM) * c;
  const fall = interpolate(f, [I, I + 20], [0, 1], clamp);
  const restW = interpolate(f, [I + 2, I + 22], [1.2, 0], clamp);
  const dotIn = interpolate(f, [I + 8, I + 22], [0, 1], clamp);
  const dotDrop = interpolate(f, [W, W + 14], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const dotW = 0.42 * dotIn * interpolate(f, [W + 2, W + 16], [1, 0], clamp);

  const tokens = tokenize(s.name);
  const ticker = interpolate(f, [I - 10, I + 20], [0, 0.13], clamp);
  const sub = rise(f, W + 16);
  const blockH = SIZE_TO * 1.2;

  return (
    <Stage>
      <GlitchLayer energy={energy} decay={decay} frame={f} seed="odd">
        <AbsoluteFill style={{ background: C.bg }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 140,
              height: 860,
              opacity: photo,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                transform: `scale(${push})`,
              }}
            >
              <Photo src={s.image} style={{ objectPosition: "50% 15%" }} />
            </div>
            <AbsoluteFill
              style={{
                background: "linear-gradient(#12121200 55%, #121212 100%)",
              }}
            />
          </div>
        </AbsoluteFill>
      </GlitchLayer>

      <Ticker values={s.ticker} f={f} opacity={ticker} />

      <GlitchLayer energy={energy} frame={f} seed="odd-texto">
        <AbsoluteFill>
          {f < SWAP ? (
            <div
              style={{
                position: "absolute",
                left: SAFE.side,
                right: SAFE.side,
                top,
                height: size * 1.2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                whiteSpace: "pre",
                fontFamily: FONT,
                fontWeight: BOLD,
                fontSize: size,
                letterSpacing: SPACING,
              }}
            >
              {tokens.map((t, i) => {
                const spin = (random(`odd-l-${i}`) - 0.5) * 2;
                if (t.kind === "initial") {
                  return (
                    <span
                      key={i}
                      style={{
                        display: "inline-block",
                        color: highlight > 0.5 ? C.accent : C.ink,
                      }}
                    >
                      {t.ch}
                    </span>
                  );
                }
                if (t.kind === "dot") {
                  return (
                    <span
                      key={i}
                      style={{
                        display: "inline-block",
                        maxWidth: `${dotW}em`,
                        overflow: "visible",
                        color: C.accent,
                        opacity: dotIn * (1 - dotDrop),
                        transform: `translateY(${dotDrop * dotDrop * 420}px) rotate(${spin * 40 * dotDrop}deg)`,
                      }}
                    >
                      {t.ch}
                    </span>
                  );
                }
                return (
                  <span
                    key={i}
                    style={{
                      display: "inline-block",
                      maxWidth: `${restW}em`,
                      overflow: "visible",
                      color: C.ink,
                      opacity: (1 - fall) * (1 - highlight * 0.45),
                      transform: `translate(${spin * 120 * fall}px, ${fall * fall * 720}px) rotate(${spin * 70 * fall}deg)`,
                    }}
                  >
                    {t.ch}
                  </span>
                );
              })}
            </div>
          ) : null}

          <Sequence from={SWAP} layout="none">
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: TOP_TO,
                height: blockH,
              }}
            >
              <RGBGlitchText
                text={s.word}
                fontSize={SIZE_TO}
                fontWeight={BOLD}
                color={C.accent}
                fontFamily={FONT}
                background="transparent"
                blend="screen"
                glitchAt={Math.max(0, at(glitchBursts.find((b) => b >= s.vanishAt) ?? s.vanishAt) - SWAP)}
                glitchDuration={4}
                intensity={24}
                seed="odd-palavra"
              />
            </div>
          </Sequence>

          <div
            style={{
              position: "absolute",
              left: SAFE.side,
              right: SAFE.side,
              top: TOP_TO + blockH + 10,
              textAlign: "center",
              fontFamily: FONT,
              fontSize: 72,
              fontWeight: MEDIUM,
              color: C.ink,
              opacity: sub,
              transform: `translateY(${(1 - sub) * 18}px)`,
            }}
          >
            {s.sub}
          </div>
        </AbsoluteFill>
      </GlitchLayer>
    </Stage>
  );
};
