import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { ThemeService } from '../../../core/services/theme.service';
import { extrasOf } from '../../../data/project-extras';
import { Project } from '../../../models/project.model';
import { startDrag } from '../shared/drag';
import { PHONE, REDUCED_MOTION, mediaQuery } from '../shared/media';
import { ProjectDetails } from '../shared/project-details';
import { ProjectLinks } from '../shared/project-links';
import { ProjectNav } from '../shared/project-nav';
import { ProjectSelection } from '../shared/selection';
import { BrandMesh } from './brand-mesh';

/** Tempo (ms) até o texto do outro projeto entrar, com a cor nova já por trás. */
const SWAP_MS = 330;
const SWIPE_PX = 40;
/** Lado dos triângulos da malha (px). */
const PHONE_SIDE = 74;
const DESKTOP_SIDE = 104;
/** Nomes maiores que isso, com mais de uma palavra, usam duas linhas no celular. */
const LONG_NAME = 10;
/** Mesmo `letter-spacing` do título (project-brand.scss), em `em`. */
const NAME_SPACING_EM = -0.055;
/** Largura média de uma letra, em `em`, usada até a fonte carregar. */
const LETTER_EM = 0.6;

/**
 * Marca: uma faixa de ponta a ponta na cor do projeto, com o nome dele em letras gigantes e a capa.
 * Um clique na imagem passa para as outras telas. Na troca de projeto, a cor atravessa a malha da faixa em onda
 * (brand-mesh.ts). Os efeitos de fundo da seção passam por cima da cor e por trás do conteúdo da faixa.
 */
@Component({
  selector: 'app-project-brand',
  imports: [ProjectDetails, ProjectLinks, ProjectNav],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-brand.scss',
  templateUrl: './project-brand.html',
  host: {
    '(keydown.arrowleft)': 'selection.step(-1)',
    '(keydown.arrowright)': 'selection.step(1)',
  },
})
export class ProjectBrand {
  protected readonly i18n = inject(LanguageService);

  readonly projects = input.required<Project[]>();

  private readonly theme = inject(ThemeService).theme;
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView as Window & typeof globalThis;
  private readonly phone = mediaQuery(PHONE);
  private readonly reducedMotion = mediaQuery(REDUCED_MOTION);
  private readonly layer = viewChild.required<ElementRef<HTMLElement>>('layer');
  private readonly band = viewChild.required<ElementRef<HTMLElement>>('band');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  protected readonly details = signal<Project | null>(null);
  protected readonly selection = new ProjectSelection(this.projects);
  protected readonly active = this.selection.active;
  /** Projeto do texto e da imagem: troca no meio da onda. */
  protected readonly shown = signal(0);
  /** Imagem do projeto. A primeira é a capa. */
  protected readonly screen = linkedSignal({ source: this.shown, computation: () => 0 });

  /** A cor da faixa já está atrás dos efeitos da seção. */
  protected readonly placed = signal(false);
  protected readonly brand = computed(() => this.colorsOf(this.shown()));

  /** Largura do nome em `em`: com ela, o CSS calcula o maior tamanho de letra que cabe na faixa. */
  private readonly measure = signal((text: string) => text.length * LETTER_EM);
  protected readonly names = computed(() => {
    const measure = this.measure();
    return this.projects().map((project) => {
      const name = this.i18n.text(project.name);
      const lastSpace = name.lastIndexOf(' ');
      const lines =
        name.length > LONG_NAME && lastSpace > 0
          ? [name.slice(0, lastSpace), name.slice(lastSpace + 1)]
          : [name];
      return {
        lines,
        width: measure(name),
        splitWidth: Math.max(...lines.map(measure)),
        hasDescender: /[gjpqyç]/.test(name),
      };
    });
  });

  // Ausente sem as APIs de medição (ex.: testes em jsdom): a faixa fica lisa, só com a cor.
  private mesh?: BrandMesh;

  constructor() {
    effect((onCleanup) => {
      const active = this.active();
      untracked(() => {
        if (!this.selection.changed()) return;
        const animated = !!this.mesh && !this.reducedMotion();
        const direction = this.selection.backwards() ? -1 : 1;
        this.mesh?.show(this.colorsOf(active), animated ? direction : 0);
        if (!animated) {
          this.shown.set(active);
          return;
        }
        const timer = setTimeout(() => this.shown.set(active), SWAP_MS);
        onCleanup(() => clearTimeout(timer));
      });
    });
    effect(() => {
      this.theme();
      untracked(() => this.mesh?.show(this.colorsOf(this.active()), 0));
    });
    if (this.window.ResizeObserver) this.setUp(inject(DestroyRef));
  }

  protected nextScreen(): void {
    const { length } = this.projects()[this.shown()].images;
    this.screen.update((index) => (index + 1) % length);
  }

  protected onSwipe(event: PointerEvent): void {
    if (event.pointerType === 'mouse') return;
    startDrag(this.window, event, {
      move: () => undefined,
      end: (dx) => {
        if (Math.abs(dx) >= SWIPE_PX) this.selection.step(dx < 0 ? 1 : -1);
      },
    });
  }

  private colorsOf(index: number) {
    return extrasOf(this.projects()[index]).brand[this.theme()];
  }

  private setUp(destroyRef: DestroyRef): void {
    let layer: HTMLElement | undefined;
    let width = 0;
    let height = 0;
    const resize = new this.window.ResizeObserver(() => {
      const band = this.band().nativeElement;
      layer?.style.setProperty('--band-top', `${topWithin(band, band.closest('.container'))}px`);
      layer?.style.setProperty('--band-height', `${band.offsetHeight}px`);
      this.placed.set(true);
      if (band.clientWidth === width && band.clientHeight === height) return;
      width = band.clientWidth;
      height = band.clientHeight;
      this.mesh?.resize(width, height, this.phone() ? PHONE_SIDE : DESKTOP_SIDE);
    });
    afterNextRender(() => {
      const band = this.band().nativeElement;
      const container = band.closest('.container');
      this.mesh = new BrandMesh(this.window, this.canvas().nativeElement, this.brand());
      layer = this.layer().nativeElement;
      container?.before(layer);
      resize.observe(band);
      // O texto acima da faixa também muda de altura (idioma, largura da tela).
      if (container) resize.observe(container);
      void this.measureNames();
    });
    destroyRef.onDestroy(() => {
      resize.disconnect();
      this.mesh?.destroy();
      // Fora do lugar de origem, o Angular não a remove junto com o componente.
      layer?.remove();
    });
  }

  private async measureNames(): Promise<void> {
    const family = this.window.getComputedStyle(this.band().nativeElement).fontFamily;
    const font = `800 100px ${family}`;
    await this.document.fonts?.load(font).catch(() => undefined);
    const context = this.document.createElement('canvas').getContext('2d');
    if (!context) return;
    context.font = font;
    this.measure.set((text) => context.measureText(text).width / 100 + text.length * NAME_SPACING_EM);
  }
}

/** Distância do topo de `element` ao de `ancestor`, sem contar transformações (a seção encolhe ao sair da tela). */
function topWithin(element: HTMLElement, ancestor: Element | null): number {
  let top = 0;
  let current: Element | null = element;
  while (current instanceof HTMLElement && current !== ancestor && ancestor?.contains(current)) {
    top += current.offsetTop;
    current = current.offsetParent;
  }
  return current === ancestor ? top : top - ((ancestor as HTMLElement | null)?.offsetTop ?? 0);
}
