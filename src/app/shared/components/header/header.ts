import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { HeroPhotoService } from '../../../core/services/hero-photo.service';
import { LanguageService } from '../../../core/services/language.service';
import { ThemeService } from '../../../core/services/theme.service';
import { profile } from '../../../data/portfolio-content';
import { LANGS } from '../../../models/localized.model';
import { Icon } from '../icon/icon';

type NavKey = 'about' | 'experience' | 'projects' | 'contact';

@Component({
  selector: 'app-header',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.html',
  styleUrl: './header.scss',
  host: {
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class Header {
  protected readonly i18n = inject(LanguageService);
  protected readonly themeService = inject(ThemeService);

  protected readonly profile = profile;
  /** Avatar no lugar do "JG." quando a foto do hero sai da tela. */
  protected readonly showAvatar = inject(HeroPhotoService).showAvatarInHeader;
  protected readonly langs = LANGS;
  protected readonly navKeys: readonly NavKey[] = ['about', 'experience', 'projects', 'contact'];
  protected readonly menuOpen = signal(false);

  protected readonly themeLabel = computed(() =>
    this.themeService.theme() === 'dark'
      ? this.i18n.t().a11y.themeToLight
      : this.i18n.t().a11y.themeToDark,
  );

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
