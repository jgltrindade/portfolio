export interface Point {
  x: number;
  y: number;
}

export interface MeshFrame {
  /** Mouse em relação à malha; `null` quando ele saiu da seção. */
  pointer: Point | null;
  width: number;
  height: number;
  /** Parte da malha visível na janela, na vertical. */
  view: { top: number; height: number };
  /** Tempo desde o quadro anterior, em segundos. */
  elapsed: number;
  reducedMotion: boolean;
}

/** Efeito desenhado em uma camada do tamanho exato da malha. */
export interface MeshEffect {
  /** Chamado quando o mouse entra na seção. */
  enter(): void;
  /** Relê as cores do tema; chamado também quando o tema muda no meio de uma animação. */
  readTheme?(): void;
  /** Chamado quando o mouse é pressionado na seção. */
  press?(point: Point): void;
  /** Desenha um quadro. Retorna `true` enquanto ainda houver movimento a concluir. */
  draw(frame: MeshFrame): boolean;
}

/** Lado do trecho da malha redesenhado em torno do mouse e sua posição na camada. */
export function placePatch(layer: HTMLElement, size: number, center: Point, frame: MeshFrame): Point {
  const origin = { x: Math.round(center.x - size / 2), y: Math.round(center.y - size / 2) };
  const { style } = layer;
  style.setProperty('--patch-x', `${origin.x}px`);
  style.setProperty('--patch-y', `${origin.y}px`);
  style.setProperty('--mesh-w', `${frame.width}px`);
  style.setProperty('--mesh-h', `${frame.height}px`);
  return origin;
}
