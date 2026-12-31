import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { ThemeService } from '../../../core/services/theme.service';
import { Project } from '../../../models/project.model';
import { ProjectGallery } from '../../../shared/components/project-gallery/project-gallery';
import { clamp, shortestStep, wrap } from '../shared/circular';
import { startDrag } from '../shared/drag';
import { ProjectNav } from '../shared/project-nav';
import { ProjectSheet } from '../shared/project-sheet';
import { Dial } from './dial';
import { ScreenStatic } from './screen-static';
import { Spring } from '../shared/spring';
import { TextStatic } from './text-static';
import { tuningAt } from './tuning';

/** Um arraste (px) maior que este sempre muda de estação, mesmo sem passar da metade do caminho. */
const MIN_DRAG_PX = 45;
/** Quanto o impulso do gesto leva o mostrador adiante (ms de movimento). */
const THROW_MS = 130;

/**
 * Sintonia: um rádio em que cada projeto é uma estação. Fora dela, a tela e o texto viram chiado de triângulos
 * (screen-static.ts e text-static.ts) e, ao chegar, se formam de novo.
 *
 * Sintonizado, o projeto mostra a galeria de imagens do carrossel, que passa sozinha.
 * Navegação: arraste ou clique no mostrador, setas, triângulos e teclado (← →).
 */
@Component({
  selector: 'app-project-tuner',
  imports: [ProjectGallery, ProjectNav, ProjectSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './project-tuner.scss',
  host: {
    '(keydown.arrowleft)': 'step(-1)',
    '(keydown.arrowright)': 'step(1)',
  },
  template: `
    @let t = i18n.t().projects.preview;
    <div class="tuner" role="region" [attr.aria-label]="t.label">
      <!-- O mostrador é para o mouse e o toque; os botões abaixo fazem o mesmo. -->
      <div class="dial" aria-hidden="true" (pointerdown)="onDialDown($event)" (click)="onDialClick($event)">
        <canvas #dialCanvas></canvas>
        <span class="dial__needle"></span>
      </div>

      <div class="tuner__body">
        <div class="tuner__side">
          <div class="screen">
            <canvas #screenCanvas class="screen__image" aria-hidden="true"></canvas>
            <app-project-gallery #gallery class="is-fill" [autoplay]="!detuned()" [images]="projects()[shown()].images" />
            <canvas #captionCanvas class="screen__caption" aria-hidden="true"></canvas>
          </div>
          <app-project-nav [projects]="projects()" [active]="active()" (step)="step($event)" (choose)="choose($event)" />
        </div>

        <div class="tuner__sheets">
          @for (project of projects(); track project.id; let i = $index) {
            <app-project-sheet #sheet [project]="project" [active]="i === shown()" />
          }
          <canvas #textCanvas aria-hidden="true"></canvas>
        </div>
      </div>

      <p class="visually-hidden" aria-live="polite">{{ announcement() }}</p>
    </div>
  `,
})
export class ProjectTuner {
  protected readonly i18n = inject(LanguageService);

  readonly projects = input.required<Project[]>();

  private readonly theme = inject(ThemeService).theme;
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView as Window & typeof globalThis;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly dialCanvas = viewChild.required<ElementRef<HTMLCanvasElement>>('dialCanvas');
  private readonly screenCanvas = viewChild.required<ElementRef<HTMLCanvasElement>>('screenCanvas');
  private readonly captionCanvas = viewChild.required<ElementRef<HTMLCanvasElement>>('captionCanvas');
  private readonly textCanvas = viewChild.required<ElementRef<HTMLCanvasElement>>('textCanvas');
  private readonly gallery = viewChild.required<ProjectGallery>('gallery');
  private readonly galleryElement = viewChild.required('gallery', { read: ElementRef<HTMLElement> });
  private readonly sheets = viewChildren('sheet', { read: ElementRef<HTMLElement> });

  /** Estação de destino, sem dar a volta (depois da última, a conta continua). */
  private readonly target = signal(0);
  protected readonly active = computed(() => wrap(this.target(), this.projects().length));
  /** Projeto na tela: o mais próximo da agulha, que muda durante o caminho. */
  protected readonly shown = signal(0);
  protected readonly detuned = signal(false);

  /** Anunciado aos leitores de tela só depois de uma troca (não no carregamento). */
  protected readonly interacted = signal(false);
  protected readonly announcement = computed(() => {
    if (!this.interacted()) return '';
    const list = this.projects();
    const { of } = this.i18n.t().projects.carousel;
    return `${this.active() + 1} ${of} ${list.length}: ${this.i18n.text(list[this.active()].name)}`;
  });

  // Ausentes sem as APIs de medição (ex.: testes em jsdom): a troca é direta, sem chiado.
  private dial?: Dial;
  private screen?: ScreenStatic;
  private text?: TextStatic;
  private caption?: TextStatic;
  private readonly spring = new Spring(
    this.window,
    (position) => this.render(position),
    () => !!this.dial && !this.prefersReducedMotion(),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.spring.stop());
    if (this.window.ResizeObserver) this.setUpCanvases();
  }

  protected step(delta: number): void {
    this.tuneTo(this.target() + delta);
  }

  protected choose(index: number): void {
    this.tuneTo(this.target() + shortestStep(this.active(), index, this.projects().length));
  }

  protected onDialDown(event: PointerEvent): void {
    const { dial, spring } = this;
    if (!dial) return;
    let start = 0;
    startDrag(this.window, event, {
      start: () => (start = spring.position),
      move: (dx) => spring.hold(start - dx / dial.unit),
      end: (dx, velocity) => {
        const station = Math.round(start);
        let target = Math.round(start - (dx + velocity * THROW_MS) / dial.unit);
        if (target === station && Math.abs(dx) > MIN_DRAG_PX) target -= Math.sign(dx);
        this.tuneTo(target);
      },
    });
  }

  protected onDialClick(event: MouseEvent): void {
    if (!this.dial) return;
    const rect = this.dialCanvas().nativeElement.getBoundingClientRect();
    const distance = event.clientX - rect.left - rect.width / 2;
    this.tuneTo(Math.round(this.spring.position + this.dial.stationsAt(distance)));
  }

  private tuneTo(target: number): void {
    if (target !== this.target()) {
      this.target.set(target);
      this.interacted.set(true);
    }
    this.spring.release(target);
  }

  /** Um quadro: mostrador, tela e texto na posição informada. */
  private render(position: number): void {
    const list = this.projects();
    this.shown.set(wrap(Math.round(position), list.length));
    this.dial?.draw(
      position,
      list.map(({ name }) => this.i18n.text(name)),
    );

    const tuning = tuningAt(position);
    // Com movimento reduzido, só o mostrador acompanha o arraste.
    if (!this.text || this.prefersReducedMotion()) tuning.noise = 0;
    const { noise } = tuning;
    this.detuned.set(noise > 0);
    this.fade(noise);
    if (!noise) {
      for (const text of [this.text, this.caption]) {
        text?.clear();
        text?.forget();
      }
      return;
    }

    const time = performance.now();
    const from = wrap(tuning.from, list.length);
    const to = wrap(tuning.to, list.length);
    this.screen?.draw(this.imageOf(from), this.imageOf(to), tuning, time);
    const sheets = this.sheets();
    this.text?.draw(sheets[from].nativeElement, sheets[to].nativeElement, tuning, time);
    const caption = this.galleryElement().nativeElement.querySelector('figcaption');
    if (caption) this.caption?.draw(caption, caption, tuning, time);
  }

  /**
   * As caixas e os ícones da ficha e os controles da galeria somem aos poucos.
   * Direto nos elementos, sem esperar o Angular: precisa mudar no mesmo quadro que os canvas.
   */
  private fade(noise: number): void {
    this.host.classList.toggle('is-detuned', noise > 0);
    this.galleryElement().nativeElement.style.opacity = noise ? `${clamp(1 - noise * 6)}` : '';
    this.sheets().forEach(({ nativeElement: sheet }, i) => {
      const opacity = i === this.shown() ? clamp(1 - noise * 1.4) : 0;
      sheet.style.opacity = noise ? `${opacity}` : '';
    });
  }

  /** Do projeto na tela, a imagem aberta na galeria; dos outros, a primeira. */
  private imageOf(index: number): string | undefined {
    const { images } = this.projects()[index];
    return images[index === this.shown() ? this.gallery().index() : 0]?.src;
  }

  private setUpCanvases(): void {
    const redraw = () => untracked(() => this.render(this.spring.position));
    const resize = new this.window.ResizeObserver(() => {
      this.dial?.refresh();
      this.screen?.resize();
      this.text?.resize();
      this.caption?.resize();
      redraw();
    });

    afterNextRender(() => {
      const covers = this.projects().flatMap(({ images }) => images.slice(0, 1).map(({ src }) => src));
      this.dial = new Dial(this.dialCanvas().nativeElement, this.window);
      this.screen = new ScreenStatic(this.screenCanvas().nativeElement, this.window, new Set(covers), redraw);
      this.text = new TextStatic(this.textCanvas().nativeElement, this.window);
      this.caption = new TextStatic(this.captionCanvas().nativeElement, this.window);
      resize.observe(this.dialCanvas().nativeElement);
      resize.observe(this.textCanvas().nativeElement);
      // Os nomes do mostrador são desenhados: esperam a fonte do site.
      void this.document.fonts?.ready.then(redraw);
    });
    afterRenderEffect(() => {
      this.theme();
      this.i18n.lang();
      this.dial?.refresh();
      this.text?.forget();
      this.caption?.forget();
      redraw();
    });
    // A imagem aberta na galeria já fica pronta para virar chiado, e a legenda dela é medida de novo.
    afterRenderEffect(() => {
      const image = this.projects()[this.shown()].images[this.gallery().index()];
      if (image) this.screen?.load(image.src);
      this.caption?.forget();
    });
    inject(DestroyRef).onDestroy(() => {
      resize.disconnect();
      this.screen?.destroy();
    });
  }

  private prefersReducedMotion(): boolean {
    return !!this.window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }
}
