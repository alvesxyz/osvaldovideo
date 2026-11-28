# osvaldovideo

Vídeo de revelação da campanha **Fora de Jogo** (O.D.D. = odds), em Remotion com componentes do remocn.
Vertical 1080×1920, 30 fps, cerca de 48 s.

## Ver e renderizar

```bash
npm install
npx remotion studio
```

```bash
npx remotion render fora-de-jogo-revelacao out/fora-de-jogo-revelacao.mp4
```

O render faz um frame de cada vez (definido em `remotion.config.ts`), porque em paralelo o Chromium partia alguns frames. Demora uns 4 minutos.

## Onde mexer

- `src/videos/fora-de-jogo-revelacao/scenes.ts`: textos, tempos das cenas, legendas, dados e glitches. Ao renderizar, `validate()` confirma as regras do brief (legendas com 1,5 s ou mais, no máximo 3 glitches por segundo).
- `src/videos/fora-de-jogo-revelacao/cenas/`: um ficheiro por cena.
- `public/audio/voz/01.mp3` a `19.mp3`: voz off (ElevenLabs, voz Simão), uma frase por legenda, pela ordem das legendas.
- `public/audio/musica.mp3`: se existir, toca a 20% enquanto há voz.
- `public/clips/noite.mp4` e `public/clips/tunel.mp4`: se existirem, substituem as cenas animadas.

## Depois de mudar uma frase da voz

```bash
python3 scripts/retime.py
```

O script recalcula a linha do tempo a partir da duração real dos clips. A voz encadeia com pausas curtas (ajustáveis em `PLAN`, no topo do script) e o resto acompanha. Pode correr-se as vezes que for preciso.

## Em falta

- Link do QR para o vídeo do capitão (`qrUrl` em `scenes.ts`).
- Música.
