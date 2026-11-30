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
    const brand = (fixture.nativeElement as HTMLElement).querySelector('.brand');
    expect(brand?.classList.contains('brand--avatar')).toBe(false);

    TestBed.inject(HeroPhotoService).setVisible(false);
    await fixture.whenStable();
    expect(brand?.classList.contains('brand--avatar')).toBe(true);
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
    expect(compiled.textContent).toContain('Completed and deployed');
  });

  it('should render three project cards with San Remo last and no empty links', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('app-project-card');
    expect(cards.length).toBe(3);
    expect(cards[2].textContent).toContain('San Remo Imóveis');
    compiled.querySelectorAll('a').forEach((link) => {
      expect(link.getAttribute('href')).toBeTruthy();
      if (link.getAttribute('target') === '_blank') {
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      }
    });
  });
});
