import { Injectable, computed, signal } from '@angular/core';

/**
 * Compartilha entre o hero e o cabeçalho se a foto do hero está visível.
 * Quando ela sai da tela, o cabeçalho troca o wordmark "JG." pelo avatar.
 */
@Injectable({ providedIn: 'root' })
export class HeroPhotoService {
  private readonly visible = signal(true);

  /** `true` quando o cabeçalho deve mostrar o avatar em vez do wordmark. */
  readonly showAvatarInHeader = computed(() => !this.visible());

  setVisible(visible: boolean): void {
    this.visible.set(visible);
  }
}
