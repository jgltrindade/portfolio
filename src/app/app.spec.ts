import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { HeroPhotoService } from './core/services/hero-photo.service';
import { LanguageService } from './core/services/language.service';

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

  it('should render five project cards with FornoHub last and no empty links', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('app-project-card');
    expect(cards.length).toBe(5);
    expect(cards[2].textContent).toContain('Altum Morada');
    expect(cards[3].textContent).toContain('VagaAqui');
    expect(cards[4].textContent).toContain('FornoHub');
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

    expect(positions()).toEqual(['active', 'next', 'hidden', 'hidden', 'prev']);
    const cards = root.querySelectorAll('app-project-card');
    expect(cards[0].hasAttribute('inert')).toBe(false);
    expect(cards[1].hasAttribute('inert')).toBe(true);

    root.querySelector<HTMLButtonElement>('.carousel__arrow--next')!.click();
    await fixture.whenStable();
    expect(positions()).toEqual(['prev', 'active', 'next', 'hidden', 'hidden']);
    expect(root.querySelectorAll('.carousel__dot')[1].getAttribute('aria-current')).toBe('true');

    // Circular: voltar duas vezes a partir do segundo leva ao último.
    root.querySelector<HTMLButtonElement>('.carousel__arrow--prev')!.click();
    root.querySelector<HTMLButtonElement>('.carousel__arrow--prev')!.click();
    await fixture.whenStable();
    expect(positions()).toEqual(['next', 'hidden', 'hidden', 'prev', 'active']);
  });

  it('should show a 3-image gallery with alt text and captions on every project card', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const galleries = [...root.querySelectorAll('app-project-gallery')];
    expect(galleries.length).toBe(5);
    galleries.forEach((g) => {
      const images = [...g.querySelectorAll('img')];
      expect(images.length).toBe(3);
      images.forEach((img) => expect(img.getAttribute('alt')).toBeTruthy());
    });

    const first = galleries[0];
    const caption = () => first.querySelector('.gallery__caption strong')!.textContent!.trim();
    expect(caption()).toBe('Painel da clínica');
    first.querySelector<HTMLButtonElement>('.gallery__nav--next')!.click();
    await fixture.whenStable();
    expect(caption()).toBe('Agenda semanal');
    expect(first.querySelectorAll('.gallery__dots button')[1].getAttribute('aria-current')).toBe('true');

    // Trocar de projeto devolve a galeria do card anterior à primeira imagem.
    root.querySelector<HTMLButtonElement>('.carousel__arrow--next')!.click();
    await fixture.whenStable();
    expect(caption()).toBe('Painel da clínica');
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
});
