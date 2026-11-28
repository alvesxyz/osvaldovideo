import type React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Scene } from "../scenes";
import {
  C,
  FONT,
} from "../ui";

export type Of<T extends Scene["type"]> = Extract<Scene, { type: T }>;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Frame local da cena, tempo local em segundos e frame global do vídeo. */
export function useClock(start: number) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { f, fps, t: f / fps, g: f + Math.round(start * fps) };
}

export const rise = (f: number, at: number, len = 14) =>
  interpolate(f, [at, at + len], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: FONT, color: C.ink }}>
    {children}
  </AbsoluteFill>
);
