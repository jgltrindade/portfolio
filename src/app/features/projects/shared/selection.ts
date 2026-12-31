import {
  DOCUMENT,
  ElementRef,
  Injector,
  Signal,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { Project } from '../../../models/project.model';
import { shortestStep, wrap } from './circular';

/** Nenhum projeto escolhido. */
export const NONE = -1;

/**
 * Projeto escolhido em uma das versões da seção, com a lista em círculo, e o aviso aos leitores de tela.
 * Crie em um campo do componente. O título de cada projeto deve ter o id `project-<id>` e `tabindex="-1"`.
 */
export class ProjectSelection {
  private readonly i18n = inject(LanguageService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly _active = signal(0);
  private readonly _changed = signal(false);
  private readonly _backwards = signal(false);

  readonly active = this._active.asReadonly();
  /** Já houve uma troca: antes disso, nada é animado nem anunciado. */
  readonly changed = this._changed.asReadonly();
  /** Sentido da última troca. */
  readonly backwards = this._backwards.asReadonly();

  readonly announcement = computed(() => {
    const list = this.projects();
    const index = this._active();
    if (!this._changed() || index === NONE) return '';
    const { of } = this.i18n.t().projects.carousel;
    return `${index + 1} ${of} ${list.length}: ${this.i18n.text(list[index].name)}`;
  });

  constructor(
    private readonly projects: Signal<Project[]>,
    start = 0,
  ) {
    this._active.set(start);
  }

  /** Projeto anterior (-1) ou próximo (1), entre os que passarem em `allowed`. */
  step(delta: number, allowed: (index: number) => boolean = () => true): void {
    const { length } = this.projects();
    let index = this._active();
    if (index === NONE) index = delta > 0 ? -1 : length;
    for (let i = 0; i < length; i++) {
      index = wrap(index + delta, length);
      if (allowed(index)) break;
    }
    this.choose(index, delta < 0);
  }

  choose(index: number, backwards?: boolean): void {
    const previous = this._active();
    if (index === previous) return;
    this._backwards.set(
      backwards ?? (previous !== NONE && shortestStep(previous, index, this.projects().length) < 0),
    );
    const hadFocus = this.host.contains(this.document.activeElement);
    this._active.set(index);
    this._changed.set(true);
    if (hadFocus) afterNextRender(() => this.keepFocus(), { injector: this.injector });
  }

  /** Quem tinha o foco saiu ou foi escondido com o projeto anterior: o foco segue para o título do novo. */
  private keepFocus(): void {
    const focused = this.document.activeElement;
    if (focused && this.host.contains(focused) && !focused.closest('[inert]')) return;
    const project = this.projects()[this._active()];
    if (project) this.document.getElementById(`project-${project.id}`)?.focus({ preventScroll: true });
  }
}
