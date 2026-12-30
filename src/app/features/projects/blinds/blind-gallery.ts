import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { ProjectImage } from '../../../models/project.model';

/** Imagens do projeto aberto, uma por vez, com triângulos para trocar. */
@Component({
  selector: 'app-blind-gallery',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './blind-gallery.html',
  styleUrl: './blind-gallery.scss',
})
export class BlindGallery {
  protected readonly i18n = inject(LanguageService);

  readonly images = input.required<ProjectImage[]>();
  /** Ao deixar de ser o projeto aberto, volta à primeira imagem. */
  readonly active = input(true);

  protected readonly imageIndex = signal(0);
  protected readonly image = computed(() => this.images()[this.imageIndex()]);

  constructor() {
    effect(() => {
      if (!this.active()) this.imageIndex.set(0);
    });
  }
}
