import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';

/** Raio da foto no sistema de coordenadas do SVG (viewBox de 500 unidades, centrado na foto). */
const PHOTO_RADIUS = 180;
/** Grupos por volta: cada um oscila no próprio ritmo, para os triângulos não pulsarem juntos. */
const FLOAT_GROUPS = 6;
const FILLS = ['accent', 'mid', 'fill'] as const;
const TURN = 2 * Math.PI;

interface Shard {
  path: string;
  tone: 'outline' | (typeof FILLS)[number];
  opacity: number;
}

interface FloatGroup {
  duration: string;
  delay: string;
  shards: Shard[];
}

interface Band {
  count: number;
  /** Distância mínima e máxima do centro do triângulo até a borda da foto. */
  distance: [number, number];
  size: [number, number];
}

/** Sorteio com semente fixa: o desenho é sempre o mesmo. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function createRing(bands: Band[], random: () => number, baseDuration: number, baseDelay: number): FloatGroup[] {
  const groups = Array.from({ length: FLOAT_GROUPS }, (_, j): FloatGroup => ({
    duration: `${(baseDuration + j * 0.37).toFixed(2)}s`,
    delay: `${(baseDelay - j * 1.3).toFixed(2)}s`,
    shards: [],
  }));

  for (const { count, distance, size } of bands) {
    for (let i = 0; i < count; i++) {
      const angle = ((i + random() * 0.7) / count) * TURN;
      const spread = random();
      const radius = PHOTO_RADIUS + distance[0] + spread * (distance[1] - distance[0]);
      const vertex = (size[0] + random() * (size[1] - size[0])) * 0.58;
      const tilt = random() * TURN;
      const points = [0, 1, 2].map((corner) => {
        const a = tilt + (corner * TURN) / 3;
        const x = radius * Math.cos(angle) + vertex * Math.cos(a);
        const y = radius * Math.sin(angle) + vertex * Math.sin(a);
        return `${x.toFixed(2)} ${y.toFixed(2)}`;
      });
      const outline = i % 4 === 3;
      groups[(i * 5 + Math.floor(i / FLOAT_GROUPS)) % FLOAT_GROUPS].shards.push({
        path: `M${points.join('L')}Z`,
        tone: outline ? 'outline' : FILLS[i % 3],
        opacity: outline ? 1 : +(1 - spread * 0.45).toFixed(2),
      });
    }
  }
  return groups;
}

const random = seededRandom(77);
/** A volta de dentro começa depois do anel da foto; a de fora tem triângulos menores e mais raros. */
const PORTRAIT_RINGS = [
  { name: 'inner', groups: createRing([{ count: 46, distance: [25, 32], size: [12, 21] }], random, 3.4, 0) },
  {
    name: 'outer',
    groups: createRing(
      [
        { count: 34, distance: [36, 50], size: [6, 14] },
        { count: 24, distance: [54, 68], size: [3, 7] },
      ],
      random,
      3.9,
      -0.8,
    ),
  },
];

const compactRandom = seededRandom(77);
/** Para o avatar do celular: menos triângulos e maiores, que no desenho do retrato teriam 2 a 3 px. */
const COMPACT_RINGS = [
  {
    name: 'inner',
    groups: createRing([{ count: 24, distance: [46, 52], size: [28, 42] }], compactRandom, 3.4, 0),
  },
  {
    name: 'outer',
    groups: createRing([{ count: 18, distance: [74, 92], size: [14, 24] }], compactRandom, 3.9, -0.8),
  },
];

/**
 * Moldura decorativa do retrato: triângulos que giram em torno do centro da foto e
 * se afastam e se aproximam dela de leve. Parada com "reduzir movimento" e fora da tela.
 */
@Component({
  selector: 'app-hero-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class.is-paused]': 'paused()', '[class.is-compact]': 'compact()' },
  styleUrl: './hero-frame.scss',
  template: `
    <svg viewBox="-250 -250 500 500" focusable="false">
      @for (ring of rings(); track ring.name) {
        <g [attr.class]="'spin spin--' + ring.name">
          @for (group of ring.groups; track $index) {
            <g class="float" [style.animation-duration]="group.duration" [style.animation-delay]="group.delay">
              @for (shard of group.shards; track $index) {
                <path [attr.d]="shard.path" [attr.class]="shard.tone" [attr.opacity]="shard.opacity" />
              }
            </g>
          }
        </g>
      }
    </svg>
  `,
})
export class HeroFrame {
  /** Pausa a animação (ex.: quando a foto não está visível). */
  readonly paused = input(false);
  /** Desenho para foto pequena (avatar do celular). */
  readonly compact = input(false, { transform: booleanAttribute });

  protected readonly rings = computed(() => (this.compact() ? COMPACT_RINGS : PORTRAIT_RINGS));
}
