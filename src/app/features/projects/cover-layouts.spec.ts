import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../core/services/language.service';
import { codeSamplesOf } from '../../data/code-samples';
import { projects } from '../../data/portfolio-content';
import { Project } from '../../models/project.model';
import { ProjectApi } from './api/project-api';
import { ProjectBrand } from './brand/project-brand';
import { ProjectCaption } from './caption/project-caption';
import { ProjectCloseUp } from './close-up/project-close-up';
import { ProjectCode } from './code/project-code';
import { ProjectGrid } from './grid/project-grid';

/** `starts`: a versão abre com o primeiro projeto escolhido. `nav`: tem setas e triângulos. */
const VERSIONS: { name: string; type: Type<unknown>; starts: boolean; nav: boolean; details: boolean }[] = [
  { name: 'Código', type: ProjectCode, starts: true, nav: true, details: true },
  { name: 'Marca', type: ProjectBrand, starts: true, nav: true, details: true },
  { name: 'Grade viva', type: ProjectGrid, starts: true, nav: false, details: true },
  { name: 'API', type: ProjectApi, starts: true, nav: true, details: false },
  { name: 'Detalhe', type: ProjectCloseUp, starts: false, nav: true, details: true },
  { name: 'Uma legenda', type: ProjectCaption, starts: false, nav: false, details: true },
];

const NEW_PROJECT: Project = {
  id: 'novo',
  images: [],
  name: { pt: 'Projeto novo', en: 'New project' },
  category: { pt: 'Categoria', en: 'Category' },
  status: 'planning',
  description: { pt: 'Descrição', en: 'Description' },
  highlights: [{ kind: 'planned', items: { pt: ['Ideia'], en: ['Idea'] } }],
  technologies: [],
  repositoryUrl: '',
  demoUrl: '',
};

async function render(type: Type<unknown>, list: Project[] = projects) {
  const fixture = TestBed.createComponent(type);
  fixture.componentRef.setInput('projects', list);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  document.body.append(root);
  const press = async (key: string, target: Element = root) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await fixture.whenStable();
  };
  const click = async (element: Element | null | undefined) => {
    (element as HTMLElement).click();
    await fixture.whenStable();
  };
  /** Texto do aviso para leitores de tela: vazio antes da primeira troca. */
  const announced = () => root.querySelector('p.visually-hidden[aria-live="polite"]')!.textContent!.trim();
  const usable = (selector: string) =>
    [...root.querySelectorAll<HTMLElement>(selector)].filter((element) => !element.closest('[inert]'));
  return { fixture, root, press, click, announced, usable };
}

describe('projects section versions that start with the cover', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.inject(LanguageService).set('pt');
    // O jsdom não tem as funções do <dialog>.
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  describe.each(VERSIONS)('$name', ({ type, starts, nav, details }) => {
    it('should show the cover before the other screens', async () => {
      const { root } = await render(type);
      expect(root.querySelector('img')!.getAttribute('src')).toBe(projects[0].images[0].src);
      expect(projects[0].images[0].src).toContain('-capa');
      expect(projects.map((project) => root.querySelectorAll(`#project-${project.id}`).length)).toEqual(
        projects.map(() => 1),
      );
    });

    it('should go around the projects with the keyboard and announce the new one', async () => {
      const { press, announced } = await render(type);
      expect(announced()).toBe('');
      await press('ArrowRight');
      expect(announced()).toBe(starts ? '2 de 6: Altum Morada' : '1 de 6: PsicoSaaS');
      await press('ArrowLeft');
      if (starts) await press('ArrowLeft');
      expect(announced()).toBe('6 de 6: NAD');
      await press('ArrowRight');
      expect(announced()).toBe('1 de 6: PsicoSaaS');
    });

    it('should link only to real addresses and hide the other projects from the keyboard', async () => {
      const { root, press, usable } = await render(type);
      root.querySelectorAll('a').forEach((link) => {
        expect(link.getAttribute('href')).toMatch(/^https:\/\//);
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      });
      if (!starts) await press('ArrowRight');
      expect(usable('app-project-links').length).toBe(1);
    });

    it('should work with a project that has no images, links or extras', async () => {
      const { root, press, announced } = await render(type, [projects[0], NEW_PROJECT]);
      await press('ArrowRight');
      if (!starts) await press('ArrowRight');
      expect(announced()).toBe('2 de 2: Projeto novo');
      expect(root.querySelector('#project-novo')!.textContent!.trim()).toBe('Projeto novo');
      root.querySelectorAll('a').forEach((link) => expect(link.getAttribute('href')).not.toContain('undefined'));
    });

    it('should follow the language', async () => {
      const { fixture, press, announced } = await render(type);
      TestBed.inject(LanguageService).set('en');
      await fixture.whenStable();
      await press('ArrowLeft');
      expect(announced()).toBe('6 of 6: NAD');
    });

    if (nav) {
      it('should follow the arrows and the marks', async () => {
        const { root, click, announced } = await render(type);
        const marks = root.querySelectorAll('app-project-nav .marks button');
        await click(marks[3]);
        expect(announced()).toBe('4 de 6: FornoHub');
        expect(marks[3].getAttribute('aria-current')).toBe('true');
        await click(root.querySelector('app-project-nav .arrow:last-child'));
        expect(announced()).toBe('5 de 6: IrrigaTON');
      });
    }

    if (details) {
      it('should open a panel with everything about the project', async () => {
        const { root, press, click, usable, announced } = await render(type);
        await press('ArrowRight');
        const project = projects[starts ? 1 : 0];
        await click(usable('.more')[0]);
        const dialog = root.querySelector('dialog')!;
        expect(dialog.open).toBe(true);
        expect(dialog.querySelector('h3')!.textContent).toBe(project.name);
        expect(dialog.textContent).toContain(project.description.pt);
        expect(dialog.querySelectorAll('.highlights li').length).toBe(
          project.highlights.flatMap((group) => group.items.pt).length,
        );
        expect(dialog.querySelector('img')!.getAttribute('src')).toBe(project.images[0].src);

        // Dentro do painel, as setas não trocam o projeto da seção.
        const before = announced();
        await press('ArrowRight', dialog.querySelector('.close')!);
        expect(announced()).toBe(before);
        await click(dialog.querySelector('.close'));
        expect(dialog.open).toBe(false);
        expect(dialog.textContent!.trim()).toBe('');
      });
    }
  });

  it('Código: should show another piece of code each time a project is opened, linked to its commit', async () => {
    const { root, press } = await render(ProjectCode);
    await press('ArrowLeft');
    const seen = new Set<string>();
    const samples = codeSamplesOf(projects.at(-1)!);
    for (let i = 0; i < samples.length; i++) {
      const { href } = root.querySelector<HTMLAnchorElement>('.file')!;
      const { lines, firstLine } = samples.find(({ url }) => url === href)!;
      seen.add(href);
      const items = [...root.querySelectorAll<HTMLLIElement>('.lines li')];
      expect(items.map((item) => item.value)).toEqual(lines.map((_, k) => firstLine + k));
      expect(items[0].textContent!.trim()).toBe(lines[0]);
      await press('ArrowRight');
      await press('ArrowLeft');
    }
    // Só repete depois de mostrar todos.
    expect(seen.size).toBe(samples.length);
  });

  it('Código: should move the edge with the keyboard without changing the project', async () => {
    const { root, press, announced } = await render(ProjectCode);
    const handle = root.querySelector('[role="slider"]')!;
    const before = Number(handle.getAttribute('aria-valuenow'));
    await press('ArrowLeft', handle);
    expect(Number(handle.getAttribute('aria-valuenow'))).toBeGreaterThan(before);
    expect(announced()).toBe('');
  });

  it('Marca: should show the other screens on click and go back to the cover with the next project', async () => {
    const { root, press, click } = await render(ProjectBrand);
    const visible = () => root.querySelector('.project.is-active img.is-visible')!.getAttribute('src');
    const [cover, second] = projects[0].images;
    expect(visible()).toBe(cover.src);
    await click(root.querySelector('.project.is-active .screens'));
    expect(visible()).toBe(second.src);
    await press('ArrowRight');
    expect(visible()).toBe(projects[1].images[0].src);
    await press('ArrowLeft');
    expect(visible()).toBe(cover.src);
  });

  it('Grade viva: should filter by technology', async () => {
    const { root, press, click, announced } = await render(ProjectGrid);
    const filters = [...root.querySelectorAll<HTMLButtonElement>('.filters button')];
    // Todo filtro mostra algum projeto e esconde algum.
    for (const filter of filters.slice(1)) {
      await click(filter);
      const shown = root.querySelectorAll('.card:not(.is-hidden)').length;
      expect(shown).toBeGreaterThan(0);
      expect(shown).toBeLessThan(projects.length);
      expect(root.querySelectorAll('.card.is-open:not(.is-hidden)').length).toBe(1);
    }
    await click(filters.find((filter) => filter.textContent === 'React'));
    expect(announced()).toBe('2 de 6: Altum Morada');
    await press('ArrowRight');
    expect(announced()).toBe('2 de 6: Altum Morada');
    await click(filters[0]);
    expect(root.querySelectorAll('.card.is-hidden').length).toBe(0);
  });

  it('API: should answer each request with the data of the project', async () => {
    const { root, click } = await render(ProjectApi);
    const text = () => root.querySelector('.response__body')!.textContent!;
    const select = root.querySelector('select')!;
    select.selectedIndex = 2;
    select.dispatchEvent(new Event('change'));
    const tabs = root.querySelectorAll('.tabs button');
    await click(tabs[0]);
    expect(text()).toContain('"nome": "VagaAqui"');
    expect(root.querySelector('.response__body a[href="https://jgltrindade.github.io/VagaAqui/"]')).not.toBeNull();
    await click(tabs[1]);
    expect(text()).toContain(projects[2].highlights[0].items.pt[0]);
    await click(tabs[2]);
    expect(text()).toContain('GeoMath.cs');
    await click(tabs[3]);
    expect(root.querySelector('.request__path')!.textContent).toBe('/telas');
    const images = [...root.querySelectorAll('.response__body img')].map((image) => image.getAttribute('src'));
    expect(images.length).toBe(4);
    expect(images[0]).toContain('vagaaqui-capa');
  });

  it('API: should type the response once it is on the screen', async () => {
    let appear = () => {};
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          appear = () => callback([{ isIntersecting: false }, { isIntersecting: true }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    // Os quadros da animação andam só quando o teste manda.
    let frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback));
    try {
      const { fixture, root, click } = await render(ProjectApi);
      const advance = async (ms: number) => {
        const due = frames;
        frames = [];
        due.forEach((callback) => callback(performance.now() + ms));
        await fixture.whenStable();
      };
      const body = root.querySelector('.response__body')!;
      const pending = () => body.querySelectorAll('li.untyped').length;
      const lines = body.querySelectorAll('li').length;
      const json = () => JSON.parse(body.textContent!);
      // O texto inteiro já está na página; só não aparece ainda.
      expect(json().nome).toBe('PsicoSaaS');
      expect(pending()).toBe(lines);

      appear();
      await fixture.whenStable();
      await advance(200);
      expect(pending()).toBeGreaterThan(0);
      expect(pending()).toBeLessThan(lines);
      expect(body.querySelectorAll('.cursor').length).toBeGreaterThan(0);
      expect(json().nome).toBe('PsicoSaaS');

      await advance(5000);
      expect(pending()).toBe(0);
      expect(body.querySelector('.cursor')).toBeNull();

      await click(root.querySelectorAll('.tabs button')[1]);
      expect(pending()).toBeGreaterThan(0);
      await advance(5000);
      expect(pending()).toBe(0);
      expect(body.textContent).toContain(projects[0].highlights[0].items.pt[0]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('API: should copy the response', async () => {
    const { root, click } = await render(ProjectApi);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    try {
      const button = root.querySelector('.response__top button')!;
      await click(button);
      await vi.waitUntil(() => button.textContent!.trim() === 'Copiado');
      expect(JSON.parse(writeText.mock.calls[0][0]).nome).toBe('PsicoSaaS');
    } finally {
      Reflect.deleteProperty(navigator, 'clipboard');
    }
  });

  it('Detalhe: should open the whole cover on click and close it on a second click', async () => {
    const { root, click, usable } = await render(ProjectCloseUp);
    expect(root.querySelector('.is-open')).toBeNull();
    const cover = root.querySelectorAll('.card__cover')[2];
    await click(cover);
    expect(cover.getAttribute('aria-expanded')).toBe('true');
    expect(usable('.more').length).toBe(1);
    await click(cover);
    expect(cover.getAttribute('aria-expanded')).toBe('false');
    expect(usable('.more').length).toBe(0);
  });

  it('Uma legenda: should show the project under the mouse and open its details on click', async () => {
    const { fixture, root, click } = await render(ProjectCaption);
    const tiles = root.querySelectorAll('.tile');
    const hover = async (index: number) => {
      const event = new Event('pointerenter');
      Object.assign(event, { pointerType: 'mouse' });
      tiles[index].dispatchEvent(event);
      await new Promise((resolve) => setTimeout(resolve, 170));
      await fixture.whenStable();
    };
    const title = () => root.querySelector('.caption .is-active')!.textContent!.trim();
    expect(title()).toBe('Escolha um projeto.');
    await hover(1);
    expect(title()).toContain('Altum Morada');
    await hover(3);
    expect(title()).toContain('FornoHub');
    const dialog = root.querySelector('dialog')!;
    expect(dialog.open).toBe(false);
    await click(tiles[4]);
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('h3')!.textContent).toBe('IrrigaTON');
    expect(title()).toContain('IrrigaTON');
    await click(dialog.querySelector('.close'));
    expect(dialog.open).toBe(false);
    await hover(0);
    expect(title()).toContain('PsicoSaaS');
  });
});
