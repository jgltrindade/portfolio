/**
 * Desenho das lâminas em canvas: o corpo é uma malha de triângulos em tons muito próximos, com linhas
 * discretas entre eles, e na ponta de cima ela encolhe e rareia; alguns dos mais altos se soltam, sobem girando, somem
 * e nascem de novo. A lâmina escolhida se recompõe e ganha a cor de destaque. As cores vêm do tema:
 * --blade-fill e --color-accent-fill no fundo; as do texto e a de destaque, quase transparentes, nas linhas
 * e nos tons.
 *
 * Só desenha enquanto está na tela; com "reduzir movimento", mostra um quadro parado.
 */
export interface BladeState {
  /** Altura da lâmina, em pixels. */
  height: number;
  /** Escolhida: ponta inteira e na cor de destaque. */
  whole: boolean;
  /** À esquerda da escolhida: a inclinação da ponta sobe para a direita. */
  before: boolean;
}

export interface BladeOptions extends BladeState {
  canvas: HTMLCanvasElement;
  width: number;
  /** Maior altura que a lâmina pode ter. */
  maxHeight: number;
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
  loose: boolean;
  /** Posição em `TONES`; -1 para a cor pura. */
  tone: number;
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
  /** Linhas da malha e triângulos de cada tom, com a origem na linha em que a ponta começa. */
  lines: Path2D;
  tones: Path2D[];
  /** Valores mostrados, que seguem os de destino (`height`, `whole` e `tinted`). */
  shownHeight: number;
  shownWhole: number;
  shownColor: number;
  hovered: boolean;
  idle: boolean;
}

export interface TipsStyle {
  /** Fileiras de triângulos na ponta. */
  rows: number;
  /** Espaço acima da lâmina, em pixels, para os triângulos que sobem. */
  headroom: number;
}

const MAX_PIXEL_RATIO = 2;
const COLUMNS = 4;
/** Opacidade das linhas do corpo: só uma textura, para não disputar com o nome. */
const LINE_ALPHA = 0.085;
/** Tons dos triângulos: uma cor bem transparente por cima do fundo, na lâmina normal e na escolhida. */
const TONES = [
  { color: 'line', alpha: 0.02, activeAlpha: 0.02 },
  { color: 'line', alpha: 0.045, activeAlpha: 0.04 },
  { color: 'accent', alpha: 0.055, activeAlpha: 0.06 },
  { color: 'accent', alpha: 0.1, activeAlpha: 0.08 },
] as const;
/** Folga lateral do canvas, em pixels, para os triângulos que se afastam. */
const SIDE_ROOM = 8;
const SQRT3_2 = Math.sqrt(3) / 2;
const FRAME_MS = 32;
/** Instante mostrado com "reduzir movimento", em milissegundos. */
const STILL_TIME = 2600;

export class BlindTips {
  private blades: Blade[] = [];
  private colors = { fill: '', active: '', line: '', activeLine: '', accent: '' };
  private style?: TipsStyle;
  private readonly ratio: number;
  private readonly observer: IntersectionObserver;
  private frameId = 0;
  private lastFrame = 0;
  private visible = false;

  constructor(
    private readonly window: Window & typeof globalThis,
    private readonly host: Element,
  ) {
    this.ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
    this.observer = new window.IntersectionObserver(
      (entries) => {
        this.visible = entries[entries.length - 1].isIntersecting;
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
        ...createTexture(option, side, style.rows),
        shownHeight: option.height,
        shownWhole: Number(option.whole),
        shownColor: Number(option.whole),
        hovered: false,
        idle: false,
      };
      blade.triangles = createMesh(blade, style.rows);
      this.blades.push(blade);
    }
    this.style = style;
    this.readColors();
  }

  /** Relê as cores do tema. */
  readColors(): void {
    const style = getComputedStyle(this.host);
    this.colors = {
      fill: style.getPropertyValue('--blade-fill').trim(),
      active: style.getPropertyValue('--color-accent-fill').trim(),
      line: style.getPropertyValue('--blade-ink').trim(),
      activeLine: style.getPropertyValue('--color-accent-contrast').trim(),
      accent: style.getPropertyValue('--color-accent-mid').trim(),
    };
    for (const blade of this.blades) blade.idle = false;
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

  /** Lâmina sob o mouse: ganha a cor de destaque. */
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
    const { context: g, canvas, side, tip, shownWhole, shownColor } = blade;
    const r = this.ratio;
    const bottom = canvas.height / r;
    /** Linha em que o corpo termina e a malha começa. */
    const base = bottom - blade.shownHeight + tip;
    const solidTop = base - tip * shownWhole;

    // A cor de destaque entra por cima da normal, aos poucos.
    const fill = (alpha: number, draw: () => void) => {
      g.globalAlpha = alpha;
      g.fillStyle = this.colors.fill;
      draw();
      if (shownColor > 0) {
        g.globalAlpha = alpha * shownColor;
        g.fillStyle = this.colors.active;
        draw();
      }
    };

    g.globalAlpha = 1;
    g.clearRect(0, 0, canvas.width, canvas.height);
    // Um pixel por baixo da malha, para não aparecer a emenda.
    const top = solidTop - 1;
    fill(1, () => g.fillRect(SIDE_ROOM * r, top * r, blade.width * r, (bottom - top) * r));

    // Os presos à lâmina são cortados nas laterais dela; os soltos podem passar um pouco.
    const paintTriangles = (loose: boolean) => {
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
        const draw = () => {
          g.beginPath();
          for (const [x, y] of points) {
            g.lineTo((SIDE_ROOM + pose.x + x) * r, (base - pose.y + y) * r);
          }
          g.closePath();
          g.fill();
        };
        fill(pose.alpha, draw);
        if (loose && triangle.tone >= 0) this.tint(blade, triangle.tone, pose.alpha, draw);
      }
      g.restore();
    };

    if (shownWhole < 1) paintTriangles(false);
    this.paintTexture(blade, base);
    if (shownWhole < 1) paintTriangles(true);
  }

  /**
   * Tons e linhas da lâmina, na mesma malha da ponta: entram nela por cima dos triângulos presos e, onde
   * eles encolhem, as linhas viram as frestas.
   */
  private paintTexture(blade: Blade, base: number): void {
    const { context: g, canvas, width, shownColor } = blade;
    const r = this.ratio;
    g.save();
    g.beginPath();
    g.rect(SIDE_ROOM * r, 0, width * r, canvas.height);
    g.clip();
    // Só sobre o que já foi pintado.
    g.globalCompositeOperation = 'source-atop';
    g.setTransform(r, 0, 0, r, SIDE_ROOM * r, base * r);
    blade.tones.forEach((path, tone) => this.tint(blade, tone, 1, () => g.fill(path)));
    g.lineWidth = 1;
    g.strokeStyle = this.colors.line;
    g.globalAlpha = LINE_ALPHA * (1 - shownColor);
    g.stroke(blade.lines);
    g.strokeStyle = this.colors.activeLine;
    g.globalAlpha = LINE_ALPHA * shownColor;
    g.stroke(blade.lines);
    g.restore();
  }

  /** Aplica um tom por cima do fundo; na escolhida, todos são a cor do texto dela. */
  private tint(
    { context: g, shownColor }: Blade,
    tone: number,
    alpha: number,
    draw: () => void,
  ): void {
    const { color, alpha: normal, activeAlpha } = TONES[tone];
    if (shownColor < 1) {
      g.fillStyle = this.colors[color];
      g.globalAlpha = alpha * normal * (1 - shownColor);
      draw();
    }
    if (shownColor > 0) {
      g.fillStyle = this.colors.activeLine;
      g.globalAlpha = alpha * activeAlpha * shownColor;
      draw();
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
  let scale = triangle.size * (1 - 0.1 * Math.min(1, Math.max(0, triangle.t - 0.4) * 3) * wave);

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
      const up = isUp(row, column);
      const x = ((column + 1) * side) / 2;
      const y = (row + (up ? 1 / 3 : 2 / 3)) * rowHeight;
      const slope = before ? 1 - x / width : x / width;
      const t = y / (rowHeight * rows) + slope * 0.36 - 0.12;
      const size = 1.08 - Math.max(0, t - 0.32) * 0.95;
      const [keep, free, phase, speed, spin, drift] = Array.from({ length: 6 }, random);
      if (keep < (t - 0.5) * 0.9) continue;
      const inside = x - side / 2 > -0.5 && x + side / 2 < width + 0.5;
      if (t > 0.5 && !inside) continue;
      triangles.push({
        x,
        y,
        up,
        t,
        // Colados ao corpo no começo, sem risco entre eles; mais acima, menores e com frestas.
        size: size > 0.95 ? 1.08 : size,
        alpha: 1,
        loose: inside && t > 0.5 && free < 0.45,
        tone: toneAt(seed, row, column),
        phase,
        duration: 7000 + speed * 6000,
        spin: (spin - 0.5) * 2.4,
        drift: (drift - 0.5) * side * 1.1,
        rise: side * (1.3 + speed * 1.3),
      });
    }
  }
  return triangles;
}

/** Malha da lâmina inteira, da ponta até a base na maior altura. Fileiras negativas ficam abaixo da ponta. */
function createTexture(
  { width, maxHeight, seed }: BladeOptions,
  side: number,
  rows: number,
): Pick<Blade, 'lines' | 'tones'> {
  const rowHeight = side * SQRT3_2;
  const lines = new Path2D();
  const tones = TONES.map(() => new Path2D());
  for (let row = rows - 1; row >= -Math.ceil(maxHeight / rowHeight); row--) {
    const top = -(row + 1) * rowHeight;
    const bottom = -row * rowHeight;
    lines.moveTo(0, top);
    lines.lineTo(width, top);
    for (let column = -1; column < COLUMNS * 2; column++) {
      const x = ((column + 1) * side) / 2;
      const [tipY, baseY] = isUp(row, column) ? [top, bottom] : [bottom, top];
      lines.moveTo(x, tipY);
      lines.lineTo(x + side / 2, baseY);
      const tone = toneAt(seed, row, column);
      if (tone < 0) continue;
      tones[tone].moveTo(x, tipY);
      tones[tone].lineTo(x + side / 2, baseY);
      tones[tone].lineTo(x - side / 2, baseY);
      tones[tone].closePath();
    }
  }
  return { lines, tones };
}

function isUp(row: number, column: number): boolean {
  return (row + column) % 2 === 0;
}

/** Tom de um triângulo da malha: sorteado, mas sempre o mesmo. Um em cada cinco fica com a cor pura. */
function toneAt(seed: number, row: number, column: number): number {
  const noise = Math.sin(seed * 12.9898 + row * 78.233 + column * 37.719) * 43_758.5453;
  return Math.floor((noise - Math.floor(noise)) * (TONES.length + 1)) - 1;
}

/** Sorteio que se repete: cada lâmina se desfaz sempre do mesmo jeito. */
function createRandom(seed: number): () => number {
  let state = seed * 7919 + 17;
  const next = () => (state = (state * 16_807) % 2_147_483_647) / 2_147_483_647;
  for (let i = 0; i < 5; i++) next();
  return next;
}
