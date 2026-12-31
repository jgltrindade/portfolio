const STIFFNESS = 46;
const DAMPING = 12.5;
/** Intervalo máximo entre quadros (s): depois de uma pausa, o movimento continua de onde estava. */
const MAX_FRAME_S = 0.034;

/** Valor que vai até o alvo como uma mola, a partir de onde está e com a velocidade que tem. */
export class Spring {
  /** Segurado pelo usuário: segue o dedo e continua gerando quadros, mesmo parado. */
  private held = false;
  private velocity = 0;
  private frame = 0;
  private lastTime = 0;

  constructor(
    private readonly window: Window,
    /** `velocity` em unidades por segundo; zero ao chegar ao alvo. */
    private readonly onChange: (position: number, velocity: number) => void,
    /** `false` leva direto ao alvo (movimento reduzido ou navegador sem as APIs). */
    private readonly animated: () => boolean,
    public position = 0,
    private goal = position,
  ) {}

  /** Segura na posição informada. */
  hold(position: number): void {
    this.held = true;
    this.goal = position;
    this.move();
  }

  /** Solta e vai até o alvo. */
  release(target: number): void {
    this.held = false;
    this.goal = target;
    this.move();
  }

  stop(): void {
    this.window.cancelAnimationFrame?.(this.frame);
    this.frame = 0;
  }

  private move(): void {
    if (!this.animated()) {
      this.stop();
      this.settle();
    } else if (!this.frame) {
      this.lastTime = 0;
      this.frame = this.window.requestAnimationFrame(this.tick);
    }
  }

  private settle(): void {
    this.position = this.goal;
    this.velocity = 0;
    this.onChange(this.position, this.velocity);
  }

  private readonly tick = (now: number): void => {
    this.frame = 0;
    const dt = this.lastTime ? Math.min(MAX_FRAME_S, (now - this.lastTime) / 1000) : 0.016;
    this.lastTime = now;
    if (this.held) {
      if (dt > 0) this.velocity += ((this.goal - this.position) / dt - this.velocity) * 0.5;
      this.position = this.goal;
    } else {
      // Dois passos por quadro: estável também em telas lentas.
      for (let i = 0; i < 2; i++) {
        this.velocity += (((this.goal - this.position) * STIFFNESS - this.velocity * DAMPING) * dt) / 2;
        this.position += (this.velocity * dt) / 2;
      }
      if (Math.abs(this.goal - this.position) < 0.0006 && Math.abs(this.velocity) < 0.004) {
        this.settle();
        return;
      }
    }
    this.onChange(this.position, this.velocity);
    this.frame = this.window.requestAnimationFrame(this.tick);
  };
}
