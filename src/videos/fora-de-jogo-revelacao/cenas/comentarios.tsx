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

// 2) O feed: a publicação no telemóvel, contadores a subir e os comentários a chegar.

const PHONE_W = 900;
const PHONE_H = 1300;
const PHONE_TOP = 175;
const BEZEL = 20;
const SCREEN_H = PHONE_H - BEZEL * 2;
const PAD = 32;

// Alturas fixas do conteúdo do feed (para saber quanto fazer scroll).
const TOP_BAR = 110;
const IMG_H = 600;
const COUNTERS = 100;
const POST_CAPTION = 160;
const CARD_H = 270;
const CARD_GAP = 20;

const nf = new Intl.NumberFormat("pt-PT");

const Heart: React.FC<{ filled: boolean; size: number }> = ({
  filled,
  size,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <path
      d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.4.7-1.3 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"
      fill={filled ? C.accent : "none"}
      stroke={filled ? C.accent : C.ink}
      strokeWidth={1.8}
      strokeLinejoin="round"
    />
  </svg>
);

const Share: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <path
      d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 3v12M7 8l5-5 5 5"
      fill="none"
      stroke={C.ink}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const FanComments: React.FC<{ s: Of<"fan-comments"> }> = ({ s }) => {
  const { f, fps } = useClock(s.start);
  const total = Math.round((s.end - s.start) * fps);
  const at = (sec: number) => Math.round((sec - s.start) * fps);

  // Câmara: entrada do telemóvel, depois aproximação lenta com deriva.
  const enter = spring({
    frame: f,
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.8 },
    durationInFrames: 18,
  });
  const push = interpolate(f, [0, total], [1, 1.07], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const driftX = Math.sin(f / 38) * 10;
  const tilt = interpolate(f, [0, total], [-1.2, 0.6], clamp);

  // Contadores: sobem cada vez mais depressa (urgência).
  const grow = interpolate(f, [6, total], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const likes = Math.round(s.likes.from + (s.likes.to - s.likes.from) * grow);
  const shares = Math.round(
    s.shares.from + (s.shares.to - s.shares.from) * grow,
  );

  // Pulsos do coração: intervalos a encurtar, mais um em cada comentário.
  const pulseTimes: number[] = [];
  let tp = 20;
  let gap = 54;
  while (tp < total) {
    pulseTimes.push(tp);
    tp += gap;
    gap = Math.max(14, gap * 0.78);
  }
  s.comments.forEach((c) => pulseTimes.push(at(c.at)));
  const pulse = pulseTimes.reduce((m, p) => {
    const k = f - p;
    if (k < 0 || k > 10) return m;
    return Math.max(m, interpolate(k, [0, 3, 10], [0, 1, 0], clamp));
  }, 0);

  // Comentários: cada um com uma mola mais rápida do que o anterior.
  const arrivals = s.comments.map((c, i) =>
    spring({
      frame: f - at(c.at),
      fps,
      config: {
        damping: 15 - i * 2,
        stiffness: 170 + i * 70,
        mass: 0.7 - i * 0.1,
      },
    }),
  );
  const arrived = arrivals.reduce((sum, p) => sum + Math.min(1, p), 0);

  // Scroll do feed para manter o comentário mais recente à vista.
  const contentFor = (n: number) =>
    TOP_BAR + IMG_H + COUNTERS + POST_CAPTION + n * (CARD_H + CARD_GAP) + PAD;
  const scrollFor = (n: number) => Math.max(0, contentFor(n) - SCREEN_H);
  const lower = Math.floor(arrived);
  const scroll = interpolate(
    arrived - lower,
    [0, 1],
    [scrollFor(lower), scrollFor(Math.min(lower + 1, s.comments.length))],
  );

  return (
    <Stage>
      {/* Fundo: a publicação desfocada e escurecida */}
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            transform: "scale(1.3)",
            opacity: 0.4,
          }}
        >
          <Photo src={s.post.replace(".jpg", "_blur.jpg")} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "#121212B3" }} />
      </AbsoluteFill>

      {/* Telemóvel */}
      <div
        style={{
          position: "absolute",
          left: (1080 - PHONE_W) / 2,
          top: PHONE_TOP,
          width: PHONE_W,
          height: PHONE_H,
          borderRadius: 88,
          background: C.panel,
          padding: BEZEL,
          border: "2px solid #F4F4F22E",
          opacity: interpolate(enter, [0, 0.4], [0, 1], clamp),
          transform: `translate(${driftX}px, ${(1 - enter) * 220}px) rotate(${tilt}deg) scale(${push})`,
          transformOrigin: "50% 55%",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 70,
            overflow: "hidden",
            background: C.bg,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              transform: `translateY(${-scroll}px)`,
            }}
          >
            {/* Barra do perfil */}
            <div
              style={{
                height: TOP_BAR,
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: `0 ${PAD}px`,
              }}
            >
              {hasFile("logos/ul_cor.png") ? (
                <Img
                  src={staticFile("logos/ul_cor.png")}
                  style={{ width: 68, height: 68 }}
                />
              ) : null}
              <span style={{ fontSize: 56, fontWeight: BOLD }}>{s.club}</span>
            </div>

            {/* A publicação */}
            <div style={{ height: IMG_H, overflow: "hidden" }}>
              <Photo src={s.post} style={{ objectPosition: "50% 55%" }} />
            </div>

            {/* Contadores */}
            <div
              style={{
                height: COUNTERS,
                display: "flex",
                alignItems: "center",
                gap: 44,
                padding: `0 ${PAD}px`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ transform: `scale(${1 + pulse * 0.35})` }}>
                  <Heart filled={f >= 20} size={64} />
                </div>
                <span
                  style={{
                    fontSize: 56,
                    fontWeight: BOLD,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {nf.format(likes)}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Share size={60} />
                <span
                  style={{
                    fontSize: 56,
                    fontWeight: BOLD,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {nf.format(shares)}
                </span>
              </div>
            </div>

            {/* Legenda da publicação */}
            <div
              style={{
                height: POST_CAPTION,
                padding: `0 ${PAD}px`,
                fontSize: 56,
                fontWeight: MEDIUM,
                lineHeight: 1.25,
                color: C.ink,
              }}
            >
              <span style={{ fontWeight: BOLD }}>{s.club}</span> {s.postCaption}
            </div>

            {/* Comentários */}
            <div
              style={{
                padding: `0 ${PAD - 12}px`,
                display: "flex",
                flexDirection: "column",
                gap: CARD_GAP,
              }}
            >
              {s.comments.map((c, i) => {
                const p = arrivals[i];
                if (f < at(c.at)) return null;
                const initial = c.name.charAt(0).toUpperCase();
                return (
                  <div
                    key={c.name}
                    style={{
                      height: CARD_H,
                      boxSizing: "border-box",
                      background: C.panel,
                      borderRadius: 28,
                      padding: "26px 28px",
                      display: "flex",
                      gap: 24,
                      alignItems: "flex-start",
                      opacity: interpolate(p, [0, 0.3], [0, 1], clamp),
                      transform: `translateX(${(1 - p) * 120}%)`,
                    }}
                  >
                    <div
                      style={{
                        flex: "0 0 88px",
                        height: 88,
                        borderRadius: 44,
                        background: C.muted,
                        color: C.bg,
                        fontSize: 56,
                        fontWeight: BOLD,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {hasFile(c.avatar) ? (
                        <Img
                          src={staticFile(c.avatar)}
                          style={{ width: 88, height: 88, borderRadius: 44, objectFit: "cover" }}
                        />
                      ) : (
                        initial
                      )}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 56,
                          fontWeight: MEDIUM,
                          color: C.muted,
                          lineHeight: 1.15,
                        }}
                      >
                        {c.name}
                      </div>
                      <div
                        style={{
                          fontSize: 64,
                          fontWeight: BOLD,
                          lineHeight: 1.12,
                          marginTop: 4,
                        }}
                      >
                        {c.text}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Stage>
  );
};
