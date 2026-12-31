import { shortestStep, wrap } from '../shared/circular';
import { Spring } from '../shared/spring';
import { tuningAt } from './tuning';

describe('tuner', () => {
  it('should have no noise on a station and the most of it halfway to the next', () => {
    expect(tuningAt(2)).toEqual({ from: 2, to: 3, mix: 0, noise: 0 });
    expect(tuningAt(1.999).noise).toBe(0);
    expect(tuningAt(2.5)).toEqual({ from: 2, to: 3, mix: 0.5, noise: 1 });
    expect(tuningAt(2.1).noise).toBeGreaterThan(0);
    expect(tuningAt(2.1).noise).toBeLessThan(tuningAt(2.3).noise);
    expect(tuningAt(-0.25)).toMatchObject({ from: -1, to: 0, mix: 0.75 });
  });

  it('should take the shortest way around the list', () => {
    expect(wrap(-1, 7)).toBe(6);
    expect(shortestStep(0, 6, 7)).toBe(-1);
    expect(shortestStep(6, 0, 7)).toBe(1);
    expect(shortestStep(1, 4, 7)).toBe(3);
  });

  it('should follow the hand while held and settle exactly on the target when released', () => {
    let frame: FrameRequestCallback | null = null;
    let time = 0;
    const window = {
      requestAnimationFrame: (callback: FrameRequestCallback) => ((frame = callback), 1),
      cancelAnimationFrame: () => (frame = null),
    } as unknown as Window;
    const run = (frames: number) => {
      for (let i = 0; i < frames && frame; i++) {
        const callback = frame;
        frame = null;
        callback((time += 16));
      }
    };
    const positions: number[] = [];
    const spring = new Spring(window, (position) => positions.push(position), () => true);

    spring.hold(0.4);
    run(3);
    expect(positions).toEqual([0.4, 0.4, 0.4]); // parado, o chiado continua
    spring.release(1);
    run(400);
    expect(spring.position).toBe(1);
    expect(frame).toBeNull();
  });

  it('should go straight to the target without animation', () => {
    const positions: number[] = [];
    const spring = new Spring({} as Window, (position) => positions.push(position), () => false);
    spring.release(3);
    expect(positions).toEqual([3]);
  });
});
