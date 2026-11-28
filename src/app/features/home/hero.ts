import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  computed,
  inject,
  isDevMode,
  signal,
} from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { profile } from '../../data/portfolio-content';
import { HeroVariant } from '../../models/profile.model';
import { Icon } from '../../shared/components/icon/icon';

/**
 * Hero com duas apresentações: tipográfica ou com fotografia.
 * A variante vem de `profile.heroVariant` e pode ser sobrescrita pela URL (`?hero=photo` ou `?hero=typographic`)
 * para comparar as duas versões sem alterar o código.
 */
@Component({
  selector: 'app-hero',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  protected readonly i18n = inject(LanguageService);
  private readonly document = inject(DOCUMENT);

  protected readonly profile = profile;
  protected readonly showVariantSwitch = isDevMode();
  protected readonly variant = signal<HeroVariant>(this.initialVariant());
  protected readonly hasPhoto = computed(() => this.variant() === 'photo');

  protected setVariant(variant: HeroVariant): void {
    this.variant.set(variant);
  }

  private initialVariant(): HeroVariant {
    const param = new URLSearchParams(this.document.location?.search ?? '').get('hero');
    return param === 'photo' || param === 'typographic' ? param : profile.heroVariant;
  }
}
