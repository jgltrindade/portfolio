import { TURN } from './geometry';

type Rgb = [red: number, green: number, blue: number];
export type Vertex = readonly [x: number, y: number];

/** Tokens do tema, do tom mais fechado à cor de destaque. */
const TONE_TOKENS = ['--color-accent-fill', '--color-accent-mid', '--color-accent'];
/** Níveis dos três tons dos triângulos cheios, na ordem em que se alternam. */
const TONE_LEVELS = [1, 0.5, 0];

/** Pincel dos fundos em canvas: triângulos nas cores do tema, em pixels da seção. */
export class Painter {
  private tones: Rgb[] = [];
  private background: Rgb = [0, 0, 0];
  private pit: Rgb = [0, 0, 0];
  /** Quanto o chão escurece, de 0 a 1, com a mesma sombra que escurece a seção que sai (--color-mesh-pit). */
  groundShade = 0;

  constructor(readonly context: CanvasRenderingContext2D) {
    this.readTheme();
  }

  /** Chamado também quando o tema muda: o canvas não acompanha as variáveis do CSS. */
  readTheme(): void {
    const style = getComputedStyle(this.context.canvas);
    const rgb = (token: string): Rgb => {
      // O canvas devolve qualquer cor opaca no formato #rrggbb.
      this.context.fillStyle = style.getPropertyValue(token).trim();
      const hex = String(this.context.fillStyle);
      return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as Rgb;
    };
    this.background = rgb('--color-bg');
    this.pit = rgb('--color-mesh-pit');
    this.tones = TONE_TOKENS.map(rgb);
  }

  /** Triângulo equilátero. Um em cada quatro é vazado; `flatten` estreita a forma, como se ela girasse. */
  triangle(x: number, y: number, radius: number, angle: number, index: number, opacity = 1, flatten = 1): void {
    if (opacity < 0.02 || radius < 0.6) return;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const points = [0, 1, 2].map((corner): Vertex => {
      const along = radius * Math.cos((corner * TURN) / 3);
      const across = radius * Math.sin((corner * TURN) / 3) * flatten;
      return [x + along * cos - across * sin, y + along * sin + across * cos];
    });
    this.shape(points, index, opacity, Math.min(1.5, 0.7 + radius * 0.07));
  }

  /** Forma cheia ou vazada, conforme a posição na sequência de tons. */
  shape(points: readonly Vertex[], index: number, opacity: number, lineWidth: number): void {
    if (index % 4 === 3) this.line(points, opacity, lineWidth, true);
    else this.fill(points, TONE_LEVELS[index % 3], opacity);
  }

  /** Preenche com um tom entre o mais fechado (0) e a cor de destaque (1). */
  fill(points: readonly Vertex[], level: number, opacity: number): void {
    this.trace(points, true);
    this.context.globalAlpha = opacity;
    this.context.fillStyle = this.tone(level);
    this.context.fill();
  }

  /** Cobre o que está atrás com a cor do fundo da página, escurecida por `groundShade`. */
  ground(points: readonly Vertex[]): void {
    this.trace(points, true);
    this.context.globalAlpha = 1;
    const shade = this.groundShade;
    const [red, green, blue] = this.background.map((value, i) =>
      Math.round(value + (this.pit[i] - value) * shade),
    );
    this.context.fillStyle = `rgb(${red} ${green} ${blue})`;
    this.context.fill();
  }

  line(points: readonly Vertex[], opacity: number, lineWidth: number, closed: boolean): void {
    this.trace(points, closed);
    this.context.globalAlpha = opacity;
    this.context.strokeStyle = this.tone(1);
    this.context.lineWidth = lineWidth;
    this.context.lineJoin = 'round';
    this.context.stroke();
  }

  /** Apaga um círculo, deixando ver o fundo da página; `solid` é a parte do raio que some por inteiro. */
  erase(x: number, y: number, radius: number, solid = 1): void {
    const { context } = this;
    const fade = context.createRadialGradient(x, y, radius * solid, x, y, radius);
    fade.addColorStop(0, '#000000ff');
    fade.addColorStop(1, solid < 1 ? '#00000000' : '#000000ff');
    context.save();
    context.globalCompositeOperation = 'destination-out';
    context.globalAlpha = 1;
    context.fillStyle = fade;
    context.beginPath();
    context.arc(x, y, radius, 0, TURN);
    context.fill();
    context.restore();
  }

  private trace(points: readonly Vertex[], closed: boolean): void {
    this.context.beginPath();
    for (const [x, y] of points) this.context.lineTo(x, y);
    if (closed) this.context.closePath();
  }

  private tone(level: number): string {
    const position = Math.min(1, Math.max(0, level)) * (this.tones.length - 1);
    const from = Math.min(this.tones.length - 2, Math.floor(position));
    const channels = this.tones[from].map((start, i) =>
      Math.round(start + (this.tones[from + 1][i] - start) * (position - from)),
    );
    return `rgb(${channels.join(' ')})`;
  }
}
