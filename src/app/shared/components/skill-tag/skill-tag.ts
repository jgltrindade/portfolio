import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Etiqueta de tecnologia/competência. Use dentro de um `<li>` para listas semânticas. */
@Component({
  selector: 'app-skill-tag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      min-height: 1.875rem;
      padding: 0 var(--space-3);
      border: var(--border-width) solid var(--color-border);
      border-radius: var(--radius-pill);
      background: var(--color-surface-alt);
      color: var(--color-text);
      font-family: var(--font-mono);
      font-size: var(--fs-xs);
      line-height: 1.2;
      white-space: nowrap;
      transition:
        transform 0.2s var(--ease),
        border-color 0.2s var(--ease);
    }

    :host(:hover) {
      transform: translateY(-2px);
      border-color: color-mix(in srgb, var(--color-accent) 50%, transparent);
    }

    :host(.is-accent) {
      border-color: transparent;
      background: var(--color-accent-soft);
      color: var(--color-text);
    }
  `,
  template: `<ng-content />`,
})
export class SkillTag {}
