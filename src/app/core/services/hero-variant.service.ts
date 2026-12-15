import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { profile } from '../../data/portfolio-content';
import { HERO_VARIANTS, HeroVariant } from '../../models/hero-variant.model';

/**
 * Apresentação do topo. O padrão vem de `profile.heroVariant` e pode ser sobrescrito
 * pela URL (`?hero=photo` ou `?hero=typographic`).
 */
@Injectable({ providedIn: 'root' })
export class HeroVariantService {
  private readonly document = inject(DOCUMENT);

  readonly variant = signal<HeroVariant>(this.initialVariant());

  private initialVariant(): HeroVariant {
    const param = new URLSearchParams(this.document.location?.search ?? '').get('hero');
    return HERO_VARIANTS.find(({ id }) => id === param)?.id ?? profile.heroVariant;
  }
}
