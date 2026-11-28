import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Cabeçalho padrão das seções: índice + rótulo em mono, título H2 e introdução opcional via <ng-content>. */
@Component({
  selector: 'app-section-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: grid;
      gap: var(--space-4);
      max-width: var(--measure);
      margin-bottom: var(--space-7);
    }

    .label {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .index {
      color: var(--color-accent);
    }

    .rule {
      width: 2rem;
      height: 1px;
      background: var(--color-border-strong);
    }

    h2 {
      font-size: var(--fs-2xl);
      line-height: 1.1;
    }

    .intro {
      color: var(--color-muted);
      font-size: var(--fs-md);
    }

    .intro:empty {
      display: none;
    }
  `,
  template: `
    <p class="label mono-label">
      <span class="index">{{ index() }}</span>
      <span class="rule" aria-hidden="true"></span>
      <span>{{ label() }}</span>
    </p>
    <h2 [id]="headingId()">{{ title() }}</h2>
    <div class="intro"><ng-content /></div>
  `,
})
export class SectionHeading {
  readonly index = input.required<string>();
  readonly label = input.required<string>();
  readonly title = input.required<string>();
  readonly headingId = input.required<string>();
}
