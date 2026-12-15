import { Point } from './mesh-effect';

/** Passada de entrada: altura na janela, espera e duração em ms. */
const SWEEP_HEIGHT = 0.17;
const SWEEP_DELAY = 900;
const SWEEP_DURATION = 2200;
/** Tempo, em ms, que o efeito ainda fica depois do último movimento. */
const LINGER = 300;

export interface TouchPointerTarget {
  /** Ponto na janela. */
  move(point: Point): void;
  press(point: Point): void;
  leave(): void;
}

/**
 * Faz as vezes do mouse em telas de toque. O ponto vem do dedo e, com `intro`, também de uma
 * passada única no topo ao abrir o site.
 * Só escuta os eventos: não impede a rolagem nem os toques em links.
 */
export function followTouch(
  view: Window,
  host: HTMLElement,
  target: TouchPointerTarget,
  signal: AbortSignal,
  intro: boolean,
): void {
  const options = { signal, passive: true };
  let leaveTimer = 0;
  let sweepTimer = 0;
  let sweepFrame = 0;
  let sweeping = false;
  let active = false;
  let tap: Point | null = null;

  const move = (point: Point) => {
    active = true;
    view.clearTimeout(leaveTimer);
    target.move(point);
  };
  const leave = () => {
    view.clearTimeout(leaveTimer);
    if (active) target.leave();
    active = false;
  };
  const leaveSoon = () => {
    view.clearTimeout(leaveTimer);
    leaveTimer = view.setTimeout(leave, LINGER);
  };
  const stopSweep = () => {
    view.clearTimeout(sweepTimer);
    view.cancelAnimationFrame(sweepFrame);
  };
  signal.addEventListener('abort', () => {
    stopSweep();
    view.clearTimeout(leaveTimer);
  });

  const onTouch = (event: TouchEvent) => {
    const { clientX: x, clientY: y } = event.touches[0];
    stopSweep();
    sweeping = false;
    tap = event.type === 'touchstart' ? { x, y } : null;
    move({ x, y });
  };
  host.addEventListener('touchstart', onTouch, options);
  host.addEventListener('touchmove', onTouch, options);
  host.addEventListener(
    'touchend',
    () => {
      if (tap) target.press(tap);
      tap = null;
      leaveSoon();
    },
    options,
  );
  host.addEventListener('touchcancel', leaveSoon, options);

  if (!intro) return;

  // Rolar a página encerra a passada.
  const onScroll = () => {
    stopSweep();
    if (sweeping) leave();
    sweeping = false;
  };
  view.addEventListener('scroll', onScroll, options);

  sweepTimer = view.setTimeout(() => {
    const y = view.innerHeight * SWEEP_HEIGHT;
    const { top, bottom } = host.getBoundingClientRect();
    if (y < top || y > bottom) return;
    sweeping = true;
    const start = view.performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / SWEEP_DURATION));
      move({ x: view.innerWidth * (progress * 1.1 - 0.05), y: y + Math.sin(progress * Math.PI * 2) * 30 });
      if (progress < 1) sweepFrame = view.requestAnimationFrame(step);
      else {
        sweeping = false;
        leave();
      }
    };
    sweepFrame = view.requestAnimationFrame(step);
  }, SWEEP_DELAY);
}
