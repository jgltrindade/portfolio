import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { profile } from '../../data/portfolio-content';
import { Icon } from '../../shared/components/icon/icon';
import { SectionCrest } from '../../shared/components/section-crest/section-crest';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { MeshHover } from '../../shared/directives/mesh-hover/mesh-hover';
import { Reveal } from '../../shared/directives/reveal';

@Component({
  selector: 'app-contact',
  imports: [SectionCrest, SectionHeading, Icon, MeshHover, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    @use 'mixins' as *;

    .contact {
      display: grid;
      gap: var(--space-7);

      @include lg {
        grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
        align-items: end;
      }
    }

    app-section-heading {
      margin-bottom: var(--space-6);
    }

    .email {
      display: inline-flex;
      align-items: center;
      gap: var(--space-3);
      max-width: 100%;
      font-size: clamp(1.25rem, 0.8rem + 2.4vw, 2.5rem);
      font-weight: 700;
      letter-spacing: -0.02em;
      text-decoration: underline;
      text-decoration-color: var(--color-accent);
      text-decoration-thickness: 2px;
      text-underline-offset: 0.25em;
      overflow-wrap: anywhere;
      transition: color var(--dur-fast) var(--ease);
      --icon-size: 0.8em;

      &:hover {
        color: var(--color-accent);
      }
    }

    .links {
      display: grid;
      border-top: var(--border-width) solid var(--color-border);
    }

    .links a {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      min-height: 3.5rem;
      border-bottom: var(--border-width) solid var(--color-border);
      font-weight: 600;
      text-decoration: none;
      transition: color var(--dur-fast) var(--ease);

      &:hover {
        color: var(--color-accent);
      }
    }

    .links .handle {
      margin-left: auto;
      color: var(--color-muted);
      font-family: var(--font-mono);
      font-size: var(--fs-xs);
    }
  `,
  template: `
    @let t = i18n.t();
    <section id="contact" appMeshHover class="section mesh-bg mesh-bg--section" aria-labelledby="contact-title">
      <app-section-crest [seed]="6" />
      <div class="container contact">
        <div>
          <app-section-heading
            appReveal
            index="06"
            [label]="t.contact.label"
            [title]="t.contact.title"
            headingId="contact-title"
          >
            {{ t.contact.text }}
          </app-section-heading>

          <a class="email" [appReveal]="1" [href]="'mailto:' + profile.email">
            <app-icon name="mail" />
            <span class="visually-hidden">{{ t.contact.emailLabel }}:</span>
            {{ profile.email }}
          </a>
        </div>

        <ul class="links" role="list" [attr.aria-label]="t.a11y.socialLinks">
          <li [appReveal]="0">
            <a [href]="profile.linkedinUrl" target="_blank" rel="noopener noreferrer">
              <app-icon name="linkedin" />
              LinkedIn
              <span class="visually-hidden">{{ t.a11y.opensInNewTab }}</span>
              <span class="handle" aria-hidden="true">{{ handle(profile.linkedinUrl) }} ↗</span>
            </a>
          </li>
          <li [appReveal]="1">
            <a [href]="profile.githubUrl" target="_blank" rel="noopener noreferrer">
              <app-icon name="github" />
              GitHub
              <span class="visually-hidden">{{ t.a11y.opensInNewTab }}</span>
              <span class="handle" aria-hidden="true">{{ handle(profile.githubUrl) }} ↗</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  `,
})
export class Contact {
  protected readonly i18n = inject(LanguageService);
  protected readonly profile = profile;

  /** Caminho do perfil exibido ao lado do link, ex.: /in/jgltrindade. */
  protected handle(url: string): string {
    return new URL(url).pathname.replace(/\/$/, '');
  }
}
