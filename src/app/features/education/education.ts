import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { education, spokenLanguages } from '../../data/portfolio-content';
import { SectionBackdrop } from '../../shared/components/section-backdrop/section-backdrop';
import { SectionCrest } from '../../shared/components/section-crest/section-crest';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-education',
  imports: [SectionBackdrop, SectionCrest, SectionHeading, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    @use 'mixins' as *;

    .list {
      display: grid;
      border-top: var(--border-width) solid var(--color-border);
    }

    .item {
      display: grid;
      gap: var(--space-2);
      padding-block: var(--space-5);
      border-bottom: var(--border-width) solid var(--color-border);

      @include md {
        grid-template-columns: 13rem minmax(0, 1fr) auto;
        align-items: baseline;
        gap: var(--space-6);
      }
    }

    .item h3 {
      font-size: var(--fs-lg);
    }

    .languages h3 {
      font-size: var(--fs-xs);
      line-height: inherit;
    }

    .institution {
      color: var(--color-muted);
      font-size: var(--fs-sm);
    }

    .status {
      color: var(--color-muted);
      font-size: var(--fs-sm);
    }

    .languages {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2) var(--space-5);
      margin-top: var(--space-6);
    }
  `,
  template: `
    @let t = i18n.t();
    @let lang = i18n.lang();
    <section id="education" class="section backdrop-host" aria-labelledby="education-title">
      <app-section-crest [seed]="5" />
      <app-section-backdrop [slot]="2" />
      <div class="container">
        <app-section-heading
          appReveal
          index="05"
          [label]="t.education.label"
          [title]="t.education.title"
          headingId="education-title"
        />

        <ul class="list" role="list">
          @for (item of education; track item.id) {
            <li class="item" [appReveal]="$index">
              <p class="mono-label">{{ item.level[lang] }}</p>
              <div>
                <h3>{{ item.name[lang] }}</h3>
                @if (item.institution) {
                  <p class="institution">{{ item.institution }}</p>
                }
              </div>
              <p class="status">{{ item.status[lang] }}</p>
            </li>
          }
        </ul>

        <div class="languages" [appReveal]="2">
          <h3 class="mono-label">{{ t.education.languagesTitle }}</h3>
          <ul role="list">
            @for (language of languages; track language.name.pt) {
              <li>{{ language.name[lang] }} — {{ language.level[lang] }}</li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
})
export class EducationSection {
  protected readonly i18n = inject(LanguageService);
  protected readonly education = education;
  protected readonly languages = spokenLanguages;
}
