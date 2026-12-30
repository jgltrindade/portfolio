import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { Project } from '../../../models/project.model';
import { Icon } from '../../../shared/components/icon/icon';
import { SkillTag } from '../../../shared/components/skill-tag/skill-tag';

type Tab = 'summary' | 'highlights';

/**
 * Texto de um projeto: nome, links e, em duas abas, o resumo com a stack e o que foi feito.
 *
 * As versões em teste põem todas as fichas no mesmo espaço e mostram uma por vez: a mais alta define
 * a altura da seção, que não muda ao trocar de projeto (o fundo animado não precisa ser refeito).
 */
@Component({
  selector: 'app-project-sheet',
  imports: [Icon, SkillTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-sheet.html',
  styleUrl: './project-sheet.scss',
  host: {
    role: 'group',
    '[attr.aria-labelledby]': 'headingId()',
    '[attr.data-tab]': 'tab()',
    '[attr.inert]': 'active() ? null : ""',
    '[class.is-active]': 'active()',
  },
})
export class ProjectSheet {
  protected readonly i18n = inject(LanguageService);

  readonly project = input.required<Project>();
  /** `false` nas fichas escondidas: voltam ao resumo. */
  readonly active = input(true);

  protected readonly tab = signal<Tab>('summary');
  protected readonly headingId = computed(() => `project-${this.project().id}`);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');

  constructor() {
    const document = inject(DOCUMENT);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    effect(() => {
      if (!this.active()) this.tab.set('summary');
    });
    // O foco estava na ficha do projeto anterior, que saiu: segue para esta.
    afterRenderEffect(() => {
      if (!this.active()) return;
      const previous = document.activeElement?.closest('app-project-sheet');
      if (previous && previous !== host) this.heading().nativeElement.focus({ preventScroll: true });
    });
  }
}
