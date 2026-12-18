import { MeshEffect, MeshFrame, Point } from './mesh-effect';
import { MeshGrid, MeshNode } from './mesh-grid';

/** Opacidade das linhas da malha, igual à de `.mesh-bg::before` (styles.scss). */
const LINE_OPACITY = 0.11;

/**
 * Base dos efeitos que se espalham pela seção (onda, tecido, pulso, cidade e os de
 * tile-effect.ts): um canvas sobre a parte visível da malha, em que só os triângulos afetados são redesenhados.
 */
export abstract class FieldEffect implements MeshEffect {
  protected grid = new MeshGrid(0, 0);
  protected colors = { ground: '', line: '', accent: '', mid: '', fill: '' };
  protected dark = true;
  protected lineOpacity = LINE_OPACITY;
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D | null;

  constructor(private readonly layer: HTMLElement) {
    this.canvas = layer.ownerDocument.createElement('canvas');
    this.context = this.canvas.getContext('2d');
    layer.append(this.canvas);
  }

  /** Atualiza o efeito. Retorna `true` enquanto ainda houver movimento a concluir. */
  protected abstract update(frame: MeshFrame): boolean;
  protected abstract paint(context: CanvasRenderingContext2D): void;
  /** Chamado quando a malha muda de tamanho. */
  protected abstract clear(): void;

  enter(): void {
    this.readTheme();
  }

  readTheme(): void {
    const styles = getComputedStyle(this.layer);
    const value = (name: string) => styles.getPropertyValue(name).trim();
    this.colors = {
      ground: value('--color-bg'),
      line: value('--color-text'),
      accent: value('--color-accent'),
      mid: value('--color-accent-mid'),
      fill: value('--color-accent-fill'),
    };
    this.dark = styles.colorScheme.includes('dark');
    this.lineOpacity = LINE_OPACITY * Number(value('--mesh-opacity') || 1);
  }

  draw(frame: MeshFrame): boolean {
    if (!this.context) return false;
    if (this.grid.width !== frame.width || this.grid.height !== frame.height) {
      this.grid = new MeshGrid(frame.width, frame.height);
      this.clear();
    }
    const moving = this.update(frame);
    this.prepareCanvas(this.context, frame);
    this.paint(this.context);
    return moving;
  }

  /** Redesenha os triângulos com algum cruzamento deslocado ou aceso, por cima da malha original. */
  protected paintDeformed(context: CanvasRenderingContext2D): void {
    const changed = new Set<MeshNode>();
    for (const node of this.grid.nodes) {
      if (Math.abs(node.dx) + Math.abs(node.dy) > 0.05 || node.heat > 0.005) changed.add(node);
    }
    if (!changed.size) return;

    const edges: [MeshNode, MeshNode][] = [];
    context.globalAlpha = 1;
    context.fillStyle = this.colors.ground;
    context.beginPath();
    for (const [a, b, c] of this.grid.triangles) {
      if (!changed.has(a) && !changed.has(b) && !changed.has(c)) continue;
      context.moveTo(a.x + a.dx, a.y + a.dy);
      context.lineTo(b.x + b.dx, b.y + b.dy);
      context.lineTo(c.x + c.dx, c.y + c.dy);
      context.closePath();
      // Cada lado pertence a dois triângulos: só o que aponta para baixo desenha os seus.
      if (a.row === b.row) edges.push([a, b], [b, c], [c, a]);
    }
    context.fill();

    const visible = edges.filter(([from, to]) => changed.has(from) || changed.has(to));
    context.strokeStyle = this.colors.line;
    context.globalAlpha = this.lineOpacity;
    context.beginPath();
    for (const edge of visible) traceEdge(context, edge);
    context.stroke();

    context.strokeStyle = this.colors.accent;
    for (const edge of visible) {
      const heat = (edge[0].heat + edge[1].heat) / 2;
      if (heat < 0.01) continue;
      context.globalAlpha = heat;
      context.beginPath();
      traceEdge(context, edge);
      context.stroke();
    }
  }

  private prepareCanvas(context: CanvasRenderingContext2D, { width, height, view }: MeshFrame): void {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const pixels: Point = { x: Math.round(width * ratio), y: Math.round(view.height * ratio) };
    if (this.canvas.width !== pixels.x) this.canvas.width = pixels.x;
    if (this.canvas.height !== pixels.y) this.canvas.height = pixels.y;
    const { style } = this.layer;
    style.setProperty('--patch-w', `${width}px`);
    style.setProperty('--patch-h', `${view.height}px`);
    style.setProperty('--patch-x', '0px');
    style.setProperty('--patch-y', `${view.top}px`);
    style.setProperty('--mesh-w', `${width}px`);
    style.setProperty('--mesh-h', `${height}px`);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, view.height);
    context.translate(0, -view.top);
    context.lineWidth = 1;
  }
}

function traceEdge(context: CanvasRenderingContext2D, [from, to]: [MeshNode, MeshNode]): void {
  context.moveTo(from.x + from.dx, from.y + from.dy);
  context.lineTo(to.x + to.dx, to.y + to.dy);
}
