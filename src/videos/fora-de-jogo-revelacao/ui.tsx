import type React from "react";
import { loadFont } from "@remotion/google-fonts/Poppins";
import {
  AbsoluteFill,
  getStaticFiles,
  Img,
  random,
  staticFile,
  useVideoConfig,
} from "remotion";
import { glitchBursts } from "./scenes";

const poppins = loadFont("normal", {
  weights: ["500", "700"],
  subsets: ["latin", "latin-ext"],
});

export const C = {
  bg: "#121212",
  accent: "#FFC400",
  panel: "#1E1E1E",
  muted: "#B8B8B2",
  ink: "#F4F4F2",
};

export const FONT = poppins.fontFamily;
export const BOLD = 700;
export const MEDIUM = 500;

// Margens do brief: 120 px em cima e em baixo. Lateral 80 px.
export const SAFE = { top: 120, bottom: 120, side: 80 };
// Zona das legendas (em baixo). O conteúdo das cenas fica acima de CONTENT_BOTTOM.
export const CAPTION_BOTTOM = 1920 - SAFE.bottom - 40;
export const CONTENT_BOTTOM = 1540;

/** true se o ficheiro existe em public/. Assim, assets em falta não dão erro. */
export function hasFile(path: string) {
  return getStaticFiles().some((f) => f.name === path);
}

export const Photo: React.FC<{ src: string; style?: React.CSSProperties }> = ({
  src,
  style,
}) =>
  hasFile(src) ? (
    <Img
      src={staticFile(src)}
      style={{ width: "100%", height: "100%", objectFit: "cover", ...style }}
    />
  ) : (
    // Placeholder neutro enquanto não houver foto.
    <div
      style={{
        width: "100%",
        height: "100%",
        background: C.panel,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: C.muted,
        fontFamily: FONT,
        fontWeight: MEDIUM,
        fontSize: 56,
        ...style,
      }}
    >
      Foto
    </div>
  );

// ---------- Glitch ----------

const BURST_FRAMES = 4;
const BURST_SHAPE = [1, 0.75, 0.45, 0.2];

/** Energia do glitch (0..1) no frame global indicado. Só > 0 nos frames de um burst. */
export function burstEnergy(globalFrame: number, fps: number) {
  for (const b of glitchBursts) {
    const f0 = Math.round(b * fps);
    const k = globalFrame - f0;
    if (k >= 0 && k < BURST_FRAMES) return BURST_SHAPE[k];
  }
  return 0;
}

const AMBER_MATRIX =
  "0.2126 0.7152 0.0722 0 0  0.1635 0.55 0.0555 0 0  0 0 0 0 0  0 0 0 1 0";

export const GlitchDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
    <filter id="fdj-amber" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values={AMBER_MATRIX} />
    </filter>
  </svg>
);

/**
 * Split de canais em âmbar e cinza claro (sem vermelho nem verde) e fatias deslocadas.
 * energy: força do burst neste frame (0..1). decay: quanto a imagem já está desfeita (0..1),
 * desloca fatias de forma estável, sem piscar.
 */
export const GlitchLayer: React.FC<{
  energy: number;
  decay?: number;
  frame: number;
  seed: string;
  children: React.ReactNode;
}> = ({ energy, decay = 0, frame, seed, children }) => {
  const { width } = useVideoConfig();
  if (energy <= 0 && decay <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const bands = 12;
  const h = 100 / bands;
  const split = energy * 26;
  return (
    <AbsoluteFill>
      {Array.from({ length: bands }, (_, i) => {
        const still =
          (random(`${seed}-d-${i}`) - 0.5) * 2 * decay * width * 0.12;
        const jump =
          energy > 0
            ? (random(`${seed}-e-${i}-${frame}`) - 0.5) * 2 * energy * 90
            : 0;
        const torn =
          energy > 0 && random(`${seed}-t-${i}-${frame}`) > 0.45 ? jump : 0;
        return (
          <AbsoluteFill
            key={i}
            style={{
              clipPath: `inset(${i * h}% 0 ${100 - (i + 1) * h}% 0)`,
              transform: `translateX(${still + torn}px)`,
            }}
          >
            {children}
          </AbsoluteFill>
        );
      })}
      {energy > 0 ? (
        <>
          <AbsoluteFill
            style={{
              transform: `translateX(${split}px)`,
              filter: "url(#fdj-amber)",
              mixBlendMode: "screen",
              opacity: 0.45 * energy,
            }}
          >
            {children}
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              transform: `translateX(${-split}px)`,
              filter: "grayscale(1)",
              mixBlendMode: "screen",
              opacity: 0.25 * energy,
            }}
          >
            {children}
          </AbsoluteFill>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

/** Formato português: 36,2 e não 36.2. */
export function formatPt(v: number, decimals: number) {
  return v.toFixed(decimals).replace(".", ",");
}

/** Grão de filme subtil por cima de tudo (menos das legendas). Muda a cada 2 frames, sem piscar. */
export const Grain: React.FC<{ frame: number; opacity?: number }> = ({ frame, opacity = 0.07 }) => {
  const seed = Math.floor(frame / 2) % 50;
  return (
    <svg
      width="100%"
      height="100%"
      style={{ position: "absolute", inset: 0, opacity, mixBlendMode: "overlay", pointerEvents: "none" }}
      aria-hidden
    >
      <filter id={`fdj-grain-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.4 -0.2" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#fdj-grain-${seed})`} />
    </svg>
  );
};
