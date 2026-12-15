import { FieldEffect } from './field-effect';
import { MeshFrame, Point } from './mesh-effect';
import { ROW, SIDE } from './mesh-grid';
import { addPolygon, ease } from './tile-effect';

/** Distância do mouse, em px, até onde a cidade se ergue, nas telas largas e estreitas. */
const REACH = { wide: 225, narrow: 150 };
const NARROW = 768;
/** Altura de referência dos prédios, em px; cada um usa uma fração sorteada dela. */
const HEIGHT = 104;
/** Parte dos terrenos sem prédio e dos que viram torre. */
const EMPTY_LOTS = 0.14;
const TOWERS = 0.1;
/** Mola que leva cada prédio à altura: força e amortecimento. */
const STIFFNESS = 62;
const DAMPING = 11;
/** Terremoto do clique: altura, velocidade (px/s), largura da onda e duração (s). */
const QUAKE = { height: 46, speed: 420, width: 46, duration: 1.9 };
/** Distância vertical entre as janelas e o máximo por prédio. */
const FLOOR = 13;
const FLOORS = 10;
const WINDOW_RADIUS = 3.6;

interface Building {
  /** Centro do terreno: dois triângulos da malha que dividem um lado horizontal. */
  x: number;
  y: number;
  /** Altura final, como fração de HEIGHT. */
  share: number;
  height: number;
  speed: number;
  windows: number[];
}

/** Cidade: prédios sobem dos triângulos em volta do mouse e acendem as janelas; o clique provoca um terremoto. */
export class CityEffect extends FieldEffect {
  /** De trás para a frente, para os da frente cobrirem os de trás. */
  private buildings: Building[] = [];
  private quakes: { center: Point; time: number }[] = [];
  private time = 0;

  constructor(layer: HTMLElement) {
    super(layer);
    layer.classList.add('mesh-hover--bold');
  }

  press(center: Point): void {
    this.quakes.push({ center, time: 0 });
  }

  protected clear(): void {
    this.quakes = [];
    this.buildings = this.grid.nodes
      .filter((node) => node.row > 0 && this.grid.neighbor(node, 0))
      .map(({ x, y }) => ({
        x: x + SIDE / 2,
        y,
        share: drawShare(),
        height: 0,
        speed: 0,
        windows: Array.from({ length: FLOORS }, () => Math.random()),
      }));
  }

  protected update({ pointer, width, elapsed, reducedMotion }: MeshFrame): boolean {
    this.time += elapsed;
    for (const quake of this.quakes) quake.time += elapsed;
    this.quakes = reducedMotion ? [] : this.quakes.filter(({ time }) => time < QUAKE.duration);

    const reach = width < NARROW ? REACH.narrow : REACH.wide;
    let standing = false;
    for (const building of this.buildings) {
      const distance = pointer
        ? Math.hypot(building.x - pointer.x, (building.y - pointer.y) * 0.9)
        : Infinity;
      let target = distance < reach ? building.share * HEIGHT * ease(1 - distance / reach) : 0;
      if (reducedMotion) {
        building.height = target;
        continue;
      }
      for (const quake of this.quakes) target += quakeHeight(quake, building);
      building.speed +=
        ((target - building.height) * STIFFNESS - building.speed * DAMPING) * elapsed;
      building.height += building.speed * elapsed;
      if (building.height > 0.5 || target > 0) standing = true;
      else building.height = building.speed = 0;
    }
    return standing || this.quakes.length > 0;
  }

  protected paint(context: CanvasRenderingContext2D): void {
    context.lineWidth = 0.9;
    context.lineJoin = 'round';
    for (const building of this.buildings)
      if (building.height >= 0.8) this.paintBuilding(context, building);
  }

  private paintBuilding(
    context: CanvasRenderingContext2D,
    { x, y, height, windows }: Building,
  ): void {
    const { ground, fill, mid, accent } = this.colors;
    const visibility = ease(Math.min(1, height / 14));
    const tall = Math.min(1, height / 100);
    const west = { x: x - SIDE / 2, y };
    const east = { x: x + SIDE / 2, y };
    const south = { x, y: y + ROW };
    const up = (point: Point): Point => ({ x: point.x, y: point.y - height });
    const north = { x, y: y - ROW - height };
    const face = (color: string, opacity: number, ...points: Point[]) => {
      context.beginPath();
      addPolygon(context, points);
      context.globalAlpha = opacity * visibility;
      context.fillStyle = color;
      context.fill();
    };

    // Contorno inteiro na cor do fundo, para esconder o que está atrás; depois as paredes e o telhado.
    face(ground, 1, north, up(east), east, south, west, up(west));
    face(fill, 0.38 + tall * 0.12, west, south, up(south), up(west));
    face(mid, 0.5 + tall * 0.14, south, east, up(east), up(south));
    face(accent, 0.42 + tall * 0.34, north, up(east), up(west));
    face(accent, 0.52 + tall * 0.34, up(west), up(east), up(south));
    context.beginPath();
    addPolygon(context, [north, up(east), up(south), up(west)]);
    context.globalAlpha = 0.5 * visibility;
    context.strokeStyle = accent;
    context.stroke();

    const floors = Math.min(FLOORS, Math.ceil((height - 8 - FLOOR) / FLOOR));
    for (let floor = 0; floor < floors; floor++) {
      const seed = windows[floor];
      if (Math.sin(this.time / 1.7 + seed * 40) < 0.1) continue; // apagada
      const center = {
        x: x + (seed > 0.5 ? SIDE : -SIDE) / 4,
        y: y + ROW / 2 - FLOOR * (floor + 1),
      };
      face(
        accent,
        0.95,
        { x: center.x, y: center.y - WINDOW_RADIUS },
        { x: center.x + WINDOW_RADIUS * 0.87, y: center.y + WINDOW_RADIUS / 2 },
        { x: center.x - WINDOW_RADIUS * 0.87, y: center.y + WINDOW_RADIUS / 2 },
      );
    }
  }
}

function drawShare(): number {
  const lot = Math.random();
  if (lot < EMPTY_LOTS) return 0;
  return lot > 1 - TOWERS ? 1.35 : 0.3 + Math.random() * 0.65;
}

function quakeHeight(
  { center, time }: { center: Point; time: number },
  { x, y }: Building,
): number {
  const offset = (Math.hypot(x - center.x, y - center.y) - time * QUAKE.speed) / QUAKE.width;
  return QUAKE.height * Math.exp(-offset * offset) * (1 - time / QUAKE.duration);
}
