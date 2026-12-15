import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { profile } from '../../data/portfolio-content';
import { SECTION_BACKDROPS, SectionBackdropVariant } from '../../models/section-backdrop.model';

/**
 * Fundo de triângulos ativo nas seções. O padrão vem de `profile.sectionBackdrop` e pode ser
 * sobrescrito pela URL, pelo nome ou pela letra (`?backdrop=sparks` ou `?backdrop=D`).
 */
@Injectable({ providedIn: 'root' })
export class SectionBackdropService {
  private readonly document = inject(DOCUMENT);

  readonly variant = signal<SectionBackdropVariant>(this.initialVariant());

  private initialVariant(): SectionBackdropVariant {
    const param = new URLSearchParams(this.document.location?.search ?? '').get('backdrop');
    const match = SECTION_BACKDROPS.find(({ id, letter }) => id === param || letter === param?.toUpperCase());
    return match?.id ?? profile.sectionBackdrop;
  }
}
