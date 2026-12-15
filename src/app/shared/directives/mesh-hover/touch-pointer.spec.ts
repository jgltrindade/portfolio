import { TouchPointerTarget, followTouch } from './touch-pointer';

describe('touch pointer', () => {
  let host: HTMLElement;
  let calls: string[];
  let listeners: AbortController;
  const target: TouchPointerTarget = {
    move: ({ x, y }) => calls.push(`move ${Math.round(x)},${Math.round(y)}`),
    press: ({ x, y }) => calls.push(`press ${x},${y}`),
    leave: () => calls.push('leave'),
  };
  const touch = (type: string, x = 0, y = 0) =>
    host.dispatchEvent(Object.assign(new Event(type), { touches: [{ clientX: x, clientY: y }] }));

  beforeEach(() => {
    vi.useFakeTimers();
    host = document.createElement('section');
    calls = [];
    listeners = new AbortController();
  });

  afterEach(() => {
    listeners.abort();
    vi.useRealTimers();
  });

  it('should follow the finger, press on tap and leave shortly after', () => {
    followTouch(window, host, target, listeners.signal, false);
    touch('touchstart', 10, 20);
    touch('touchend');
    expect(calls).toEqual(['move 10,20', 'press 10,20']);
    vi.advanceTimersByTime(1000);
    expect(calls.at(-1)).toBe('leave');
  });

  it('should not press after dragging', () => {
    followTouch(window, host, target, listeners.signal, false);
    touch('touchstart', 10, 20);
    touch('touchmove', 40, 20);
    touch('touchend');
    expect(calls).toEqual(['move 10,20', 'move 40,20']);
  });

  it('should not react to scrolling', () => {
    followTouch(window, host, target, listeners.signal, true);
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue({ top: -100, bottom: 5000 } as DOMRect);
    window.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(5000);
    expect(calls).toEqual([]);
  });
});
