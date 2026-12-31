import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Reveal } from './reveal';

@Component({ imports: [Reveal], template: `<p appReveal>Texto</p>` })
class Host {}

type Notify = (entries: { isIntersecting: boolean }[]) => void;

describe('Reveal', () => {
  let notify: Notify;

  beforeEach(() => {
    class FakeObserver {
      constructor(callback: Notify) {
        notify = callback;
      }
      observe(): void {}
      disconnect(): void {}
    }
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    // Abaixo da tela ao carregar.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 5000 } as DOMRect);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return (fixture.nativeElement as HTMLElement).querySelector('p')!;
  };

  it('should stay hidden until it enters the screen', async () => {
    const element = await render();
    expect(element.classList).toContain('reveal');
    notify([{ isIntersecting: false }]);
    expect(element.classList).not.toContain('is-revealed');
    notify([{ isIntersecting: true }]);
    expect(element.classList).toContain('is-revealed');
  });

  it('should appear when the browser reports leaving and entering the screen at once', async () => {
    const element = await render();
    notify([{ isIntersecting: false }, { isIntersecting: true }]);
    expect(element.classList).toContain('is-revealed');
  });
});
