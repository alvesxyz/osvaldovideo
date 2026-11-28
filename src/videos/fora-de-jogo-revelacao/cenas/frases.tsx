import type React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { burstEnergy, C, GlitchLayer, hasFile } from "../ui";
import { type Of, clamp, useClock, Stage } from "./shared";

// Onde estão as frases dentro da publicação do túnel (coordenadas da imagem 1080×1350).
// Se a publicação mudar, ajusta estes valores.
const POST_W = 1080;
const POST_H = 1350;
const LIST_ITEMS = [
  { y: 962, x0: 245, x1: 498 }, // 100% Eficácia
  { y: 1073, x0: 245, x1: 478 }, // Vitória Certa
  { y: 1192, x0: 245, x1: 460 }, // Sem Riscos
];
// Ponto da publicação que a câmara segue, e onde fica no ecrã.
const FOCUS = { x: 440, y: 1010 };
const SCREEN = { x: 540, y: 930 };

// 3) As frases da publicação. A câmara aproxima-se da lista, cada frase é marcada
// a âmbar quando a voz a diz, e no fim a publicação desfaz-se.
export const GlitchPhrases: React.FC<{ s: Of<"glitch"> }> = ({ s }) => {
  const { f, fps, t, g } = useClock(s.start);
  const len = s.end - s.start;
  const energy = burstEnergy(g, fps);
  // Zoom mínimo 1,3: as frases da publicação ficam acima dos 56 px.
  const zoom = interpolate(t, [0, len], [1.3, 1.5], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  const decay = interpolate(t, [len * 0.55, len], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const fade = interpolate(t, [len * 0.6, len - 0.15], [1, 0.12], clamp);
  const drift = Math.sin(t * 0.9) * 6;

  return (
    <Stage>
      <GlitchLayer energy={energy} decay={decay} frame={f} seed="frases">
        <AbsoluteFill style={{ background: C.bg }}>
          <div
            style={{
              position: "absolute",
              left: SCREEN.x - FOCUS.x,
              top: SCREEN.y - FOCUS.y,
              width: POST_W,
              height: POST_H,
              transformOrigin: `${FOCUS.x}px ${FOCUS.y}px`,
              transform: `translate(${drift}px, ${drift * 0.5}px) scale(${zoom})`,
              opacity: fade,
            }}
          >
            {hasFile(s.image) ? (
              <Img
                src={staticFile(s.image)}
                style={{ width: POST_W, height: POST_H }}
              />
            ) : (
              <div
                style={{ width: POST_W, height: POST_H, background: C.panel }}
              />
            )}
            {/* Esconde as hashtags pequenas do fundo da publicação. */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 1235,
                bottom: 0,
                background: "linear-gradient(#12121200, #121212 45%)",
              }}
            />
            {LIST_ITEMS.map((it, i) => {
              const line = s.lines[i];
              if (!line) return null;
              const at = Math.round((line.at - s.start) * fps);
              const p = interpolate(f, [at, at + 8], [0, 1], {
                ...clamp,
                easing: Easing.out(Easing.cubic),
              });
              return (
                <div
                  key={line.text}
                  style={{
                    position: "absolute",
                    left: it.x0,
                    top: it.y + 34,
                    height: 7,
                    width: (it.x1 - it.x0) * p,
                    background: C.accent,
                  }}
                />
              );
            })}
          </div>
          <AbsoluteFill
            style={{
              background: "linear-gradient(#12121200 70%, #121212 86%)",
            }}
          />
        </AbsoluteFill>
      </GlitchLayer>
    </Stage>
  );
};
