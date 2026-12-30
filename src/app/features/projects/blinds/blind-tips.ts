/**
 * Desenho das lâminas em canvas: o corpo é sólido e a ponta de cima é uma malha de triângulos que encolhe
 * e rareia; os mais altos se soltam, sobem girando, somem e nascem de novo. A lâmina escolhida se recompõe
 * e ganha as cores da imagem.
 *
 * Só desenha enquanto está na tela; com "reduzir movimento", mostra um quadro parado.
 */
export interface BladeState {
  /** Altura da lâmina, em pixels. */
  height: number;
  /** Escolhida: ponta inteira e em cores. */
  whole: boolean;
  /** À esquerda da escolhida: a inclinação da ponta sobe para a direita. */
  before: boolean;
}

export interface BladeOptions extends BladeState {
  canvas: HTMLCanvasElement;
  width: number;
  /** Maior altura que a lâmina pode ter. */
  maxHeight: number;
  /** Imagem do projeto; vazia, a lâmina fica lisa. */
  image: string;
  seed: number;
}

interface Triangle {
  /** Centro: `x` a partir da esquerda da lâmina, `y` a partir da base da malha, para cima. */
  x: number;
  y: number;
  up: boolean;
  /** Avanço na ponta: 0 no corpo da lâmina, 1 no alto. */
  t: number;
  size: number;
  alpha: number;
  hollow: boolean;
  loose: boolean;
  /** Ciclo de se soltar (só nos `loose`). */
  phase: number;
  duration: number;
  spin: number;
  drift: number;
  rise: number;
}

interface Blade extends BladeOptions {
  context: CanvasRenderingContext2D;
  side: number;
  tip: number;
  triangles: Triangle[];
  /** Valores mostrados, que seguem os de destino (`height`, `whole` e `tinted`). */
  shownHeight: number;
  shownWhole: number;
  shownColor: number;
  hovered: boolean;
  gray?: CanvasPattern;
  color?: CanvasPattern;
  idle: boolean;
}

type GradientStop = readonly [offset: number, color: string];

export interface TipsStyle {
  /** Fileiras de triângulos na ponta. */
  rows: number;
  /** Espaço acima da lâmina, em pixels, para os triângulos que sobem. */
  headroom: number;
  /** Degradê sobre a imagem em cores, da base ao topo. */
  colorShade: readonly GradientStop[];
}

const MAX_PIXEL_RATIO = 2;
const COLUMNS = 4;
/** Folga lateral do canvas, em pixels, para os triângulos que se afastam. */
const SIDE_ROOM = 8;
const SQRT3_2 = Math.sqrt(3) / 2;
const FRAME_MS = 32;
/** Instante mostrado com "reduzir movimento", em milissegundos. */
const STILL_TIME = 2600;
const FLAT_COLOR = '#4a1a28';
const GRAY_SHADE: readonly GradientStop[] = [
  [0, 'rgb(35 8 15 / 0.95)'],
  [1, 'rgb(120 26 48 / 0.62)'],
];

export class BlindTips {
  private blades: Blade[] = [];
  private readonly images = new Map<string, HTMLImageElement>();
  private readonly ratio: number;
  private readonly observer: IntersectionObserver;
  private frameId = 0;
  private lastFrame = 0;
  private visible = false;

  constructor(
    private readonly window: Window & typeof globalThis,
    host: Element,
  ) {
    this.ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
    this.observer = new window.IntersectionObserver(
      (entries) => {
        this.visible = entries[entries.length - 1].isIntersecting;
        if (this.visible) this.blades.forEach((blade) => this.loadImage(blade));
        this.schedule();
      },
      { rootMargin: '200px 0px' },
    );
    this.observer.observe(host);
  }

  /** Prepara as lâminas; chame de novo quando o tamanho delas mudar. */
  mount(options: BladeOptions[], style: TipsStyle): void {
    this.blades = [];
    for (const option of options) {
      const { canvas, width, maxHeight } = option;
      const context = canvas.getContext('2d');
      if (!context || width < 1 || maxHeight < 1) continue;
      const fullWidth = width + 2 * SIDE_ROOM;
      const fullHeight = maxHeight + style.headroom;
      canvas.width = Math.round(fullWidth * this.ratio);
      canvas.height = Math.round(fullHeight * this.ratio);
      canvas.style.left = `${-SIDE_ROOM}px`;
      canvas.style.width = `${fullWidth}px`;
      canvas.style.height = `${fullHeight}px`;

      const side = width / COLUMNS;
      const blade: Blade = {
        ...option,
        context,
        side,
        tip: side * SQRT3_2 * style.rows,
        triangles: [],
        shownHeight: option.height,
        shownWhole: Number(option.whole),
        shownColor: Number(option.whole),
        hovered: false,
        idle: false,
      };
      blade.triangles = createMesh(blade, style.rows);
      this.blades.push(blade);
      this.setTexture(blade, style);
      if (this.visible) this.loadImage(blade);
    }
    this.style = style;
    this.schedule();
  }

  update(states: BladeState[]): void {
    this.blades.forEach((blade, i) => {
      const state = states[i];
      // A escolhida mantém a malha antiga enquanto se recompõe.
      const flipped = !state.whole && state.before !== blade.before;
      Object.assign(blade, state, { before: state.whole ? blade.before : state.before });
      if (flipped) blade.triangles = createMesh(blade, this.style!.rows);
      if (this.reducedMotion()) settle(blade);
      blade.idle = false;
    });
    this.schedule();
  }

  /** Lâmina sob o mouse (ou com o foco): mostra as cores da imagem. */
  hover(index: number, hovered: boolean): void {
    const blade = this.blades[index];
    if (!blade) return;
    blade.hovered = hovered;
    this.schedule();
  }

  destroy(): void {
    this.observer.disconnect();
    this.window.cancelAnimationFrame(this.frameId);
    this.blades = [];
  }

  private style?: TipsStyle;

  private loadImage(blade: Blade): void {
    if (!blade.image) return;
    let image = this.images.get(blade.image);
    if (!image) {
      image = new this.window.Image();
      image.src = blade.image;
      this.images.set(blade.image, image);
    } else if (image.complete) {
      return; // já usada em setTexture
    }
    const loaded = image;
    loaded.addEventListener(
      'load',
      () => {
        if (!this.blades.includes(blade)) return;
        this.setTexture(blade, this.style!);
        this.schedule();
      },
      { once: true },
    );
  }

  /** Preenchimentos da lâmina: a imagem em tons de vinho e em cores, já com o degradê. */
  private setTexture(blade: Blade, style: TipsStyle): void {
    const image = this.images.get(blade.image);
    const ready = image?.complete && image.naturalWidth ? image : undefined;
    blade.gray = this.createTexture(blade, style, GRAY_SHADE, ready, true);
    blade.color = this.createTexture(blade, style, style.colorShade, ready, false);
    blade.idle = false;
  }

  private createTexture(
    { canvas, context }: Blade,
    style: TipsStyle,
    shade: readonly GradientStop[],
    image: HTMLImageElement | undefined,
    gray: boolean,
  ): CanvasPattern | undefined {
    const { width, height } = canvas;
    const texture = canvas.ownerDocument.createElement('canvas');
    texture.width = width;
    texture.height = height;
    const g = texture.getContext('2d');
    if (!g) return undefined;
    g.fillStyle = FLAT_COLOR;
    g.fillRect(0, 0, width, height);
    if (image) {
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      g.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
      if (gray) {
        // Em vez de `filter: grayscale()`, que o canvas do Safari não tem.
        g.globalCompositeOperation = 'saturation';
        g.fillStyle = '#808080';
        g.fillRect(0, 0, width, height);
        g.globalCompositeOperation = 'source-over';
      }
    }
    const gradient = g.createLinearGradient(0, height, 0, style.headroom * this.ratio);
    for (const [offset, color] of shade) gradient.addColorStop(offset, color);
    g.fillStyle = gradient;
    g.fillRect(0, 0, width, height);
    return context.createPattern(texture, 'no-repeat') ?? undefined;
  }

  private schedule(): void {
    if (!this.frameId && this.visible) {
      this.frameId = this.window.requestAnimationFrame((now) => this.tick(now));
    }
  }

  private tick(now: number): void {
    this.frameId = 0;
    if (!this.visible) {
      this.lastFrame = 0;
      return;
    }
    const reduced = this.reducedMotion();
    const elapsed = this.lastFrame ? now - this.lastFrame : FRAME_MS;
    const changing = this.blades.some((blade) => !isSettled(blade));
    // O movimento é lento: 30 quadros por segundo bastam, menos durante a troca de projeto.
    if (!changing && !reduced && elapsed < FRAME_MS) {
      this.schedule();
      return;
    }
    this.lastFrame = now;

    for (const blade of this.blades) {
      if (blade.idle) continue;
      if (reduced) settle(blade);
      else approach(blade, 1 - Math.exp(-Math.min(elapsed, 60) / 95));
      this.paint(blade, reduced ? STILL_TIME : now);
      // Inteira, a lâmina não tem nada em movimento.
      blade.idle = blade.whole && isSettled(blade);
    }
    if (!reduced) this.schedule();
  }

  private paint(blade: Blade, now: number): void {
    const { context: g, canvas, side, tip, gray, color, shownWhole, shownColor } = blade;
    if (!gray || !color) return;
    const r = this.ratio;
    const bottom = canvas.height / r;
    /** Linha em que o corpo termina e a malha começa. */
    const base = bottom - blade.shownHeight + tip;
    const solidTop = base - tip * shownWhole;

    // Os preenchimentos estão em pixels do canvas: o desenho também, sem transformações.
    const fill = (alpha: number, draw: () => void) => {
      g.globalAlpha = alpha;
      g.fillStyle = g.strokeStyle = gray;
      draw();
      if (shownColor > 0) {
        g.globalAlpha = alpha * shownColor;
        g.fillStyle = g.strokeStyle = color;
        draw();
      }
    };

    g.globalAlpha = 1;
    g.clearRect(0, 0, canvas.width, canvas.height);
    fill(1, () => g.fillRect(SIDE_ROOM * r, solidTop * r, blade.width * r, (bottom - solidTop) * r));
    if (shownWhole === 1) return;

    g.lineWidth = 1.1 * r;
    // Os presos à lâmina são cortados nas laterais dela; os soltos podem passar um pouco.
    for (const loose of [false, true]) {
      g.save();
      if (!loose) {
        g.beginPath();
        g.rect(SIDE_ROOM * r, 0, blade.width * r, solidTop * r);
        g.clip();
      }
      for (const triangle of blade.triangles) {
        if (triangle.loose !== loose) continue;
        const pose = poseAt(triangle, now, blade.seed);
        if (!pose) continue;
        const points = corners(triangle.up, side * pose.scale, pose.angle);
        fill(pose.alpha, () => {
          g.beginPath();
          for (const [x, y] of points) {
            g.lineTo((SIDE_ROOM + pose.x + x) * r, (base - pose.y + y) * r);
          }
          g.closePath();
          if (triangle.hollow) g.stroke();
          else g.fill();
        });
      }
      g.restore();
    }
  }

  private reducedMotion(): boolean {
    return !!this.window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }
}

function colorTarget(blade: Blade): number {
  return Number(blade.whole || blade.hovered);
}

function isSettled(blade: Blade): boolean {
  return (
    blade.shownHeight === blade.height &&
    blade.shownWhole === Number(blade.whole) &&
    blade.shownColor === colorTarget(blade)
  );
}

function settle(blade: Blade): void {
  blade.shownHeight = blade.height;
  blade.shownWhole = Number(blade.whole);
  blade.shownColor = colorTarget(blade);
}

function approach(blade: Blade, amount: number): void {
  const step = (from: number, to: number, snap: number) =>
    Math.abs(to - from) < snap ? to : from + (to - from) * amount;
  blade.shownHeight = step(blade.shownHeight, blade.height, 0.3);
  blade.shownWhole = step(blade.shownWhole, Number(blade.whole), 0.004);
  blade.shownColor = step(blade.shownColor, colorTarget(blade), 0.004);
}

/** Posição, tamanho e giro de um triângulo no instante `now`; `null` quando ele não aparece. */
function poseAt(triangle: Triangle, now: number, seed: number) {
  let { x, y, alpha } = triangle;
  let angle = 0;
  const wave = 0.5 + 0.5 * Math.sin(now / 1300 + x * 0.09 - y * 0.12 + seed);
  let scale = triangle.size * (1 - 0.16 * Math.min(1, Math.max(0, triangle.t - 0.1) * 3) * wave);

  if (triangle.loose) {
    const progress = (now / triangle.duration + triangle.phase) % 1;
    const release = triangle.t > 0.5 ? 0.45 : 0.7;
    if (progress < 0.16) {
      scale *= 1 - Math.pow(1 - progress / 0.16, 3);
    } else if (progress > release) {
      const flight = (progress - release) / (0.97 - release);
      if (flight >= 1) return null;
      x += flight * flight * triangle.drift;
      y += Math.pow(flight, 1.35) * triangle.rise;
      angle = flight * triangle.spin;
      scale *= 1 - Math.pow(flight, 1.6);
      alpha *= 1 - flight * flight * 0.5;
    }
  }
  return scale < 0.06 ? null : { x, y, angle, scale, alpha };
}

function corners(up: boolean, side: number, angle: number): [number, number][] {
  const height = side * SQRT3_2 * (up ? 1 : -1);
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  return [
    [0, (-2 / 3) * height],
    [side / 2, height / 3],
    [-side / 2, height / 3],
  ].map(([x, y]) => [x * cos - y * sin, x * sin + y * cos]);
}

function createMesh({ side, width, before, seed }: Blade, rows: number): Triangle[] {
  const random = createRandom(seed);
  const rowHeight = side * SQRT3_2;
  const triangles: Triangle[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = -1; column <= COLUMNS * 2; column++) {
      const up = (row + column) % 2 === 0;
      const x = ((column + 1) * side) / 2;
      const y = (row + (up ? 1 / 3 : 2 / 3)) * rowHeight;
      const slope = before ? 1 - x / width : x / width;
      const t = y / (rowHeight * rows) + slope * 0.36 - 0.12;
      const [keep, hollow, tone, phase, speed, spin, drift] = Array.from({ length: 7 }, random);
      if (keep < (t - 0.5) * 0.9) continue;
      const inside = x - side / 2 > -0.5 && x + side / 2 < width + 0.5;
      if (t > 0.5 && !inside) continue;
      triangles.push({
        x,
        y,
        up,
        t,
        size: 0.93 - Math.max(0, t - 0.15) * 0.5,
        alpha: t < 0.25 ? 1 : [1, 0.82, 0.62][Math.floor(tone * 3)],
        hollow: t > 0.36 && hollow < 0.27,
        loose: inside && t > 0.3,
        phase,
        duration: (t > 0.5 ? 5200 : 11_000) + speed * 5000,
        spin: (spin - 0.5) * 2.4,
        drift: (drift - 0.5) * side * 1.1,
        rise: side * (1.3 + speed * 1.3),
      });
    }
  }
  return triangles;
}

/** Sorteio que se repete: cada lâmina se desfaz sempre do mesmo jeito. */
function createRandom(seed: number): () => number {
  let state = seed * 7919 + 17;
  const next = () => (state = (state * 16_807) % 2_147_483_647) / 2_147_483_647;
  for (let i = 0; i < 5; i++) next();
  return next;
}
