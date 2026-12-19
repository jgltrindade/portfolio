import { LowerCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { profile, spokenLanguages } from '../../data/portfolio-content';
import { SectionBackdrop } from '../../shared/components/section-backdrop/section-backdrop';
import { SectionCrest } from '../../shared/components/section-crest/section-crest';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-about',
  imports: [SectionBackdrop, SectionCrest, SectionHeading, LowerCasePipe, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    @use 'mixins' as *;

    .about {
      display: grid;
      gap: var(--space-7);

      @include lg {
        grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
        align-items: end;
      }
    }

    app-section-heading {
      margin-bottom: 0;
    }

    .about__body {
      margin-top: var(--space-5);
      max-width: var(--measure);
      color: var(--color-muted);
      font-size: var(--fs-md);
    }

    .facts {
      display: grid;
      border-top: var(--border-width) solid var(--color-border);
    }

    .facts div {
      display: grid;
      gap: var(--space-1);
      padding-block: var(--space-4);
      border-bottom: var(--border-width) solid var(--color-border);
    }

    dd {
      font-weight: 600;
    }
  `,
  template: `
    @let t = i18n.t();
    @let lang = i18n.lang();
    <section id="about" class="section backdrop-host" aria-labelledby="about-title">
      <app-section-crest [seed]="1" />
      <app-section-backdrop [slot]="0" />
      <div class="container about">
        <div>
          <app-section-heading
            appReveal
            index="01"
            [label]="t.about.label"
            [title]="t.about.title"
            headingId="about-title"
          />
          <p class="about__body" [appReveal]="1">{{ t.about.body }}</p>
        </div>

        <dl class="facts" [appReveal]="2" [attr.aria-label]="t.about.factsLabel">
          <div>
            <dt class="mono-label">{{ t.about.factFocus }}</dt>
            <dd>{{ t.about.factFocusValue }}</dd>
          </div>
          <div>
            <dt class="mono-label">{{ t.about.factBase }}</dt>
            <dd>{{ profile.location[lang] }}</dd>
          </div>
          <div>
            <dt class="mono-label">{{ t.about.factLanguages }}</dt>
            <dd>
              @for (language of languages; track language.name.pt; let last = $last) {
                {{ language.name[lang] }} ({{ language.level[lang] | lowercase }}){{ last ? '' : ', ' }}
              }
            </dd>
          </div>
        </dl>
      </div>
    </section>
  `,
})
export class About {
  protected readonly i18n = inject(LanguageService);
  protected readonly profile = profile;
  protected readonly languages = spokenLanguages;
}
