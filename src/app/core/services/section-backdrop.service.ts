import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { profile } from '../../data/portfolio-content';
import { RANDOM } from '../../models/random-choice.model';
import {
  BACKDROP_SECTIONS,
  BackdropSlot,
  SECTION_BACKDROPS,
  SectionBackdropChoice,
  SectionBackdropChoices,
  SectionBackdrops,
} from '../../models/section-backdrop.model';
import { drawBackdrops, drawChristmas, shuffledBackdrops } from './style-draw';

/**
 * Fundo de triângulos de cada seção: fixo ou sorteado. O padrão vem de `profile.sectionBackdrop` e
 * pode ser sobrescrito pela URL, pelo nome ou pela letra: `?backdrop=sparks` (ou `?backdrop=D`) vale
 * para todas as seções, e `?backdrop-about=`, `?backdrop-projects=` e `?backdrop-education=` para uma só.
 */
@Injectable({ providedIn: 'root' })
export class SectionBackdropService {
  private readonly document = inject(DOCUMENT);
  /** Sorteada uma vez por carregamento: trocar uma seção não embaralha as outras. */
  private readonly order = shuffledBackdrops();
  /** Em dezembro, o fundo de Natal da visita e a seção que sempre o recebe. */
  private readonly christmas = drawChristmas();

  readonly choices = signal<SectionBackdropChoices>(this.initialChoices());

  readonly variants = computed<SectionBackdrops>(() =>
    drawBackdrops(
      this.choices().map((choice) => (choice === RANDOM.id ? null : choice)),
      this.order,
      this.christmas,
    ),
  );

  choose(slot: BackdropSlot, choice: SectionBackdropChoice): void {
    this.choices.update((current) => {
      const next: [SectionBackdropChoice, SectionBackdropChoice, SectionBackdropChoice] = [...current];
      next[slot] = choice;
      return next;
    });
  }

  private initialChoices(): SectionBackdropChoices {
    const params = new URLSearchParams(this.document.location?.search ?? '');
    const all = parse(params.get('backdrop')) ?? profile.sectionBackdrop;
    const [about, projects, education] = BACKDROP_SECTIONS.map(
      (section) => parse(params.get(`backdrop-${section}`)) ?? all,
    );
    return [about, projects, education];
  }
}

function parse(param: string | null): SectionBackdropChoice | undefined {
  if (param === RANDOM.id) return param;
  return SECTION_BACKDROPS.find(({ id, letter }) => id === param || letter === param?.toUpperCase())?.id;
}
