// Ficheiro de dados do vídeo "Fora de Jogo — Revelação".
// Tempos em SEGUNDOS, contados desde o início do vídeo.
// Ajusta aqui textos e tempos; os componentes só leem este ficheiro.
// Ao renderizar, validate() confirma as regras do brief (legendas ≥ 1,5 s,
// cenas seguidas, glitch ≤ 3 flashes por segundo) e para o render se falharem.

export type Caption = { text: string; start: number; end: number };

type Base = { id: string; start: number; end: number; captions: Caption[] };

export type Stat = {
  /** "bars": duas barras a crescer; "number": número grande; "grid": grelha de 100 pessoas. */
  kind: "bars" | "number" | "grid";
  value: number;
  decimals: number;
  prefix: string;
  suffix: string;
  label: string;
  source: string;
  bars?: { label: string; value: number }[];
  /** Quantas pessoas de 100 se acendem na grelha. */
  gridLit?: number;
};

export type Scene =
  | (Base & {
      type: "club-post";
      club: string;
      /** A publicação real do clube (4:5). */
      post: string;
      /** Emblema do clube no cabeçalho da publicação. */
      crest: string;
      postCaption: string;
    })
  | (Base & {
      type: "fan-comments";
      club: string;
      post: string;
      postCaption: string;
      /** Contadores do post no feed. Valores fictícios do enredo; ajusta à vontade. */
      likes: { from: number; to: number };
      shares: { from: number; to: number };
      /** Pessoas fictícias. avatar: foto em public/ (se não existir, mostra a inicial). */
      comments: { name: string; avatar: string; text: string; at: number }[];
    })
  | (Base & {
      type: "glitch";
      image: string;
      lines: { text: string; at: number }[];
    })
  | (Base & {
      type: "night-phone";
      /** Filmagem real, se existir. Se não, a cena é animada. */
      clip: string;
      clock: string;
      /** Notificações que chegam ao ecrã. */
      screenText: string[];
      /** Mercados genéricos da app (sem equipas, sem marcas). */
      markets: { label: string; odds: number[] }[];
    })
  | (Base & {
      type: "odd-reveal";
      image: string;
      name: string;
      initials: string;
      word: string;
      sub: string;
      initialsAt: number;
      wordAt: number;
      vanishAt: number;
      /** Números de odds que passam por trás, como num painel de cotações. */
      ticker: number[];
    })
  | (Base & { type: "stats"; stats: Stat[] })
  | (Base & {
      type: "end-card";
      clip: string;
      cardAt: number;
      ctaLead: string;
      ctaNumber: string;
      slogan: string;
      moreLabel: string;
      url: string;
      logos: string[];
    });

export const video = {
  fps: 30,
  width: 1080,
  height: 1920,
  durationInSeconds: 48.53,
  voice: "audio/voz.mp3",
  music: "audio/musica.mp3",
  // Volume da música: 20% enquanto há voz, este valor no resto do tempo.
  musicVolumeWithVoice: 0.2,
  musicVolumeAlone: 0.8,
  // Na revelação a música desce para quase nada (fração do volume normal).
  musicDipVolume: 0.05,
};

// Momentos de glitch (segundos). Cada um dura ~4 frames.
// Nunca mais de 3 num segundo; o validate() verifica.
// Os momentos em que as frases e as iniciais entram também têm glitch, por isso estão nesta lista.
export const glitchBursts = [
  10.91, 11.72, 12.88, 13.46, 14.04, 14.81, 16.04, 16.7, 17.1, 17.5, 25.49, 26.81, 27.22, 28.8, 29.26, 29.73,
];

// Cortes com glitch entre cenas (início da cena seguinte). Contam para o limite de flashes.
export const glitchCuts = [
  10.61, 24.1,
];

export const scenes: Scene[] = [
  {
    id: "anuncio",
    type: "club-post",
    start: 0,
    end: 4.1,
    club: "União de Leiria",
    post: "img/post_bemvindo_cor.jpg",
    crest: "logos/ul_cor.png",
    postCaption: "O reforço que nunca falha.",
    captions: [
      { text: "Esta manhã apresentámos o Osvaldo.", start: 0.8, end: 3.45 },
    ],
  },
  {
    id: "comentarios",
    type: "fan-comments",
    start: 4.1,
    end: 10.61,
    club: "União de Leiria",
    post: "img/post_perfil.jpg",
    postCaption: "O reforço que nunca falha.",
    likes: { from: 120, to: 2400 },
    shares: { from: 8, to: 310 },
    comments: [
      { name: "Rui Ferreira", avatar: "img/avatares/rui.jpg", text: "Quem é este?", at: 5.1 },
      { name: "José Rocha", avatar: "img/avatares/jose.jpg", text: "Não encontro nada dele", at: 7.08 },
      { name: "Maria Sousa", avatar: "img/avatares/maria.jpg", text: "100% de eficácia? É real?", at: 8.62 },
    ],
    captions: [
      { text: "Desde então, pesquisaste.", start: 4.5, end: 6.27 },
      { text: "Comentaste. Partilhaste.", start: 6.37, end: 8.47 },
      { text: "Querias acreditar.", start: 8.57, end: 10.26 },
    ],
  },
  {
    id: "frases",
    type: "glitch",
    start: 10.61,
    end: 17.76,
    image: "img/post_perfil.jpg",
    lines: [
      { text: "100% de eficácia.", at: 10.91 },
      { text: "Vitória certa.", at: 12.88 },
      { text: "Sem riscos.", at: 14.04 },
    ],
    captions: [
      { text: "100% de eficácia.", start: 10.91, end: 12.83 },
      { text: "Vitória certa. Sem riscos.", start: 12.88, end: 15.22 },
      { text: "Já ouviste isto antes.", start: 15.77, end: 17.51 },
    ],
  },
  {
    id: "noite",
    type: "night-phone",
    start: 17.76,
    end: 24.1,
    clip: "clips/noite.mp4",
    clock: "02:47",
    screenText: ["Aposta certa.", "Ganho garantido.", "Sem riscos."],
    markets: [
      { label: "Vitória da casa", odds: [1.85, 1.8, 1.72, 1.65] },
      { label: "Empate", odds: [3.4, 3.5, 3.6, 3.75] },
      { label: "Mais de 2,5 golos", odds: [2.1, 2.05, 1.95, 1.9] },
    ],
    captions: [
      { text: "Não são as palavras de um jogador.", start: 18.56, end: 20.98 },
      {
        text: "São as de quem vive de te fazer apostar.",
        start: 21.23,
        end: 23.75,
      },
    ],
  },
  {
    id: "revelacao",
    type: "odd-reveal",
    start: 24.1,
    end: 30.49,
    image: "img/osvaldo.jpg",
    name: "Osvaldo Dias Duarte",
    initials: "O.D.D.",
    word: "ODD",
    sub: "de odds",
    initialsAt: 26.14,
    wordAt: 27.22,
    vanishAt: 28.73,
    ticker: [1.85, 2.1, 3.4, 1.5, 2.75, 4.2, 1.95, 3.1, 1.65, 2.4],
    captions: [
      { text: "Osvaldo Dias Duarte.", start: 24.4, end: 26.14 },
      { text: "O. D. D. De odds.", start: 26.89, end: 28.58 },
      { text: "Ele não existe.", start: 28.73, end: 30.23 },
    ],
  },
  {
    id: "dados",
    type: "stats",
    start: 30.49,
    end: 40.03,
    stats: [
      {
        kind: "bars",
        value: 782,
        decimals: 0,
        prefix: "",
        suffix: "",
        label: "pessoas em consulta no ICAD em 2025",
        source: "Fonte: ICAD",
        bars: [
          { label: "2023", value: 358 },
          { label: "2025", value: 782 },
        ],
      },
      {
        kind: "number",
        value: 118,
        decimals: 0,
        prefix: "+",
        suffix: "%",
        label: "do que em 2023",
        source: "Fonte: ICAD",
      },
      {
        kind: "grid",
        value: 36.2,
        decimals: 1,
        prefix: "",
        suffix: "%",
        label: "dos novos registos nas apostas têm 18 a 24 anos",
        source: "Fonte: SRIJ, 2.º trimestre de 2026",
        gridLit: 36,
      },
    ],
    captions: [
      { text: "Isto também é verdade,", start: 30.79, end: 32.43 },
      { text: "mas não como o Osvaldo queria.", start: 32.43, end: 34.59 },
      {
        text: "Quem aposta, no fim, acaba por perder.",
        start: 34.69,
        end: 37.58,
      },
      { text: "A casa tem sempre vantagem.", start: 37.68, end: 39.68 },
    ],
  },
  {
    id: "apelo",
    type: "end-card",
    start: 40.03,
    end: 48.53,
    clip: "clips/tunel.mp4",
    cardAt: 43.18,
    ctaLead: "Fala. Liga",
    ctaNumber: "1414",
    slogan: "O Jogo que Ninguém Vê",
    moreLabel: "Sabe mais em",
    url: "foradejogo.pt",
    logos: ["logos/logo_fora_de_jogo.png", "logos/ul_cor.png", "logos/dianova.png"],
    captions: [
      {
        text: "Há quem esteja a perder e não diga a ninguém.",
        start: 40.33,
        end: 43.03,
      },
      { text: "Não é fraqueza.", start: 43.18, end: 44.69 },
      { text: "É o jogo que ninguém vê.", start: 45.24, end: 46.98 },
    ],
  },
];

export const allCaptions = (): Caption[] => scenes.flatMap((s) => s.captions);

export function validate() {
  const errors: string[] = [];
  let t = 0;
  for (const s of scenes) {
    if (Math.abs(s.start - t) > 1e-6)
      errors.push(`Cena "${s.id}" devia começar em ${t}s`);
    t = s.end;
  }
  if (Math.abs(t - video.durationInSeconds) > 1e-6)
    errors.push(`As cenas acabam em ${t}s, não em ${video.durationInSeconds}s`);
  const caps = allCaptions();
  caps.forEach((c, i) => {
    if (c.end - c.start < 1.5 - 1e-6)
      errors.push(
        `Legenda "${c.text}" fica só ${(c.end - c.start).toFixed(2)}s (mínimo 1,5s)`,
      );
    const next = caps[i + 1];
    if (next && next.start < c.end - 1e-6)
      errors.push(`Legendas sobrepostas: "${c.text}" e "${next.text}"`);
  });
  const sorted = [...glitchBursts, ...glitchCuts].sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i++) {
    const inWindow = sorted.filter(
      (b) => b >= sorted[i] && b < sorted[i] + 1,
    ).length;
    if (inWindow > 3)
      errors.push(`Mais de 3 glitches no segundo a partir de ${sorted[i]}s`);
  }
  if (errors.length)
    throw new Error("Dados do vídeo inválidos:\n" + errors.join("\n"));
}
