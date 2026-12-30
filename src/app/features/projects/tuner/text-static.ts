import { noise } from '../shared/circular';
import { Tuning, addTriangle, fitCanvas } from './tuning';

interface Glyph {
  char: string;
  x: number;
  /** Linha de base do texto. */
  y: number;
  width: number;
  seed: number;
  /** De 0 a 1: em que ponto do caminho até o outro projeto a letra dá lugar às dele. */
  order: number;
  /** De 0 a 1: com quanto chiado ela vira triângulo. */
  strength: number;
  /** O triângulo que ela vira. */
  triangle: { color: number; outlined: boolean; pointsDown: boolean };
}

/** Trecho com a mesma fonte e cor. */
interface Run {
  font: string;
  /** Estilo ao vivo: a cor acompanha a transição ao trocar o tema no meio do chiado. */
  style: CSSStyleDeclaration;
  size: number;
  glyphs: Glyph[];
}

/** Trocas do chiado por segundo. */
const TICKS = 14;
/** Tokens das cores dos triângulos. */
const TRIANGLE_COLORS = ['--color-accent', '--color-accent-mid', '--color-accent-fill', '--color-muted'];

/** Sorteios prontos: são milhares por quadro. */
const RANDOM = Float32Array.from({ length: 1024 }, (_, i) => noise(i + 1));
const random = (seed: number): number => RANDOM[seed & 1023];

/**
 * Chiado do texto: enquanto o rádio está fora da estação, desenha as letras de verdade no lugar delas.
 * Primeiro as linhas perdem o sincronismo e algumas letras se trocam; depois tudo vira triângulos,
 * que aos poucos formam o texto do outro projeto.
 *
 * O texto de verdade continua na página, só que transparente (veja `is-detuned` em project-tuner.scss).
 */
export class TextStatic {
  private surface: ReturnType<typeof fitCanvas> = null;
  /** Textos já medidos. */
  private readonly runs = new Map<HTMLElement, Run[]>();
  private triangleColors: string[] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly window: Window,
  ) {}

  resize(): void {
    this.surface = fitCanvas(this.canvas, this.window);
    this.forget();
  }

  /** Descarta as medidas: o texto é medido de novo na próxima vez que sair da estação. */
  forget(): void {
    this.runs.clear();
    this.triangleColors = [];
  }

  clear(): void {
    this.surface?.context.clearRect(0, 0, this.surface.width, this.surface.height);
  }

  /** `from` e `to` são os elementos com o texto de cada projeto; podem ser o mesmo, se o texto troca no caminho. */
  draw(from: HTMLElement, to: HTMLElement, { mix, noise: level }: Tuning, time: number): void {
    if (!this.surface) return;
    if (!this.triangleColors.length) this.readColors();
    this.clear();

    const tick = Math.floor((time / 1000) * TICKS) % 997;
    // Um caminho por cor, cheio ou vazado: centenas de triângulos com poucos comandos de desenho.
    const filled = this.triangleColors.map(() => new Path2D());
    const outlined = this.triangleColors.map(() => new Path2D());
    const addStatic = (glyph: Glyph, size: number, shift: number) => {
      const flicker = random(glyph.seed + tick * 37);
      if (flicker < 0.16) return; // piscou
      const { color, outlined: isOutlined, pointsDown } = glyph.triangle;
      const height = size * (0.42 + 0.38 * flicker);
      addTriangle(
        (isOutlined ? outlined : filled)[color],
        glyph.x + glyph.width / 2 + shift,
        pointsDown ? glyph.y - height : glyph.y,
        height * 1.1,
        pointsDown ? -height : height,
      );
    };

    const { context } = this.surface;
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    for (const [element, arriving] of [
      [from, false],
      [to, true],
    ] as const) {
      // Só o projeto mais próximo da agulha mostra letras; o outro aparece como chiado entre elas.
      const readable = arriving === mix > 0.5;
      for (const run of this.runsOf(element)) {
        context.font = run.font;
        context.fillStyle = run.style.color;
        let line = NaN;
        let shift = 0;
        for (let index = 0; index < run.glyphs.length; index++) {
          const glyph = run.glyphs[index];
          if (glyph.order < mix !== arriving) continue;
          if (glyph.y !== line) {
            line = glyph.y;
            shift = this.lineShift(line, level, tick, time);
          }
          if (!readable || glyph.strength < level * 1.5 - 0.15) {
            addStatic(glyph, run.size, shift);
            continue;
          }
          const swapped = random(glyph.seed * 3 + tick * 53) < level * 1.1;
          const { char, width } = swapped ? this.lookalike(run, index, tick) : glyph;
          context.fillText(char, glyph.x + shift + (glyph.width - width) / 2, glyph.y);
        }
      }
    }

    this.triangleColors.forEach((color, i) => {
      context.fillStyle = context.strokeStyle = color;
      context.fill(filled[i]);
      context.stroke(outlined[i]);
    });
  }

  /** Outra letra do mesmo texto, de largura parecida: cabe no lugar sem cobrir as vizinhas. */
  private lookalike({ glyphs }: Run, index: number, tick: number): Glyph {
    const glyph = glyphs[index];
    for (let attempt = 1; attempt <= 5; attempt++) {
      const other = glyphs[(index + attempt * 7 + tick) % glyphs.length];
      if (Math.abs(other.width - glyph.width) < glyph.width * 0.3) return other;
    }
    return glyph;
  }

  /** Como na TV sem sincronismo: a linha ondula e, de vez em quando, uma delas salta para o lado. */
  private lineShift(y: number, level: number, tick: number, time: number): number {
    const line = Math.round(y);
    const wave = Math.sin(y * 0.06 + time * 0.009) * level * 5;
    const jumps = random(line + tick * 29) < level * 0.55;
    return jumps ? wave + (random(line * 5 + tick * 11) - 0.5) * level * 44 : wave;
  }

  private runsOf(element: HTMLElement): Run[] {
    let runs = this.runs.get(element);
    if (!runs) this.runs.set(element, (runs = this.measure(element)));
    return runs;
  }

  private measure(element: HTMLElement): Run[] {
    const { context } = this.surface!;
    const origin = this.canvas.getBoundingClientRect();
    const document = element.ownerDocument;
    const range = document.createRange();
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const runs: Run[] = [];
    let seed = 1;
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      const parent = node.parentElement!;
      const style = getComputedStyle(parent);
      if (!node.data.trim() || style.visibility === 'hidden' || parent.closest('.visually-hidden')) continue;

      const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      context.font = font;
      const { fontBoundingBoxAscent: ascent } = context.measureText('x');
      const run: Run = { font, style, size: parseFloat(style.fontSize), glyphs: [] };
      for (let i = 0; i < node.data.length; i++) {
        if (!node.data[i].trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getBoundingClientRect();
        if (!rect.width) continue;
        run.glyphs.push({
          char: style.textTransform === 'uppercase' ? node.data[i].toUpperCase() : node.data[i],
          x: rect.left - origin.left,
          y: rect.top - origin.top + ascent,
          width: rect.width,
          seed,
          order: noise(seed),
          strength: noise(seed + 8.8),
          triangle: {
            color: Math.floor(noise(seed * 1.7) * TRIANGLE_COLORS.length),
            outlined: noise(seed + 5.2) > 0.68,
            pointsDown: noise(seed + 2.4) > 0.5,
          },
        });
        seed++;
      }
      if (run.glyphs.length) runs.push(run);
    }
    return runs;
  }

  private readColors(): void {
    const style = getComputedStyle(this.canvas);
    this.triangleColors = TRIANGLE_COLORS.map((name) => style.getPropertyValue(name).trim());
  }
}
