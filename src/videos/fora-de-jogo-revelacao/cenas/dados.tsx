import type React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import type { Stat } from "../scenes";
import { BOLD, C, formatPt, MEDIUM, SAFE } from "../ui";
import { type Of, clamp, rise, Stage, useClock } from "./shared";

// 6) Os dados, um por ecrã: barras, número grande, grelha de pessoas.

const ENTER = 10;
const EXIT = 8;

const ease = Easing.out(Easing.exp);

/** Entrada e saída rápidas de cada ecrã, com um leve avanço de câmara. */
function useScreen(k: number, per: number, last: boolean) {
  const inP = interpolate(k, [0, ENTER], [0, 1], { ...clamp, easing: ease });
  const outP = last
    ? 0
    : interpolate(k, [per - EXIT, per], [0, 1], {
        ...clamp,
        easing: Easing.in(Easing.cubic),
      });
  const drift = interpolate(k, [0, per + 12], [1, 1.035], clamp);
  return {
    opacity: inP * (1 - outP),
    transform: `translateY(${(1 - inP) * 140 - outP * 160}px) scale(${drift * (1 + (1 - inP) * 0.06)})`,
  };
}

const Source: React.FC<{ text: string; p: number; top: number }> = ({
  text,
  p,
  top,
}) => (
  <div
    style={{
      position: "absolute",
      left: SAFE.side,
      right: SAFE.side,
      top,
      textAlign: "center",
      fontSize: 56,
      fontWeight: MEDIUM,
      color: C.muted,
      opacity: p,
    }}
  >
    {text}
  </div>
);

const Label: React.FC<{ text: string; p: number; top: number }> = ({
  text,
  p,
  top,
}) => (
  <div
    style={{
      position: "absolute",
      left: SAFE.side,
      right: SAFE.side,
      top,
      textAlign: "center",
      fontSize: 64,
      fontWeight: MEDIUM,
      lineHeight: 1.22,
      color: C.ink,
      textWrap: "balance",
      opacity: p,
      transform: `translateY(${(1 - p) * 18}px)`,
    }}
  >
    {text}
  </div>
);

const fmt = (st: Stat, v: number) =>
  `${st.prefix}${formatPt(v, st.decimals)}${st.suffix}`;

// Ecrã "bars": 2023 vs 2025.
const Bars: React.FC<{ st: Stat; k: number }> = ({ st, k }) => {
  const bars = st.bars ?? [];
  const max = Math.max(...bars.map((b) => b.value), 1);
  const MAX_H = 520;
  const BASE = 1290;
  const W = 250;
  const GAP = 120;
  const x0 = (1080 - (bars.length * W + (bars.length - 1) * GAP)) / 2;
  const label = rise(k, 14);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 150,
          textAlign: "center",
          fontSize: 230,
          fontWeight: BOLD,
          color: C.accent,
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {fmt(st, st.value)}
      </div>
      <Label text={st.label} p={label} top={410} />
      {bars.map((b, i) => {
        const grow = interpolate(k, [8 + i * 10, 34 + i * 10], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        });
        const h = (b.value / max) * MAX_H * grow;
        const isLast = i === bars.length - 1;
        const x = x0 + i * (W + GAP);
        const valP = interpolate(k, [30 + i * 10, 38 + i * 10], [0, 1], clamp);
        return (
          <div key={b.label}>
            <div
              style={{
                position: "absolute",
                left: x,
                width: W,
                top: BASE - h,
                height: h,
                background: isLast ? C.accent : C.muted,
                borderRadius: "16px 16px 0 0",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: x - 40,
                width: W + 80,
                top: BASE - (b.value / max) * MAX_H - 92,
                textAlign: "center",
                fontSize: 72,
                fontWeight: BOLD,
                color: isLast ? C.accent : C.ink,
                opacity: valP,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {b.value}
            </div>
            <div
              style={{
                position: "absolute",
                left: x,
                width: W,
                top: BASE + 20,
                textAlign: "center",
                fontSize: 56,
                fontWeight: MEDIUM,
                color: C.muted,
              }}
            >
              {b.label}
            </div>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: x0 - 40,
          width: bars.length * W + (bars.length - 1) * GAP + 80,
          top: BASE,
          height: 3,
          background: "#2A2A2A",
        }}
      />
      <Source text={st.source} p={label} top={1430} />
    </>
  );
};

// Ecrã "number": número enorme com entrada curta.
const BigNumber: React.FC<{ st: Stat; k: number }> = ({ st, k }) => {
  // Contagem curta (10 frames) para valores intermédios não ficarem no ecrã.
  const count = interpolate(k, [2, 12], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const punch = interpolate(k, [10, 14, 20], [1, 1.06, 1], clamp);
  const label = rise(k, 16);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 440,
          textAlign: "center",
          fontSize: 330,
          fontWeight: BOLD,
          color: C.accent,
          lineHeight: 1,
          letterSpacing: "-0.02em",
          fontVariantNumeric: "tabular-nums",
          transform: `scale(${punch})`,
        }}
      >
        {fmt(
          st,
          Math.round(st.value * count * 10 ** st.decimals) / 10 ** st.decimals,
        )}
      </div>
      <div
        style={{
          position: "absolute",
          left: (1080 - 640) / 2,
          width:
            640 * interpolate(k, [12, 30], [0, 1], { ...clamp, easing: ease }),
          top: 840,
          height: 6,
          background: C.accent,
        }}
      />
      <Label text={st.label} p={label} top={900} />
      <Source text={st.source} p={label} top={1060} />
    </>
  );
};

const Person: React.FC<{ color: string; opacity: number; size: number }> = ({
  color,
  opacity,
  size,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    style={{ opacity }}
    aria-hidden
  >
    <circle cx="12" cy="6.5" r="4.2" fill={color} />
    <path
      d="M3.5 22 C3.5 15.5 7.3 12.6 12 12.6 C16.7 12.6 20.5 15.5 20.5 22 Z"
      fill={color}
    />
  </svg>
);

// Ecrã "grid": 100 pessoas, gridLit acendem.
const Grid: React.FC<{ st: Stat; k: number }> = ({ st, k }) => {
  const lit = st.gridLit ?? 0;
  const CELL = 76;
  const SIZE = 60;
  const gx = (1080 - CELL * 10) / 2;
  const gy = 600;
  const label = rise(k, 10);
  const shown = interpolate(k, [18, 22 + lit * 1.1], [0, lit], clamp);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 150,
          textAlign: "center",
          fontSize: 210,
          fontWeight: BOLD,
          color: C.accent,
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {fmt(st, st.value)}
      </div>
      <Label text={st.label} p={label} top={385} />
      {Array.from({ length: 100 }, (_, i) => {
        const row = Math.floor(i / 10);
        const col = i % 10;
        const on = i < lit ? interpolate(shown, [i, i + 1], [0, 1], clamp) : 0;
        const appear = interpolate(
          k,
          [4 + row * 1.2, 12 + row * 1.2],
          [0, 1],
          clamp,
        );
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: gx + col * CELL + (CELL - SIZE) / 2,
              top: gy + row * CELL + (CELL - SIZE) / 2,
              transform: `scale(${1 + on * 0.12 * (1 - on)})`,
            }}
          >
            <div style={{ position: "absolute" }}>
              <Person color={C.muted} opacity={0.22 * appear} size={SIZE} />
            </div>
            <div style={{ position: "absolute" }}>
              <Person color={C.accent} opacity={on} size={SIZE} />
            </div>
          </div>
        );
      })}
      <Source text={st.source} p={label} top={gy + CELL * 10 + 40} />
    </>
  );
};

export const Stats: React.FC<{ s: Of<"stats"> }> = ({ s }) => {
  const { f, fps } = useClock(s.start);
  const per = Math.floor(((s.end - s.start) * fps) / s.stats.length);
  const i = Math.min(s.stats.length - 1, Math.floor(f / per));
  const k = f - i * per;
  const st = s.stats[i];
  const screen = useScreen(k, per, i === s.stats.length - 1);
  return (
    <Stage>
      <AbsoluteFill style={{ ...screen, transformOrigin: "50% 45%" }}>
        {st.kind === "bars" ? <Bars st={st} k={k} /> : null}
        {st.kind === "number" ? <BigNumber st={st} k={k} /> : null}
        {st.kind === "grid" ? <Grid st={st} k={k} /> : null}
      </AbsoluteFill>
    </Stage>
  );
};
