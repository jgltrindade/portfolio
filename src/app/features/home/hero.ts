import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  effect,
  inject,
  isDevMode,
  signal,
  viewChild,
} from '@angular/core';
import { HEADER_BOTTOM_PX } from '../../core/layout';
import { HeroPhotoService } from '../../core/services/hero-photo.service';
import { LanguageService } from '../../core/services/language.service';
import { profile } from '../../data/portfolio-content';
import { HeroVariant } from '../../models/profile.model';
import { Icon } from '../../shared/components/icon/icon';
import { MeshHover } from '../../shared/directives/mesh-hover/mesh-hover';
import { HeroFrame } from './hero-frame';
import { HeroVariantSwitch } from './hero-variant-switch';

/**
 * Hero com duas apresentações: com fotografia ou tipográfica.
 *
 * Com fotografia:
 * - telas a partir de 768px: retrato circular com anel, moldura de triângulos (HeroFrame) e selo de disponibilidade;
 * - telas menores: avatar circular junto ao nome.
 * Em ambos os casos, quando a foto sai da tela o cabeçalho passa a exibir o avatar (HeroPhotoService).
 *
 * A variante vem de `profile.heroVariant` e pode ser sobrescrita pela URL (`?hero=photo` ou `?hero=typographic`).
 */
@Component({
  selector: 'app-hero',
  imports: [NgTemplateOutlet, Icon, HeroFrame, HeroVariantSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.html',
  // Malha de fundo do topo (styles.scss).
  host: { class: 'mesh-bg mesh-bg--hero' },
  hostDirectives: [MeshHover],
  styleUrl: './hero.scss',
})
export class Hero {
  protected readonly i18n = inject(LanguageService);
  private readonly document = inject(DOCUMENT);
  protected readonly heroPhoto = inject(HeroPhotoService);

  protected readonly profile = profile;
  protected readonly showVariantSwitch = isDevMode();
  protected readonly variant = signal<HeroVariant>(this.initialVariant());
  protected readonly hasPhoto = computed(() => this.variant() === 'photo');
  /** Texto do estado de disponibilidade; vazio quando `availability` é 'hidden'. */
  protected readonly availabilityLabel = computed(() => {
    const availability = profile.availability;
    return availability === 'hidden' ? '' : this.i18n.t().hero.availability[availability];
  });

  /** Retrato (telas largas) e avatar (telas estreitas): só um deles fica visível por vez, via CSS. */
  private readonly portrait = viewChild<ElementRef<HTMLElement>>('portrait');
  private readonly avatar = viewChild<ElementRef<HTMLElement>>('avatar');

  constructor() {
    effect((onCleanup) => {
      const targets = [this.portrait(), this.avatar()]
        .filter((ref): ref is ElementRef<HTMLElement> => !!ref)
        .map((ref) => ref.nativeElement);
      const Observer = this.document.defaultView?.IntersectionObserver;

      if (!targets.length || !Observer) {
        this.heroPhoto.setVisible(true);
        return;
      }

      // Elementos com display:none nunca intersectam; basta um visível para a foto contar como visível.
      const state = new Map<Element, boolean>();
      const observer = new Observer(
        (entries) => {
          for (const entry of entries) state.set(entry.target, entry.isIntersecting);
          this.heroPhoto.setVisible([...state.values()].some(Boolean));
        },
        { rootMargin: `-${HEADER_BOTTOM_PX}px 0px 0px 0px` },
      );
      targets.forEach((target) => observer.observe(target));

      onCleanup(() => {
        observer.disconnect();
        this.heroPhoto.setVisible(true);
      });
    });
  }

  private initialVariant(): HeroVariant {
    const param = new URLSearchParams(this.document.location?.search ?? '').get('hero');
    return param === 'photo' || param === 'typographic' ? param : profile.heroVariant;
  }
}
