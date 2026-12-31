import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { HeroPhotoService } from './core/services/hero-photo.service';
import { LanguageService } from './core/services/language.service';
import { MeshHoverService } from './core/services/mesh-hover.service';
import { SectionBackdropService } from './core/services/section-backdrop.service';
import { isChristmasBackdrop } from './models/section-backdrop.model';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render a single h1 with the name, followed by the headline', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const headings = compiled.querySelectorAll('h1');
    expect(headings.length).toBe(1);
    expect(headings[0].textContent).toContain('João Gabriel Lopes Trindade');
    expect(compiled.querySelector('.hero__headline')?.textContent).toContain(
      'Construindo soluções com código e propósito.',
    );
  });

  it('should show the wordmark in the header while the hero photo is visible', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const brand = (fixture.nativeElement as HTMLElement).querySelector('a[appHeaderBrand]');
    expect(brand?.classList.contains('is-avatar')).toBe(false);

    TestBed.inject(HeroPhotoService).setVisible(false);
    await fixture.whenStable();
    expect(brand?.classList.contains('is-avatar')).toBe(true);
  });

  it('should keep the full-width header at the top and float it after scrolling', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const header = (fixture.nativeElement as HTMLElement).querySelector('app-header')!;
    expect(header.classList.contains('is-floating')).toBe(false);

    const setScroll = async (y: number) => {
      Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
      window.dispatchEvent(new Event('scroll'));
      await fixture.whenStable();
    };

    await setScroll(200);
    expect(header.classList.contains('is-floating')).toBe(true);

    await setScroll(0);
    expect(header.classList.contains('is-floating')).toBe(false);
  });

  it('should switch content and document lang to English', async () => {
    const fixture = TestBed.createComponent(App);
    TestBed.inject(LanguageService).set('en');
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.hero__headline')?.textContent).toContain(
      'Building solutions with code and purpose.',
    );
    expect(document.documentElement.lang).toBe('en');
    expect(compiled.textContent).toContain('MVP completed');
  });

  it('should frame the portrait with decorative triangles', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const frame = (fixture.nativeElement as HTMLElement).querySelector('.hero__photo app-hero-frame')!;
    expect(frame.getAttribute('aria-hidden')).toBe('true');
    expect(frame.querySelectorAll('path').length).toBe(104);
  });

  it('should frame the mobile avatar with fewer triangles', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const frame = (fixture.nativeElement as HTMLElement).querySelector('.hero__avatar app-hero-frame')!;
    expect(frame.getAttribute('aria-hidden')).toBe('true');
    expect(frame.querySelectorAll('path').length).toBe(42);
  });

  it('should let the visitor choose the styles and keep them in the URL', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const choose = async (id: string, value: string) => {
      const select = root.querySelector<HTMLSelectElement>(`app-style-panel #${id}`)!;
      select.value = value;
      select.dispatchEvent(new Event('change'));
      await fixture.whenStable();
    };

    await choose('style-mesh', 'fabric');
    await choose('style-backdrop-about', 'sparks');
    await choose('style-backdrop-education', 'whale');
    await choose('style-hero', 'typographic');

    expect(TestBed.inject(MeshHoverService).variant()).toBe('fabric');
    const [about, projects, education] = TestBed.inject(SectionBackdropService).variants();
    expect([about, education]).toEqual(['sparks', 'whale']);
    expect(['sparks', 'whale', 'black-hole', 'jellyfish', 'none']).not.toContain(projects);
    expect(root.querySelector('.hero__photo')).toBeNull();
    const params = new URLSearchParams(location.search);
    expect(['mesh', 'backdrop-about', 'backdrop-projects', 'backdrop-education', 'hero'].map((name) => params.get(name))).toEqual([
      'fabric',
      'sparks',
      null,
      'whale',
      'typographic',
    ]);
    history.replaceState(null, '', location.pathname);
  });

  it('should change the projects section from the style panel and keep the choice in the URL', async () => {
    history.replaceState(null, '', '?dev=true&projetos=constructor'); // valor desconhecido: carrossel
    try {
      const fixture = TestBed.createComponent(App);
      await fixture.whenStable();
      const root = fixture.nativeElement as HTMLElement;
      const select = root.querySelector<HTMLSelectElement>('#style-projects-layout')!;
      expect([...select.options].map((option) => option.textContent!.trim())).toEqual([
        'Carrossel',
        'Persianas',
        'Baralho',
        'Sintonia',
        'Código',
        'Marca',
        'Grade viva',
        'API',
        'Detalhe',
        'Uma legenda',
      ]);
      expect(select.value).toBe('carrossel');

      const versions = {
        persianas: 'app-project-blinds .blade',
        baralho: 'app-project-deck .card',
        sintonia: 'app-project-tuner .dial',
        codigo: 'app-project-code .panel',
        marca: 'app-project-brand .band',
        grade: 'app-project-grid .card',
        api: 'app-project-api .response',
        detalhe: 'app-project-close-up .strip',
        legenda: 'app-project-caption .tile',
        carrossel: 'app-project-carousel .carousel',
      };
      for (const [layout, selector] of Object.entries(versions)) {
        select.value = layout;
        select.dispatchEvent(new Event('change'));
        await vi.waitUntil(() => {
          fixture.detectChanges();
          return root.querySelector(`#projects ${selector}`);
        });
        const shown = Object.values(versions).filter((version) => root.querySelector(version.split(' ')[0]));
        expect(shown).toEqual([selector]);
        expect(new URLSearchParams(location.search).get('projetos')).toBe(layout);
        expect(root.querySelector('app-style-panel')!.classList.contains('is-raised')).toBe(layout === 'persianas');
      }
    } finally {
      history.replaceState(null, '', location.pathname);
    }
  });

  it('should draw the styles once per page load', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const mesh = TestBed.inject(MeshHoverService);
    const backdrop = TestBed.inject(SectionBackdropService);
    expect([mesh.choice(), ...backdrop.choices()]).toEqual(['random', 'random', 'random', 'random']);

    const drawn = [mesh.variant(), backdrop.variants()];
    TestBed.inject(LanguageService).set('en');
    await fixture.whenStable();
    expect([mesh.variant(), backdrop.variants()]).toEqual(drawn);
  });

  it('should always show Christmas in one section in December, and never in other months', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date(2026, 11, 24));
      expect(TestBed.inject(SectionBackdropService).variants().filter(isChristmasBackdrop).length).toBe(1);
      TestBed.resetTestingModule();
      vi.setSystemTime(new Date(2026, 10, 24));
      expect(TestBed.inject(SectionBackdropService).variants().some(isChristmasBackdrop)).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('should decorate only the sections without the mesh background', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const backdrops = (fixture.nativeElement as HTMLElement).querySelectorAll('app-section-backdrop');
    expect([...backdrops].map((element) => element.parentElement?.id)).toEqual(['about', 'projects', 'education']);
    expect([...backdrops].every((element) => element.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('should show the current job first, with its description and technology tags', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const entry = (fixture.nativeElement as HTMLElement).querySelector('#experience .entry')!;
    expect(entry.textContent).toContain('Primebras');
    expect(entry.querySelector('.entry__period')?.textContent).toContain('Atual');
    expect(entry.querySelector('.entry__desc')?.textContent).toContain('Tuya');
    expect(entry.querySelectorAll('.entry__tags li').length).toBe(7);
  });

  it('should render six project cards with NAD last and no empty links', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('app-project-card');
    expect(cards.length).toBe(6);
    expect(cards[1].textContent).toContain('Altum Morada');
    expect(cards[2].textContent).toContain('VagaAqui');
    expect(cards[2].querySelector('a[href="https://jgltrindade.github.io/VagaAqui/"]')).toBeTruthy();
    expect(cards[3].textContent).toContain('FornoHub');
    expect(cards[4].textContent).toContain('IrrigaTON');
    expect(cards[5].textContent).toContain('NAD');
    compiled.querySelectorAll('a').forEach((link) => {
      expect(link.getAttribute('href')).toBeTruthy();
      if (link.getAttribute('target') === '_blank') {
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      }
    });
  });

  it('should show a decorative icon for every technology in the skills section', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const tags = [...(fixture.nativeElement as HTMLElement).querySelectorAll('#skills app-skill-tag')];
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) {
      const icon = tag.querySelector('app-tech-icon');
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
      expect(icon?.querySelector('svg path'), tag.textContent?.trim()).toBeTruthy();
    }
  });

  it('should show projects in a carousel with only the active card interactive', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const positions = () =>
      [...root.querySelectorAll('.carousel__slide')].map((s) => s.getAttribute('data-position'));

    expect(positions()).toEqual(['active', 'next', 'hidden', 'hidden', 'hidden', 'prev']);
    const cards = root.querySelectorAll('app-project-card');
    expect(cards[0].hasAttribute('inert')).toBe(false);
    expect(cards[1].hasAttribute('inert')).toBe(true);

    root.querySelector<HTMLButtonElement>('.carousel__arrow--next')!.click();
    await fixture.whenStable();
    expect(positions()).toEqual(['prev', 'active', 'next', 'hidden', 'hidden', 'hidden']);
    expect(root.querySelectorAll('.carousel__dot')[1].getAttribute('aria-current')).toBe('true');

    // Circular: voltar duas vezes a partir do segundo leva ao último.
    root.querySelector<HTMLButtonElement>('.carousel__arrow--prev')!.click();
    root.querySelector<HTMLButtonElement>('.carousel__arrow--prev')!.click();
    await fixture.whenStable();
    expect(positions()).toEqual(['next', 'hidden', 'hidden', 'hidden', 'prev', 'active']);
  });

  it('should let the links of the active project card open', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const dots = root.querySelectorAll<HTMLButtonElement>('.carousel__dot');
    const cards = root.querySelectorAll('app-project-card');

    // Anota se o site cancelou o clique e só então o cancela, para o teste não navegar.
    let blocked: boolean | undefined;
    const onClick = (event: Event) => {
      blocked = event.defaultPrevented;
      event.preventDefault();
    };
    document.body.append(root);
    document.addEventListener('click', onClick);
    try {
      for (let i = 0; i < cards.length; i++) {
        dots[i].click();
        await fixture.whenStable();
        for (const link of cards[i].querySelectorAll<HTMLAnchorElement>('.card__links a')) {
          blocked = undefined;
          link.click();
          expect(blocked, link.href).toBe(false);
        }
      }
    } finally {
      document.removeEventListener('click', onClick);
    }
  });

  it('should show a gallery with the cover first and 3 screenshots on every project card', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const galleries = [...root.querySelectorAll('app-project-gallery')];
    expect(galleries.length).toBe(6);
    galleries.forEach((g) => {
      const images = [...g.querySelectorAll('img')];
      expect(images.length).toBe(4);
      expect(images[0].getAttribute('src')).toMatch(/-capa\.webp$/);
      images.forEach((img) => expect(img.getAttribute('alt')).toBeTruthy());
    });

    const first = galleries[0];
    const caption = () => first.querySelector('.gallery__caption strong')!.textContent!.trim();
    expect(caption()).toBe('Capa');
    first.querySelector<HTMLButtonElement>('.gallery__nav--next')!.click();
    await fixture.whenStable();
    expect(caption()).toBe('Painel da clínica');
    expect(first.querySelectorAll('.gallery__dots button')[1].getAttribute('aria-current')).toBe('true');

    // Trocar de projeto devolve a galeria do card anterior à primeira imagem.
    root.querySelector<HTMLButtonElement>('.carousel__arrow--next')!.click();
    await fixture.whenStable();
    expect(caption()).toBe('Capa');
  });

  it('should toggle project card details with an accessible button', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const card = (fixture.nativeElement as HTMLElement).querySelector('app-project-card .card')!;
    const button = card.querySelector<HTMLButtonElement>('.card__toggle')!;
    const details = card.querySelector('.card__details')!;

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe(details.id);
    expect(card.classList.contains('is-expanded')).toBe(false);

    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(card.classList.contains('is-expanded')).toBe(true);
    expect(button.textContent).toContain('Ocultar detalhes');
  });

  describe('with ?projetos=persianas', () => {
    beforeEach(() => history.replaceState(null, '', '?projetos=persianas'));
    afterEach(() => history.replaceState(null, '', location.pathname));

    const render = async () => {
      const fixture = TestBed.createComponent(App);
      await fixture.whenStable();
      await vi.waitUntil(() => {
        fixture.detectChanges();
        return fixture.nativeElement.querySelector('app-project-blinds .blade');
      });
      await fixture.whenStable();
      const root = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#projects')!;
      const blades = [...root.querySelectorAll<HTMLButtonElement>('.blade')];
      const title = () => root.querySelector('app-blind-card.is-active h3')!.textContent!.trim();
      return { fixture, root, blades, title };
    };

    it('should replace the carousel with one open project and a blade per project', async () => {
      const { root, blades, title } = await render();
      expect(root.querySelector('app-project-carousel')).toBeNull();
      expect(blades.map((b) => b.textContent!.trim())).toEqual([
        'PsicoSaaS',
        'Altum Morada',
        'VagaAqui',
        'FornoHub',
        'IrrigaTON',
        'NAD',
      ]);
      expect(title()).toBe('PsicoSaaS');
      expect(blades[0].getAttribute('aria-current')).toBe('true');
    });

    it('should open a project from its blade and with the arrow keys', async () => {
      const { fixture, root, blades, title } = await render();
      blades[3].click();
      await fixture.whenStable();
      expect(title()).toBe('FornoHub');
      expect(root.querySelector('.blinds > [aria-live]')!.textContent).toContain('4 de 6: FornoHub');

      const press = async (key: string) => {
        root.querySelector('.blinds')!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
        await fixture.whenStable();
      };
      await press('ArrowRight');
      await press('ArrowRight');
      await press('ArrowRight'); // já é o último
      expect(title()).toBe('NAD');
      await press('ArrowLeft');
      expect(title()).toBe('IrrigaTON');
    });

    it('should change the image of the open project every 5 seconds', async () => {
      // jsdom não tem IntersectionObserver: aqui, tudo está sempre na tela.
      class VisibleObserver {
        constructor(private readonly callback: (entries: { isIntersecting: boolean }[]) => void) {}
        observe = () => this.callback([{ isIntersecting: true }]);
        unobserve = () => undefined;
        disconnect = () => undefined;
      }
      vi.stubGlobal('IntersectionObserver', VisibleObserver);
      try {
        const { fixture, root, blades } = await render();
        const gallery = () => root.querySelector('app-blind-card.is-active app-project-gallery')!;
        const caption = () => gallery().querySelector('.gallery__caption strong')!.textContent!.trim();
        vi.useFakeTimers();
        const wait = (ms: number) => {
          vi.advanceTimersByTime(ms);
          fixture.detectChanges();
        };

        // Uma troca manual recomeça a contagem.
        gallery().querySelector<HTMLButtonElement>('.gallery__nav--next')!.click();
        fixture.detectChanges();
        expect(caption()).toBe('Painel da clínica');
        wait(4900);
        expect(caption()).toBe('Painel da clínica');
        wait(200);
        const third = caption();
        expect(third).not.toBe('Painel da clínica');

        // Com o mouse em cima, espera.
        const pointer = (type: string) => {
          gallery().dispatchEvent(Object.assign(new Event(type), { pointerType: 'mouse' }));
          fixture.detectChanges();
        };
        pointer('pointerenter');
        wait(12000);
        expect(caption()).toBe(third);
        pointer('pointerleave');
        wait(5100);
        expect(caption()).not.toBe(third);

        // O projeto aberto depois começa pela primeira imagem e também troca.
        blades[2].click();
        fixture.detectChanges();
        expect(caption()).toBe('Capa');
        wait(5100);
        expect(caption()).not.toBe('Capa');
      } finally {
        vi.useRealTimers();
        vi.unstubAllGlobals();
      }
    });

    it('should show the links before the summary and what was done in tabs', async () => {
      const { fixture, root } = await render();
      const card = root.querySelector('app-blind-card.is-active')!;
      const links = card.querySelector('.card__links')!;
      const tabs = card.querySelectorAll<HTMLButtonElement>('.card__tabs button');
      expect(links.compareDocumentPosition(tabs[0])).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
      card.querySelectorAll('a').forEach((link) => {
        expect(link.getAttribute('href')).toBeTruthy();
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      });

      tabs[1].click();
      await fixture.whenStable();
      expect(tabs[1].getAttribute('aria-pressed')).toBe('true');
      expect(card.querySelector('.card')!.getAttribute('data-tab')).toBe('highlights');
      expect(card.querySelectorAll('.card__highlights li').length).toBeGreaterThan(0);
    });
  });

  describe.each([
    { layout: 'baralho', selector: 'app-project-deck' },
    { layout: 'sintonia', selector: 'app-project-tuner' },
  ])('with ?projetos=$layout', ({ layout, selector }) => {
    beforeEach(() => history.replaceState(null, '', `?projetos=${layout}`));
    afterEach(() => history.replaceState(null, '', location.pathname));

    const render = async () => {
      const fixture = TestBed.createComponent(App);
      await fixture.whenStable();
      await vi.waitUntil(() => {
        fixture.detectChanges();
        return fixture.nativeElement.querySelector(`${selector} app-project-nav`);
      });
      await fixture.whenStable();
      const root = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#projects')!;
      const sheets = [...root.querySelectorAll<HTMLElement>('app-project-sheet')];
      const title = () => root.querySelector('app-project-sheet.is-active h3')!.textContent!.trim();
      const click = async (element: Element | null) => {
        (element as HTMLElement).click();
        await fixture.whenStable();
      };
      const mark = (index: number) => root.querySelectorAll('app-project-nav .marks button')[index];
      return { fixture, root, sheets, title, click, mark };
    };

    it('should replace the carousel with a sheet per project, one at a time', async () => {
      const { root, sheets, title, mark } = await render();
      expect(root.querySelector('app-project-carousel')).toBeNull();
      expect(sheets.map((sheet) => sheet.querySelector('h3')!.textContent!.trim())).toEqual([
        'PsicoSaaS',
        'Altum Morada',
        'VagaAqui',
        'FornoHub',
        'IrrigaTON',
        'NAD',
      ]);
      expect(title()).toBe('PsicoSaaS');
      expect(sheets.filter((sheet) => !sheet.hasAttribute('inert')).length).toBe(1);
      expect(mark(0).getAttribute('aria-current')).toBe('true');
    });

    it('should go around the projects with the arrows, the marks and the keyboard', async () => {
      const { fixture, root, title, click, mark } = await render();
      await click(root.querySelector('app-project-nav .arrow'));
      expect(title()).toBe('NAD');
      await click(root.querySelector('app-project-nav .arrow:last-child'));
      expect(title()).toBe('PsicoSaaS');
      await click(mark(3));
      expect(title()).toBe('FornoHub');
      expect(mark(3).getAttribute('aria-current')).toBe('true');
      expect(root.querySelector(`${selector} [aria-live="polite"].visually-hidden`)!.textContent).toContain(
        '4 de 6: FornoHub',
      );

      root.querySelector(selector)!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
      await fixture.whenStable();
      expect(title()).toBe('IrrigaTON');
    });

    it('should show the links before the summary and what was done in tabs', async () => {
      const { root, sheets, click, mark } = await render();
      const links = sheets[0].querySelector('.links')!;
      const tabs = sheets[0].querySelectorAll('.tabs button');
      expect(links.compareDocumentPosition(tabs[0])).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
      root.querySelectorAll('app-project-sheet a').forEach((link) => {
        expect(link.getAttribute('href')).toBeTruthy();
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      });

      await click(tabs[1]);
      expect(sheets[0].getAttribute('data-tab')).toBe('highlights');
      expect(sheets[0].querySelectorAll('.highlights li').length).toBeGreaterThan(0);
      // Ao voltar ao projeto, a ficha recomeça pelo resumo.
      await click(mark(1));
      await click(mark(0));
      expect(sheets[0].getAttribute('data-tab')).toBe('summary');
    });

    it('should move the focus to the new project when its sheet had it', async () => {
      const { fixture, root, sheets } = await render();
      document.body.append(fixture.nativeElement);
      const link = sheets[0].querySelector('a')!;
      link.focus();
      link.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await fixture.whenStable();
      expect(document.activeElement).toBe(root.querySelector('#project-altum-morada'));
    });
  });

  describe('deck of projects', () => {
    beforeEach(() => history.replaceState(null, '', '?projetos=baralho'));
    afterEach(() => history.replaceState(null, '', location.pathname));

    it('should turn the top card over to show the other screens', async () => {
      const fixture = TestBed.createComponent(App);
      await vi.waitUntil(() => {
        fixture.detectChanges();
        return fixture.nativeElement.querySelector('app-project-deck .is-top');
      });
      const root = (fixture.nativeElement as HTMLElement).querySelector('app-project-deck')!;
      const top = () => root.querySelector('.card.is-top')!;
      const button = root.querySelector<HTMLButtonElement>('.deck__controls > .btn')!;
      expect(button.textContent!.trim()).toBe('Ver as telas');
      expect(root.querySelectorAll('.card:not([inert])').length).toBe(1);

      button.click();
      await fixture.whenStable();
      expect(button.textContent!.trim()).toBe('Ver a capa');
      expect(top().classList.contains('is-flipped')).toBe(true);
      expect(top().querySelector('.card__front')!.getAttribute('aria-hidden')).toBe('true');
      expect(top().querySelectorAll('.card__back:not([aria-hidden]) img').length).toBe(3);

      // O próximo projeto começa pela capa.
      root.querySelector<HTMLButtonElement>('app-project-nav .arrow:last-child')!.click();
      await fixture.whenStable();
      expect(root.querySelector('.is-flipped')).toBeNull();
      expect(top().querySelector('.card__front')!.getAttribute('aria-hidden')).toBeNull();
    });
  });
});
