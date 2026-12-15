import { Point } from './mesh-effect';

/** Altura da janela em que o ponto da rolagem percorre a malha. */
const SCROLL_HEIGHT = 0.45;
/** Rolagem, em px, para o ponto ir de um lado ao outro da tela e voltar. */
const SCROLL_PERIOD = 900;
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

/** Ponto da janela que acompanha a rolagem, indo e voltando na horizontal. */
export function scrollPoint(scrollY: number, width: number, height: number): Point {
  const swing = Math.sin((scrollY / SCROLL_PERIOD) * Math.PI * 2);
  return { x: width * (0.5 + swing * 0.38), y: height * SCROLL_HEIGHT };
}

/**
 * Faz as vezes do mouse em telas de toque. O ponto vem do dedo e, com `ambient`, também da
 * rolagem e de uma passada única quando a malha aparece (o dedo costuma cobrir o efeito).
 * Só escuta os eventos: não impede a rolagem nem os toques em links.
 */
export function followTouch(
  view: Window,
  host: HTMLElement,
  target: TouchPointerTarget,
  signal: AbortSignal,
  ambient: boolean,
): void {
  const options = { signal, passive: true };
  let leaveTimer = 0;
  let sweepTimer = 0;
  let sweepFrame = 0;
  let scrolling = false;
  let active = false;
  let tap: Point | null = null;

  const move = (point: Point) => {
    active = true;
    view.clearTimeout(leaveTimer);
    target.move(point);
  };
  const leave = () => {
    view.clearTimeout(leaveTimer);
    scrolling = false;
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
  const isOverHost = ({ y }: Point) => {
    const { top, bottom } = host.getBoundingClientRect();
    return y >= top && y <= bottom;
  };
  signal.addEventListener('abort', () => {
    stopSweep();
    view.clearTimeout(leaveTimer);
  });

  const onTouch = (event: TouchEvent) => {
    const { clientX: x, clientY: y } = event.touches[0];
    stopSweep();
    tap = event.type === 'touchstart' ? { x, y } : null;
    if (!scrolling) move({ x, y }); // durante a rolagem, vale o ponto dela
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

  if (!ambient) return;

  view.addEventListener(
    'scroll',
    () => {
      stopSweep();
      const point = scrollPoint(view.scrollY, view.innerWidth, view.innerHeight);
      if (!isOverHost(point)) {
        if (scrolling) leave();
        return;
      }
      scrolling = true;
      move(point);
      leaveSoon();
    },
    options,
  );

  sweepTimer = view.setTimeout(() => {
    const y = view.innerHeight * SWEEP_HEIGHT;
    if (!isOverHost({ x: 0, y })) return;
    const start = view.performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / SWEEP_DURATION));
      move({ x: view.innerWidth * (progress * 1.1 - 0.05), y: y + Math.sin(progress * Math.PI * 2) * 30 });
      if (progress < 1) sweepFrame = view.requestAnimationFrame(step);
      else leave();
    };
    sweepFrame = view.requestAnimationFrame(step);
  }, SWEEP_DELAY);
}
