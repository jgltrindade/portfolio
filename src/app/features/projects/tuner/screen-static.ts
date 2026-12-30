import { Tuning } from './tuning';

const VERTEX = `#version 300 es
in vec2 corner;
out vec2 uv;
void main() {
  uv = vec2(corner.x, 1. - corner.y);
  gl_Position = vec4(corner * 2. - 1., 0., 1.);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D from, to;
uniform float mixing, noise, time, rows;

float random(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  // Malha de triângulos: a célula inclinada, a metade de cima ou de baixo e a distância até a borda.
  vec2 p = uv * vec2(1.6, 1.) * rows;
  vec2 skewed = vec2(p.x - p.y * .57735, p.y * 1.1547);
  vec2 f = fract(skewed);
  bool upper = f.x + f.y > 1.;
  vec2 id = floor(skewed) + (upper ? .37 : 0.);
  float edge = upper ? min(min(1. - f.x, 1. - f.y), f.x + f.y - 1.) : min(min(f.x, f.y), 1. - f.x - f.y);

  float order = random(id);
  float shade = random(id + 7.3);
  float flicker = random(id + floor(time * 9.) * .13);

  // Cada triângulo mostra um pedaço fora do lugar de uma das duas telas, tingido de vinho.
  vec2 at = clamp(uv + (vec2(shade, random(id + 3.1)) - .5) * noise * noise * .42, .002, .998);
  vec3 tone = order < mixing ? texture(to, at).rgb : texture(from, at).rgb;
  float light = dot(tone, vec3(.3, .59, .11));
  vec3 wine = vec3(.62, .17, .27);
  tone = mix(tone, mix(wine * .35, wine * 1.35 + .12, light), noise * (.25 + .45 * shade));
  tone *= 1. - noise * .4 * flicker;

  float gap = noise * (.04 + .22 * order * flicker);
  float soft = fwidth(edge);
  float alpha = noise > 0. ? smoothstep(gap - soft, gap + soft, edge) : 1.;
  color = vec4(tone * alpha, alpha);
}`;

/** Linhas de triângulos na altura da tela. */
const ROWS = { small: 13, large: 19 };
const SMALL_PX = 480;
const MAX_PIXEL_RATIO = 2;
/** Texturas guardadas além de uma por projeto (as outras telas de cada um). */
const EXTRA_TEXTURES = 3;

/** Chiado da tela: a imagem de um projeto vira triângulos, e deles sai a do outro. */
export class ScreenStatic {
  private readonly gl: WebGL2RenderingContext | null;
  private readonly uniforms: Record<string, WebGLUniformLocation | null> = {};
  private readonly textures = new Map<string, WebGLTexture>();
  private readonly blank?: WebGLTexture;
  private rows = ROWS.large;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly window: Window,
    /** Imagens mantidas sempre prontas: a primeira de cada projeto. */
    private readonly covers: ReadonlySet<string>,
    private readonly onLoad: () => void,
  ) {
    this.gl = canvas.getContext('webgl2');
    if (!this.gl || !this.setUp(this.gl)) {
      this.gl = null;
      return;
    }
    this.blank = this.createTexture(new ImageData(new Uint8ClampedArray([74, 26, 40, 255]), 1, 1));
    covers.forEach((src) => this.load(src));
  }

  /** Sem WebGL, a troca de imagem é feita só com transparência. */
  get available(): boolean {
    return !!this.gl && !this.gl.isContextLost();
  }

  resize(): void {
    const ratio = Math.min(MAX_PIXEL_RATIO, this.window.devicePixelRatio);
    const { clientWidth: width, clientHeight: height } = this.canvas;
    this.rows = width < SMALL_PX ? ROWS.small : ROWS.large;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.gl?.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  load(src: string): void {
    if (!this.gl || this.textures.has(src)) return;
    const image = new Image();
    image.src = src;
    image.decode().then(
      () => {
        if (!this.available || this.textures.has(src)) return;
        this.textures.set(src, this.createTexture(image));
        this.discardOld();
        this.onLoad();
      },
      () => undefined, // sem a imagem, o chiado sai da cor de fundo
    );
  }

  draw(from: string | undefined, to: string | undefined, { mix, noise }: Tuning, time: number): void {
    const gl = this.gl;
    if (!gl) return;
    const { uniforms } = this;
    [from, to].forEach((src, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, this.textures.get(src ?? '') ?? this.blank!);
    });
    gl.uniform1f(uniforms['mixing'], mix);
    gl.uniform1f(uniforms['noise'], noise);
    gl.uniform1f(uniforms['time'], (time / 1000) % 60);
    gl.uniform1f(uniforms['rows'], this.rows);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  destroy(): void {
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }

  private setUp(gl: WebGL2RenderingContext): boolean {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return false;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'corner');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const name of ['from', 'to', 'mixing', 'noise', 'time', 'rows']) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }
    gl.uniform1i(this.uniforms['from'], 0);
    gl.uniform1i(this.uniforms['to'], 1);
    return true;
  }

  private createTexture(source: TexImageSource): WebGLTexture {
    const gl = this.gl!;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return texture;
  }

  private discardOld(): void {
    const extra = [...this.textures.keys()].filter((src) => !this.covers.has(src));
    for (const src of extra.slice(0, -EXTRA_TEXTURES)) {
      this.gl!.deleteTexture(this.textures.get(src)!);
      this.textures.delete(src);
    }
  }
}
