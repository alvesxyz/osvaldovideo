import type React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
} from "remotion";
import { BOLD, C, hasFile, MEDIUM, SAFE } from "../ui";
import { type Of, clamp, rise, Stage, useClock } from "./shared";

// 7) O apelo: túnel (filmagem ou túnel desenhado) e o ecrã final em tempos.

const VP = { x: 540, y: 820 };

/** Túnel abstrato: molduras que recuam até ao ponto de fuga, câmara a avançar devagar. */
const CodeTunnel: React.FC<{ f: number }> = ({ f }) => {
  const N = 12;
  const travel = f * 0.022;
  const frames = Array.from({ length: N }, (_, i) => {
    const z = ((((i - travel) % N) + N) % N) + 0.6;
    return { i, z };
  }).sort((a, b) => b.z - a.z);
  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      {[
        [0, 0],
        [1080, 0],
        [0, 1920],
        [1080, 1920],
      ].map(([x, y]) => (
        <line
          key={`${x}-${y}`}
          x1={VP.x}
          y1={VP.y}
          x2={x}
          y2={y}
          stroke="#2A2A2A"
          strokeWidth={2}
        />
      ))}
      {frames.map(({ i, z }) => {
        const s = 1.1 / z;
        const w = 1080 * s;
        const h = 1920 * s;
        const fadeFar = interpolate(
          z,
          [0.6, 1.2, N * 0.75, N + 0.6],
          [0, 1, 0.6, 0],
          clamp,
        );
        return (
          <rect
            key={i}
            x={VP.x - w / 2}
            y={VP.y - h * 0.43}
            width={w}
            height={h}
            fill="none"
            stroke={i % 3 === 0 ? "#2A2A2A" : C.panel}
            strokeWidth={Math.max(1, 6 * s)}
            opacity={fadeFar}
          />
        );
      })}
      <rect x={VP.x - 26} y={VP.y - 46} width={52} height={92} fill={C.panel} />
    </svg>
  );
};

export const EndCard: React.FC<{ s: Of<"end-card"> }> = ({ s }) => {
  const { f, fps } = useClock(s.start);
  const cardF = Math.round((s.cardAt - s.start) * fps);
  const k = f - cardF;
  const clip = hasFile(s.clip);
  const logos = s.logos.filter(hasFile);

  // Fundo do cartão cobre o túnel.
  const cover = interpolate(k, [-6, 8], [0, 1], clamp);
  // Tempo 1: "Fala. Liga" e o 1414 sozinhos, ao centro.
  const lead = rise(k, 0, 10);
  const land = spring({
    frame: k - 6,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
  });
  // Tempo 2: o bloco sobe para o topo e o slogan entra.
  const lift = interpolate(k, [44, 64], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const slogan = rise(k, 60, 14);
  const subtitle = rise(k, 70, 14);
  // Tempo 3: linha de baixo (QR, hashtag, créditos, logótipos).
  const row = (n: number) => rise(k, 88 + n * 7, 12);
  const push = interpolate(k, [0, 160], [1, 1.025], clamp);

  const step = (p: number): React.CSSProperties => ({
    opacity: p,
    transform: `translateY(${(1 - p) * 24}px)`,
  });

  // Bloco do número: posição final no topo, começa centrado e maior.
  const blockTop = 150;
  const startOffset = 430;
  const scale = interpolate(lift, [0, 1], [1.3, 1]);

  return (
    <Stage>
      {clip ? (
        <OffthreadVideo
          src={staticFile(s.clip)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <AbsoluteFill style={{ transform: `scale(${1 + f * 0.0008})` }}>
          <CodeTunnel f={f} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: C.bg, opacity: cover }} />
      {k >= 0 ? (
        <AbsoluteFill
          style={{ transform: `scale(${push})`, transformOrigin: "50% 40%" }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: blockTop,
              textAlign: "center",
              transform: `translateY(${(1 - lift) * startOffset}px)`,
              transformOrigin: "50% 0%",
            }}
          >
            <div
              style={{
                fontSize: 80 * scale,
                fontWeight: BOLD,
                color: C.ink,
                lineHeight: 1.1,
                ...step(lead),
              }}
            >
              {s.ctaLead}
            </div>
            <div
              style={{
                // Tamanho em fontSize e não em transform: texto gigante dentro de scale()
                // sai partido em alguns frames no Chromium.
                fontSize: 300 * scale,
                fontWeight: BOLD,
                color: C.accent,
                lineHeight: 1,
                letterSpacing: "-0.02em",
                marginTop: 8 * scale,
                opacity: Math.min(1, land * 1.4),
                transform:
                  Math.abs(land - 1) < 0.002
                    ? "none"
                    : `scale(${interpolate(land, [0, 1], [1.5, 1])})`,
              }}
            >
              {s.ctaNumber}
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: SAFE.side,
              right: SAFE.side,
              top: 620,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: 96,
                fontWeight: BOLD,
                color: C.ink,
                lineHeight: 1.08,
                ...step(slogan),
              }}
            >
              {s.slogan}
            </div>
            <div
              style={{
                fontSize: 56,
                fontWeight: MEDIUM,
                color: C.muted,
                lineHeight: 1.25,
                marginTop: 24,
                textWrap: "balance",
                ...step(subtitle),
              }}
            >
              {s.subtitle}
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: SAFE.side,
              right: SAFE.side,
              top: 1064,
              height: 2,
              background: "#2A2A2A",
              transformOrigin: "50% 50%",
              transform: `scaleX(${row(0)})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: SAFE.side,
              right: SAFE.side,
              top: 1096,
              textAlign: "center",
              fontSize: 56,
              fontWeight: BOLD,
              color: C.ink,
              lineHeight: 1.2,
              ...step(row(2)),
            }}
          >
            {s.hashtag}
          </div>
          <div
            style={{
              position: "absolute",
              left: SAFE.side,
              right: SAFE.side,
              top: 1190,
              display: "flex",
              gap: 40,
              alignItems: "center",
            }}
          >
            <div
              style={{
                flex: "0 0 200px",
                height: 200,
                borderRadius: 20,
                background: C.panel,
                border: "2px solid #2A2A2A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 56,
                fontWeight: BOLD,
                color: C.muted,
                ...step(row(1)),
              }}
            >
              QR
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 56,
                  fontWeight: MEDIUM,
                  color: C.muted,
                  lineHeight: 1.2,
                  ...step(row(3)),
                }}
              >
                {s.credits.split(" · ").map((p) => p.replace(/ /g, "\u00a0")).join(" · ")}
              </div>
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: SAFE.side,
              right: SAFE.side,
              top: 1410,
              height: 110,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 72,
              ...step(row(4)),
            }}
          >
            {logos.map((l) => (
              <Img
                key={l}
                src={staticFile(l)}
                style={{ height: l.includes("dianova") ? 60 : 110 }}
              />
            ))}
          </div>
        </AbsoluteFill>
      ) : null}
    </Stage>
  );
};
