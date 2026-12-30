import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { PROJECTS_LAYOUTS, ProjectsLayout } from '../../models/projects-layout.model';

/** Forma da seção de projetos: o carrossel ou, pela URL, uma das versões em teste (ex.: `?projetos=baralho`). */
@Injectable({ providedIn: 'root' })
export class ProjectsLayoutService {
  private readonly document = inject(DOCUMENT);

  readonly layout = signal<ProjectsLayout>(this.initialLayout());

  private initialLayout(): ProjectsLayout {
    const param = new URLSearchParams(this.document.location?.search ?? '').get('projetos');
    return PROJECTS_LAYOUTS.find(({ id }) => id === param)?.id ?? 'carrossel';
  }
}
