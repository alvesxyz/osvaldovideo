import type React from "react";
import {
  AbsoluteFill,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
} from "remotion";
import { BOLD, C, formatPt, hasFile, MEDIUM, SAFE } from "../ui";
import { clamp, type Of, rise, Stage, useClock } from "./shared";

// 4) A noite. Usa a filmagem se existir; senão, um grande plano animado de uma app de apostas
// genérica (sem marcas, sem equipas, sem vermelho nem verde).

const PHONE = { w: 840, h: 1340, top: 160 };
const NOTIF_AT = [30, 84, 138]; // frames locais em que cada notificação chega
const NOTIF_H = 196;
const ODDS_EVERY = 45; // as odds mudam a cada 1,5 s (desfasadas por mercado)

const Battery: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
    <div
      style={{
        width: 70,
        height: 34,
        borderRadius: 8,
        border: `3px solid ${C.muted}`,
        padding: 4,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "18%",
          height: "100%",
          borderRadius: 3,
          background: C.accent,
        }}
      />
    </div>
    <div
      style={{ width: 5, height: 14, borderRadius: 2, background: C.muted }}
    />
  </div>
);

const Signal: React.FC = () => (
  <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 34 }}>
    {[12, 18, 25, 32].map((h, i) => (
      <div
        key={h}
        style={{
          width: 8,
          height: h,
          borderRadius: 2,
          background: i < 2 ? C.muted : "rgba(184, 184, 178, 0.3)",
        }}
      />
    ))}
  </div>
);

/** Triângulo pequeno (sem vermelho/verde): âmbar a subir, cinza a descer. */
const Arrow: React.FC<{ up: boolean }> = ({ up }) => (
  <div
    style={{
      width: 0,
      height: 0,
      borderLeft: "13px solid transparent",
      borderRight: "13px solid transparent",
      ...(up
        ? { borderBottom: `18px solid ${C.accent}` }
        : { borderTop: `18px solid ${C.muted}` }),
    }}
  />
);

const MarketRow: React.FC<{
  label: string;
  odds: number[];
  f: number;
  offset: number;
}> = ({ label, odds, f, offset }) => {
  const step = Math.max(0, Math.floor((f + offset) / ODDS_EVERY));
  const i = step % odds.length;
  const prev = odds[(i - 1 + odds.length) % odds.length];
  const cur = odds[i];
  const since = f + offset - step * ODDS_EVERY;
  const roll = step === 0 ? 1 : interpolate(since, [0, 8], [0, 1], clamp);
  const up = cur > prev;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 24,
        background: C.bg,
        borderRadius: 28,
        padding: "26px 28px",
      }}
    >
      <div
        style={{
          fontSize: 56,
          fontWeight: MEDIUM,
          lineHeight: 1.15,
          color: C.ink,
          maxWidth: 420,
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ opacity: step === 0 ? 0 : 1 }}>
          <Arrow up={up} />
        </div>
        <div
          style={{
            position: "relative",
            width: 190,
            height: 96,
            borderRadius: 22,
            border: `2px solid ${C.accent}`,
            overflow: "hidden",
          }}
        >
          {[
            { v: prev, y: -roll * 96 },
            { v: cur, y: (1 - roll) * 96 },
          ].map(({ v, y }, k) => (
            <div
              key={k}
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 60,
                fontWeight: BOLD,
                color: C.accent,
                fontVariantNumeric: "tabular-nums",
                transform: `translateY(${y}px)`,
                opacity: step === 0 && k === 0 ? 0 : 1,
              }}
            >
              {formatPt(v, 2)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Notification: React.FC<{ text: string; y: number; p: number }> = ({
  text,
  y,
  p,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: NOTIF_H,
      transform: `translateY(${y}px)`,
      opacity: p,
      background: C.bg,
      border: "2px solid rgba(184, 184, 178, 0.3)",
      borderRadius: 36,
      padding: "24px 28px",
      boxSizing: "border-box",
      display: "flex",
      gap: 24,
      alignItems: "center",
    }}
  >
    <div
      style={{
        flex: "0 0 84px",
        height: 84,
        borderRadius: 22,
        background: C.accent,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 17,
          border: `6px solid ${C.bg}`,
        }}
      />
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
        agora
      </div>
      <div
        style={{
          fontSize: 62,
          fontWeight: BOLD,
          color: C.ink,
          lineHeight: 1.15,
        }}
      >
        {text}
      </div>
    </div>
  </div>
);

export const NightPhone: React.FC<{ s: Of<"night-phone"> }> = ({ s }) => {
  const { f, fps } = useClock(s.start);
  const clip = hasFile(s.clip);

  if (clip) {
    const lines = s.screenText.map((line, i) => ({
      line,
      p: rise(f, 24 + i * 42),
    }));
    return (
      <Stage>
        <OffthreadVideo
          src={staticFile(s.clip)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(#121212E6 0%, #12121200 40%, #12121200 70%, #121212E6 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: SAFE.side,
            right: SAFE.side,
            top: 170,
            textAlign: "center",
          }}
        >
          {lines.map(({ line, p }) => (
            <div
              key={line}
              style={{
                fontSize: 72,
                fontWeight: BOLD,
                lineHeight: 1.25,
                opacity: p,
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </Stage>
    );
  }

  const len = (s.end - s.start) * fps;
  // Câmara: aproximação lenta e um ligeiro tremor de mão (determinístico).
  const push = interpolate(f, [0, len], [0.96, 1.035], clamp);
  const dx = Math.sin(f / 23) * 6 + Math.sin(f / 9.7) * 2;
  const dy = Math.cos(f / 19) * 5 + Math.sin(f / 13.3) * 2;
  const rot = Math.sin(f / 31) * 0.4;
  const enter = rise(f, 0, 18);

  const arrived = NOTIF_AT.map((at) =>
    spring({ frame: f - at, fps, config: { damping: 18, stiffness: 140 } }),
  );
  const pushDown = arrived.reduce((a, b) => a + b, 0) * (NOTIF_H + 18);

  return (
    <Stage>
      <div
        style={{
          position: "absolute",
          left: (1080 - PHONE.w) / 2,
          top: PHONE.top,
          width: PHONE.w,
          height: PHONE.h,
          opacity: enter,
          transform: `translate(${dx}px, ${dy + (1 - enter) * 40}px) scale(${push}) rotate(${rot}deg)`,
          borderRadius: 96,
          background: C.bg,
          border: "3px solid rgba(184, 184, 178, 0.28)",
          padding: 18,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: 80,
            background: C.panel,
            overflow: "hidden",
            padding: "40px 44px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Barra de estado */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 12px",
            }}
          >
            <div
              style={{
                fontSize: 56,
                fontWeight: BOLD,
                color: C.ink,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {s.clock}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <Signal />
              <Battery />
            </div>
          </div>

          {/* Cabeçalho e mercados: descem quando chegam notificações */}
          <div style={{ transform: `translateY(${pushDown}px)` }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              marginTop: 64,
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                background: C.accent,
              }}
            />
            <div style={{ fontSize: 56, fontWeight: MEDIUM, color: C.muted }}>
              Em direto
            </div>
          </div>

          {/* Mercados */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 22,
              marginTop: 30,
            }}
          >
            {s.markets.map((m, i) => (
              <MarketRow
                key={m.label}
                label={m.label}
                odds={m.odds}
                f={f}
                offset={i * 17}
              />
            ))}
          </div>

          </div>

          {/* Botão fixo em baixo; o painel por trás tapa as linhas que descem */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 300,
              background: `linear-gradient(#1E1E1E00 0px, ${C.panel} 70px)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 44,
              right: 44,
              bottom: 52,
              height: 132,
              borderRadius: 36,
              background: C.accent,
              color: C.bg,
              fontSize: 64,
              fontWeight: BOLD,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            Apostar
          </div>

          {/* Notificações: cada nova entra por cima e empurra as anteriores */}
          <div style={{ position: "absolute", left: 30, right: 30, top: 128 }}>
            {s.screenText.map((text, i) => {
              const later = arrived.slice(i + 1).reduce((a, b) => a + b, 0);
              const own = arrived[i];
              const y = -NOTIF_H * 1.2 * (1 - own) + later * (NOTIF_H + 18);
              return (
                <Notification
                  key={text}
                  text={text}
                  y={y}
                  p={Math.min(1, own * 1.4)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </Stage>
  );
};
