import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { profile } from '../../data/portfolio-content';
import { RANDOM } from '../../models/random-choice.model';
import { SECTION_BACKDROPS, SectionBackdropChoice, SectionBackdrops } from '../../models/section-backdrop.model';
import { drawBackdrops } from './style-draw';

/**
 * Fundo de triângulos ativo nas seções: sorteado, um para cada seção, ou o mesmo em todas.
 * O padrão vem de `profile.sectionBackdrop` e pode ser sobrescrito pela URL, pelo nome ou
 * pela letra (`?backdrop=sparks` ou `?backdrop=D`).
 */
@Injectable({ providedIn: 'root' })
export class SectionBackdropService {
  private readonly document = inject(DOCUMENT);

  readonly choice = signal<SectionBackdropChoice>(this.initialChoice());

  /** O computed guarda o resultado: só há novo sorteio quando a página recarrega ou a escolha muda. */
  readonly variants = computed<SectionBackdrops>(() => {
    const choice = this.choice();
    return choice === 'random' ? drawBackdrops() : [choice, choice, choice];
  });

  private initialChoice(): SectionBackdropChoice {
    const param = new URLSearchParams(this.document.location?.search ?? '').get('backdrop');
    if (param === RANDOM.id) return param;
    const match = SECTION_BACKDROPS.find(({ id, letter }) => id === param || letter === param?.toUpperCase());
    return match?.id ?? profile.sectionBackdrop;
  }
}
