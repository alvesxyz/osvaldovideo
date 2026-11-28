"use client";

import { random } from "remotion";
import { useSceneConfig, useSceneFrame } from "@/lib/remocn/frame-rate";
import { useGlide } from "@/lib/remocn/glide";
import { type Timing, useTimeline } from "@/lib/remocn/timeline";
import { type RGBGlitchTextElementId, rgbGlitchTextTimeline } from "./timeline";

export interface RGBGlitchTextProps {
  text: string;
  fontSize?: number;
  color?: string;
  fontWeight?: number;
  glitchAt?: number;
  glitchDuration?: number;
  intensity?: number;
  seed?: string;
  speed?: number;
  className?: string;
  /**
   * Moves, trims or stretches the glitch, by the ids in `./timeline`.
   * Frames on the scene timeline, after `speed`.
   */
  timing?: Timing<RGBGlitchTextElementId>;
  /** Fora de Jogo: tipo de letra, fundo e modo de mistura configuráveis (fundo escuro → "screen"). */
  fontFamily?: string;
  background?: string;
  blend?: React.CSSProperties["mixBlendMode"];
}

export function RGBGlitchText(props: RGBGlitchTextProps) {
  const {
    text,
    fontSize = 96,
    color = "#171717",
    fontWeight = 700,
    intensity = 6,
    seed = "glitch",
    speed = 1,
    className,
    timing,
    fontFamily = "var(--font-geist-sans), -apple-system, BlinkMacSystemFont, sans-serif",
    background = "#fafafa",
    blend = "multiply",
  } = props;
  const glide = useGlide();
  const frame = useSceneFrame() * speed;
  const { durationInFrames } = useSceneConfig();
  const tl = useTimeline(
    rgbGlitchTextTimeline,
    props,
    durationInFrames * speed,
    timing,
  );
  const glitch = tl.get("glitch");

  const isGlitching = frame >= glitch.start && frame < glitch.end;

  const offset = (axisSeed: string, scale: number) =>
    (random(`${seed}-${axisSeed}-${frame}`) * 2 - 1) * scale;

  const rX = isGlitching ? offset("r-x", intensity) : 0;
  const rY = isGlitching ? offset("r-y", intensity * 0.4) : 0;
  const gX = isGlitching ? offset("g-x", intensity) : 0;
  const gY = isGlitching ? offset("g-y", intensity * 0.4) : 0;
  const bX = isGlitching ? offset("b-x", intensity) : 0;
  const bY = isGlitching ? offset("b-y", intensity * 0.4) : 0;

  const copyOpacity = isGlitching ? 1 : 0;

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    fontSize,
    fontWeight,
    letterSpacing: "-0.03em",
    fontFamily,
    whiteSpace: "pre",
    mixBlendMode: blend,
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background,
      }}
    >
      <div
        className={className}
        style={{ position: "relative", display: "inline-block" }}
      >
        <span
          style={{
            position: "relative",
            fontSize,
            fontWeight,
            color,
            letterSpacing: "-0.03em",
            fontFamily,
            whiteSpace: "pre",
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...baseStyle,
            color: "#FFC400",
            opacity: copyOpacity,
            transform: `translate(${rX}px, ${rY}px)${glide(isGlitching)}`,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...baseStyle,
            color: "#F4F4F2",
            opacity: copyOpacity,
            transform: `translate(${gX}px, ${gY}px)${glide(isGlitching)}`,
          }}
        >
          {text}
        </span>
        <span
          style={{
            ...baseStyle,
            color: "#B8B8B2",
            opacity: copyOpacity,
            transform: `translate(${bX}px, ${bY}px)${glide(isGlitching)}`,
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
}
