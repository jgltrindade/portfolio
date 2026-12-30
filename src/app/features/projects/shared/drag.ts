/** Distância, em pixels, a partir da qual o gesto deixa de ser um clique. */
const START_PX = 6;
/** Parado por mais tempo que isso antes de soltar, o gesto não tem mais impulso. */
const STILL_MS = 90;

export interface DragHandlers {
  start?(): void;
  move(dx: number, dy: number): void;
  /** `velocity` em pixels por milissegundo; zero se o gesto parou ou foi cancelado. */
  end(dx: number, velocity: number): void;
}

/**
 * Arraste horizontal, a partir de um `pointerdown`. O elemento deve ter `touch-action: pan-y`: um gesto
 * vertical continua rolando a página. O clique que o navegador dispara depois do arraste é descartado.
 */
export function startDrag(window: Window, down: PointerEvent, handlers: DragHandlers): void {
  if (down.button) return;
  let dragging = false;
  let velocity = 0;
  let lastX = down.clientX;
  let lastTime = down.timeStamp;

  const move = (event: PointerEvent) => {
    if (event.pointerId !== down.pointerId) return;
    const dx = event.clientX - down.clientX;
    const dy = event.clientY - down.clientY;
    if (!dragging) {
      if (Math.hypot(dx, dy) < START_PX) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        stop();
        return;
      }
      dragging = true;
      window.getSelection()?.removeAllRanges();
      handlers.start?.();
    }
    const elapsed = event.timeStamp - lastTime;
    if (elapsed > 0) velocity = velocity * 0.4 + (0.6 * (event.clientX - lastX)) / elapsed;
    lastX = event.clientX;
    lastTime = event.timeStamp;
    handlers.move(dx, dy);
  };
  const stop = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
  };
  const up = (event: PointerEvent) => {
    if (event.pointerId !== down.pointerId) return;
    stop();
    if (!dragging) return;
    const ignoreClick = (click: Event) => {
      click.stopPropagation();
      click.preventDefault();
    };
    window.addEventListener('click', ignoreClick, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener('click', ignoreClick, true), 60);

    const canceled = event.type === 'pointercancel';
    const paused = event.timeStamp - lastTime > STILL_MS;
    handlers.end(canceled ? 0 : lastX - down.clientX, canceled || paused ? 0 : velocity);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}
