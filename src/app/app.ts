import { ChangeDetectionStrategy, Component, DOCUMENT, inject, isDevMode } from '@angular/core';
import { About } from './features/about/about';
import { Contact } from './features/contact/contact';
import { EducationSection } from './features/education/education';
import { ExperienceSection } from './features/experience/experience';
import { Hero } from './features/home/hero';
import { Projects } from './features/projects/projects';
import { SkillsSection } from './features/skills/skills';
import { Footer } from './shared/components/footer/footer';
import { Header } from './shared/components/header/header';
import { StylePanel } from './shared/components/style-panel/style-panel';

@Component({
  selector: 'app-root',
  imports: [
    Header,
    Hero,
    About,
    ExperienceSection,
    Projects,
    SkillsSection,
    EducationSection,
    Contact,
    Footer,
    StylePanel,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(click)': 'keepQueryOnAnchor($event)' },
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly location = inject(DOCUMENT).location;

  /** Painel de estilos: com `?dev=true` na URL ou em `ng serve`. */
  protected readonly showStylePanel =
    isDevMode() || new URLSearchParams(this.location.search).get('dev') === 'true';

  /**
   * Os links internos (`#projects`) são resolvidos a partir de `<base href>`, sem os parâmetros da URL:
   * com `?dev=true`, por exemplo, o clique recarregaria a página e o perderia.
   */
  protected keepQueryOnAnchor(event: MouseEvent): void {
    if (!this.location.search || event.defaultPrevented || event.button !== 0) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const hash = (event.target as Element).closest('a[href^="#"]')?.getAttribute('href');
    if (!hash) return;
    event.preventDefault();
    this.location.assign(this.location.pathname + this.location.search + hash);
  }
}
