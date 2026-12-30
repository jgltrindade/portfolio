import { clamp, wrap } from '../shared/circular';
import { addTriangle, fitCanvas } from './tuning';

/** Marcas entre uma estação e a seguinte. */
const MARKS = 10;
/** Largura a partir da qual as estações ficam mais espaçadas e os nomes, maiores. */
const PHONE_PX = 768;

/** Mostrador do rádio: uma régua de triângulos, com o nome de cada projeto na sua estação. */
export class Dial {
  private surface: ReturnType<typeof fitCanvas> = null;
  private colors = { text: '', muted: '', accent: '' };
  private font = '';
  private phone = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly window: Window,
  ) {}

  /** Distância, em pixels, entre duas estações. */
  get unit(): number {
    return this.phone ? 170 : 270;
  }

  /** Refaz o canvas e relê as cores. Chame ao mudar o tamanho ou o tema. */
  refresh(): void {
    this.surface = fitCanvas(this.canvas, this.window);
    this.phone = this.canvas.clientWidth < PHONE_PX;
    const style = getComputedStyle(this.canvas);
    const color = (name: string) => style.getPropertyValue(name).trim();
    this.colors = { text: color('--color-text'), muted: color('--color-muted'), accent: color('--color-accent') };
    this.font = style.fontFamily;
  }

  draw(position: number, names: string[]): void {
    if (!this.surface) return;
    const { context, width, height } = this.surface;
    const center = width / 2;
    const reach = center / this.unit;
    context.clearRect(0, 0, width, height);
    context.textAlign = 'center';

    const first = Math.floor((position - reach) * MARKS) - 1;
    const last = Math.ceil((position + reach) * MARKS) + 1;
    for (let mark = first; mark <= last; mark++) {
      const x = center + (mark / MARKS - position) * this.unit;
      const isStation = wrap(mark, MARKS) === 0;
      // As marcas crescem perto da agulha e somem nas bordas.
      const closeness = Math.exp(-(((x - center) / (this.unit * 0.42)) ** 2));
      const fade = clamp((center - Math.abs(x - center)) / (width * 0.16));

      context.globalAlpha = fade * (isStation ? 1 : 0.4 + closeness * 0.6);
      context.fillStyle = context.strokeStyle =
        isStation || closeness > 0.6 ? this.colors.accent : this.colors.muted;
      context.beginPath();
      addTriangle(context, x, height - 2, isStation ? 13 : 7, isStation ? 26 + closeness * 12 : 9 + closeness * 17);
      if (!isStation && mark % 3 === 0) context.stroke();
      else context.fill();

      if (isStation) this.drawName(names[wrap(mark / MARKS, names.length)], x, Math.abs(mark / MARKS - position), fade);
    }
    context.globalAlpha = 1;
  }

  private drawName(name: string, x: number, distance: number, fade: number): void {
    const { context, height } = this.surface!;
    const focus = clamp(1 - distance);
    const [small, large] = this.phone ? [15, 21] : [17, 27];
    const size = small + (large - small) * focus * focus * (3 - 2 * focus);
    context.globalAlpha = fade * (0.55 + focus * 0.45);
    context.fillStyle = focus > 0.5 ? this.colors.text : this.colors.muted;
    context.font = `${focus > 0.5 ? 700 : 600} ${size}px ${this.font}`;
    context.fillText(name, x, height - 52);
  }
}
