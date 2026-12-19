import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { experiences } from '../../data/portfolio-content';
import { resolveText } from '../../models/localized.model';
import { SectionCrest } from '../../shared/components/section-crest/section-crest';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { SkillTag } from '../../shared/components/skill-tag/skill-tag';
import { MeshHover } from '../../shared/directives/mesh-hover/mesh-hover';
import { Reveal } from '../../shared/directives/reveal';
import { formatYearMonth, isoYearMonth } from '../../shared/utils/period';

@Component({
  selector: 'app-experience',
  imports: [SectionCrest, SectionHeading, SkillTag, MeshHover, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './experience.html',
  styleUrl: './experience.scss',
})
export class ExperienceSection {
  protected readonly i18n = inject(LanguageService);

  /** Itens já resolvidos para o idioma ativo. */
  protected readonly items = computed(() => {
    const lang = this.i18n.lang();
    return experiences.map((item) => ({
      id: item.id,
      company: item.company,
      role: item.role[lang],
      description: item.description?.[lang],
      technologies: item.technologies.map((tech) => resolveText(tech, lang)),
      start: { label: formatYearMonth(item.start, lang), iso: isoYearMonth(item.start) },
      end: item.end
        ? { label: formatYearMonth(item.end, lang), iso: isoYearMonth(item.end) }
        : null,
    }));
  });
}
