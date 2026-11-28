import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { skills } from '../../data/portfolio-content';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { SkillTag } from '../../shared/components/skill-tag/skill-tag';

@Component({
  selector: 'app-skills',
  imports: [SectionHeading, SkillTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    @use 'mixins' as *;

    .groups {
      display: grid;
      gap: var(--space-5);

      @include md {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    .group {
      display: grid;
      align-content: start;
      gap: var(--space-4);
      padding: var(--space-6);
      border: var(--border-width) solid var(--color-border);
      border-radius: var(--radius-lg);
    }

    .group--focus {
      background: var(--color-surface);
    }

    h3 {
      font-size: var(--fs-lg);
    }

    .group p {
      color: var(--color-muted);
      font-size: var(--fs-sm);
    }

    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      margin-top: var(--space-2);
    }

    .group--focus app-skill-tag {
      min-height: 2.25rem;
      padding-inline: var(--space-4);
      font-size: var(--fs-sm);
    }
  `,
  template: `
    @let t = i18n.t();
    <section id="skills" class="section" aria-labelledby="skills-title">
      <div class="container">
        <app-section-heading
          index="04"
          [label]="t.skills.label"
          [title]="t.skills.title"
          headingId="skills-title"
        />

        <div class="groups">
          <div class="group group--focus">
            <h3>{{ t.skills.focusTitle }}</h3>
            <p>{{ t.skills.focusText }}</p>
            <ul class="tags" role="list">
              @for (skill of skills.focus; track skill) {
                <li><app-skill-tag class="is-accent">{{ skill }}</app-skill-tag></li>
              }
            </ul>
          </div>

          <div class="group">
            <h3>{{ t.skills.complementaryTitle }}</h3>
            <p>{{ t.skills.complementaryText }}</p>
            <ul class="tags" role="list">
              @for (skill of skills.complementary; track skill) {
                <li><app-skill-tag>{{ skill }}</app-skill-tag></li>
              }
            </ul>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class SkillsSection {
  protected readonly i18n = inject(LanguageService);
  protected readonly skills = skills;
}
