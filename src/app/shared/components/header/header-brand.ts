import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HeroPhotoService } from '../../../core/services/hero-photo.service';
import { LanguageService } from '../../../core/services/language.service';
import { profile } from '../../../data/portfolio-content';

/**
 * Marca do header: "JG." e avatar empilhados na mesma célula da grade.
 * Quando a foto do hero sai da tela, o "JG." dá lugar ao avatar (HeroPhotoService).
 * Usado como atributo em um link: `<a appHeaderBrand href="#top">`.
 */
@Component({
  selector: 'a[appHeaderBrand]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-avatar]': 'showAvatar()' },
  styles: `
    @use 'mixins' as *;

    :host {
      display: inline-grid;
      align-items: center;
      min-width: 0;
      text-decoration: none;
    }

    :host > * {
      grid-area: 1 / 1;
      transition:
        opacity var(--dur) var(--ease),
        transform var(--dur) var(--ease);
    }

    .wordmark {
      justify-self: start;
      font-size: var(--fs-lg);
      font-weight: 800;
      letter-spacing: -0.04em;
    }

    .wordmark__dot {
      color: var(--color-accent);
    }

    .identity {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      min-width: 0;
      opacity: 0;
      transform: translateY(0.375rem);
    }

    :host(.is-avatar) .wordmark {
      opacity: 0;
      transform: translateY(-0.375rem);
    }

    :host(.is-avatar) .identity {
      opacity: 1;
      transform: none;
    }

    .avatar {
      flex-shrink: 0;
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 50%;
      object-fit: cover;
      object-position: 50% 22%;
      box-shadow: 0 0 0 2px var(--color-accent);
    }

    .text {
      display: grid;
      min-width: 0;
      line-height: 1.25;
    }

    .name {
      overflow: hidden;
      font-size: var(--fs-sm);
      font-weight: 700;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .role {
      @include mono-label;
      font-size: 0.625rem;
      color: var(--color-muted);
      white-space: nowrap;
    }

    /* Celular: nome curto, sem cargo. Tablet: só o avatar. Desktop: nome completo e cargo. */
    .name--full {
      display: none;
    }

    @include lg {
      .name--full {
        display: inline;
      }

      .name--short {
        display: none;
      }
    }

    @media (min-width: 48rem) and (max-width: 63.98rem) {
      .text {
        display: none;
      }
    }

    @include below-md {
      .role {
        display: none;
      }

      .avatar {
        width: 2rem;
        height: 2rem;
      }

      .name {
        font-size: 0.8125rem;
      }
    }
  `,
  template: `
    <span class="wordmark" [attr.aria-hidden]="showAvatar()">
      JG<span class="wordmark__dot">.</span>
    </span>

    @if (profile.photo.src) {
      <span class="identity" aria-hidden="true">
        <img class="avatar" [src]="profile.photo.src" alt="" width="72" height="72" />
        <span class="text">
          <strong class="name">
            <span class="name--full">{{ profile.fullName }}</span>
            <span class="name--short">{{ profile.shortName }}</span>
          </strong>
          <small class="role">{{ profile.role[i18n.lang()] }}</small>
        </span>
      </span>
    }
  `,
})
export class HeaderBrand {
  protected readonly i18n = inject(LanguageService);
  protected readonly profile = profile;
  protected readonly showAvatar = inject(HeroPhotoService).showAvatarInHeader;
}
