import { clamp, wrap } from '../shared/circular';
import { addTriangle, fitCanvas } from './tuning';

/** Marcas entre uma estação e a seguinte. */
const MARKS = 10;
/** Mesmo limite do mixin `md`: a partir dele, as estações ficam mais espaçadas e os nomes, maiores. */
const DESKTOP = '(min-width: 48rem)';
/** Do alto do canvas até o ponto mais alto do arco (px). O resto da altura (project-tuner.scss) é a curva. */
const PHONE_CREST = 108;
const DESKTOP_CREST = 126;
/** Dos nomes até o arco (px). */
const NAME_LIFT = 50;

/**
 * Mostrador do rádio: a borda de um botão grande, que gira. As marcas são triângulos em cima dela, e cada projeto
 * fica na sua estação. As pontas somem com a máscara do CSS.
 */
export class Dial {
  private surface: ReturnType<typeof fitCanvas> = null;
  private colors = { text: '', muted: '', accent: '', line: '' };
  private font = '';
  private desktop = false;
  /** Raio do botão. */
  private radius = 1;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly window: Window,
  ) {}

  /** Distância, em pixels e ao longo do arco, entre duas estações. */
  get unit(): number {
    return this.desktop ? 270 : 170;
  }

  private get crest(): number {
    return this.desktop ? DESKTOP_CREST : PHONE_CREST;
  }

  /** Refaz o canvas e relê as cores. Chame ao mudar o tamanho ou o tema. */
  refresh(): void {
    this.surface = fitCanvas(this.canvas, this.window);
    this.desktop = this.window.matchMedia(DESKTOP).matches;
    if (this.surface) {
      const { width, height } = this.surface;
      const rise = Math.max(1, height - this.crest - 2);
      this.radius = ((width / 2) ** 2 + rise ** 2) / (2 * rise);
    }
    const style = getComputedStyle(this.canvas);
    const color = (name: string) => style.getPropertyValue(name).trim();
    this.colors = {
      text: color('--color-text'),
      muted: color('--color-muted'),
      accent: color('--color-accent'),
      line: color('--color-border-strong'),
    };
    this.font = style.fontFamily;
  }

  /** Quantas estações há entre a agulha e um ponto a `dx` pixels dela. */
  stationsAt(dx: number): number {
    return (Math.asin(clamp(dx / this.radius, -1, 1)) * this.radius) / this.unit;
  }

  draw(position: number, names: string[]): void {
    if (!this.surface) return;
    const { context, width, height } = this.surface;
    const { crest, radius, unit } = this;
    const center = width / 2;
    const reach = this.stationsAt(center);
    context.clearRect(0, 0, width, height);
    context.textAlign = 'center';

    context.strokeStyle = this.colors.line;
    context.lineWidth = 1;
    context.beginPath();
    const half = (reach * unit) / radius;
    context.arc(center, crest + radius, radius, -Math.PI / 2 - half, -Math.PI / 2 + half);
    context.stroke();

    const first = Math.floor((position - reach) * MARKS) - 1;
    const last = Math.ceil((position + reach) * MARKS) + 1;
    for (let mark = first; mark <= last; mark++) {
      const distance = mark / MARKS - position;
      const isStation = wrap(mark, MARKS) === 0;
      // As marcas crescem perto da agulha.
      const closeness = Math.exp(-((distance / 0.42) ** 2));

      // Gira em torno do centro do botão, bem abaixo do canvas.
      context.save();
      context.translate(center, crest + radius);
      context.rotate((distance * unit) / radius);
      context.translate(0, -radius);
      context.globalAlpha = isStation ? 1 : 0.4 + closeness * 0.6;
      context.fillStyle = context.strokeStyle =
        isStation || closeness > 0.6 ? this.colors.accent : this.colors.muted;
      context.beginPath();
      addTriangle(context, 0, 0, isStation ? 13 : 7, isStation ? 26 + closeness * 12 : 9 + closeness * 17);
      if (!isStation && mark % 3 === 0) context.stroke();
      else context.fill();
      if (isStation) this.drawName(names[wrap(mark / MARKS, names.length)], Math.abs(distance));
      context.restore();
    }
  }

  private drawName(name: string, distance: number): void {
    const { context } = this.surface!;
    const focus = clamp(1 - distance);
    const [small, large] = this.desktop ? [17, 27] : [15, 21];
    const size = small + (large - small) * focus * focus * (3 - 2 * focus);
    context.globalAlpha = 0.55 + focus * 0.45;
    context.fillStyle = focus > 0.5 ? this.colors.text : this.colors.muted;
    context.font = `${focus > 0.5 ? 700 : 600} ${size}px ${this.font}`;
    context.fillText(name, 0, -NAME_LIFT);
  }
}
