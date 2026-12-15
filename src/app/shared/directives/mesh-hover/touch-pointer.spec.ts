import { TouchPointerTarget, followTouch, scrollPoint } from './touch-pointer';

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

  it('should keep the scroll point inside the screen', () => {
    for (let y = 0; y < 4000; y += 50) {
      const { x } = scrollPoint(y, 375, 800);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(375);
    }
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

  it('should react to scrolling only while the section is under the point', () => {
    followTouch(window, host, target, listeners.signal, true);
    const rect = vi.spyOn(host, 'getBoundingClientRect');
    rect.mockReturnValue({ top: 5000, bottom: 6000 } as DOMRect);
    window.dispatchEvent(new Event('scroll'));
    expect(calls).toEqual([]);

    rect.mockReturnValue({ top: -100, bottom: 5000 } as DOMRect);
    window.dispatchEvent(new Event('scroll'));
    expect(calls.length).toBe(1);

    rect.mockReturnValue({ top: -6000, bottom: -5000 } as DOMRect);
    window.dispatchEvent(new Event('scroll'));
    expect(calls.at(-1)).toBe('leave');
  });
});
