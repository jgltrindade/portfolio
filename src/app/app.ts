import { ChangeDetectionStrategy, Component, isDevMode } from '@angular/core';
import { About } from './features/about/about';
import { Contact } from './features/contact/contact';
import { EducationSection } from './features/education/education';
import { ExperienceSection } from './features/experience/experience';
import { Hero } from './features/home/hero';
import { Projects } from './features/projects/projects';
import { SkillsSection } from './features/skills/skills';
import { Footer } from './shared/components/footer/footer';
import { Header } from './shared/components/header/header';
import { SectionBackdropSwitch } from './shared/components/section-backdrop/section-backdrop-switch';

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
    SectionBackdropSwitch,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly showBackdropSwitch = isDevMode();
}
