import type { StageMetrics, SwipeFrameState } from '../types';
import { GLSL_FOOTER, GLSL_HEADER, VERTEX_SHADER } from './chunks';

interface UniformLocations {
  u_resolution: WebGLUniformLocation | null;
  u_halfLen: WebGLUniformLocation | null;
  u_pxSize: WebGLUniformLocation | null;
  u_progress: WebGLUniformLocation | null;
  u_maxProgress: WebGLUniformLocation | null;
  u_velocity: WebGLUniformLocation | null;
  u_inertia: WebGLUniformLocation | null;
  u_done: WebGLUniformLocation | null;
  u_doneElapsed: WebGLUniformLocation | null;
  u_time: WebGLUniformLocation | null;
  u_hover: WebGLUniformLocation | null;
  u_press: WebGLUniformLocation | null;
  u_pointerY: WebGLUniformLocation | null;
  u_labelTex: WebGLUniformLocation | null;
  u_doneTex: WebGLUniformLocation | null;
  u_emblemTex: WebGLUniformLocation | null;
}

interface CachedProgram {
  program: WebGLProgram;
  uniforms: UniformLocations;
}

/**
 * Singleton offscreen WebGL2 host shared across ALL tactile-swipe instances on a page.
 * Avoids the browser 16-WebGL-context limit so 20-100+ buttons render simultaneously
 * with zero context loss, while caching compiled WebGLPrograms per skin.
 */
class SharedWebGL2Host {
  public readonly canvas: HTMLCanvasElement;
  public readonly gl: WebGL2RenderingContext;
  public readonly vao: WebGLVertexArrayObject;
  private readonly programCache = new Map<string, CachedProgram>();

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 160;
    const gl = this.canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      throw new Error('WebGL2 is required to render tactile swipe shaders.');
    }
    this.gl = gl;

    const vao = gl.createVertexArray()!;
    const vbo = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    this.vao = vao;
  }

  public ensureCapacity(width: number, height: number): void {
    const nextW = Math.max(this.canvas.width, width);
    const nextH = Math.max(this.canvas.height, height);
    if (nextW !== this.canvas.width || nextH !== this.canvas.height) {
      this.canvas.width = nextW;
      this.canvas.height = nextH;
    }
  }

  public getOrCompileProgram(fragmentBody: string): CachedProgram {
    const existing = this.programCache.get(fragmentBody);
    if (existing) return existing;

    const gl = this.gl;
    const fullFrag = `${GLSL_HEADER}\n${fragmentBody}\n${GLSL_FOOTER}`;
    const vs = this.compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = this.compileShader(gl.FRAGMENT_SHADER, fullFrag);

    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, 'a_pos');
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog) ?? 'Unknown link error';
      gl.deleteProgram(prog);
      throw new Error(`Shader link failed:\n${log}`);
    }

    const cached: CachedProgram = {
      program: prog,
      uniforms: {
        u_resolution: gl.getUniformLocation(prog, 'u_resolution'),
        u_halfLen: gl.getUniformLocation(prog, 'u_halfLen'),
        u_pxSize: gl.getUniformLocation(prog, 'u_pxSize'),
        u_progress: gl.getUniformLocation(prog, 'u_progress'),
        u_maxProgress: gl.getUniformLocation(prog, 'u_maxProgress'),
        u_velocity: gl.getUniformLocation(prog, 'u_velocity'),
        u_inertia: gl.getUniformLocation(prog, 'u_inertia'),
        u_done: gl.getUniformLocation(prog, 'u_done'),
        u_doneElapsed: gl.getUniformLocation(prog, 'u_doneElapsed'),
        u_time: gl.getUniformLocation(prog, 'u_time'),
        u_hover: gl.getUniformLocation(prog, 'u_hover'),
        u_press: gl.getUniformLocation(prog, 'u_press'),
        u_pointerY: gl.getUniformLocation(prog, 'u_pointerY'),
        u_labelTex: gl.getUniformLocation(prog, 'u_labelTex'),
        u_doneTex: gl.getUniformLocation(prog, 'u_doneTex'),
        u_emblemTex: gl.getUniformLocation(prog, 'u_emblemTex'),
      },
    };
    this.programCache.set(fragmentBody, cached);
    return cached;
  }

  private compileShader(type: number, source: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader) ?? 'Unknown compile error';
      gl.deleteShader(shader);
      const numbered = source
        .split('\n')
        .map((line, i) => `${String(i + 1).padStart(3, ' ')}: ${line}`)
        .join('\n');
      console.error(numbered);
      throw new Error(`Shader compile error:\n${log}`);
    }
    return shader;
  }
}

let sharedHost: SharedWebGL2Host | null = null;
function getSharedHost(): SharedWebGL2Host {
  if (!sharedHost) {
    sharedHost = new SharedWebGL2Host();
  }
  return sharedHost;
}

/**
 * Per-button shader stage backed by a single shared offscreen WebGL2 context.
 * Blits rendered frames to the button's 2D display canvas via GPU-accelerated drawImage.
 */
export class ShaderStage {
  private readonly host: SharedWebGL2Host;
  private readonly displayCanvas: HTMLCanvasElement;
  private readonly displayCtx: CanvasRenderingContext2D;
  private cachedProg: CachedProgram | null = null;

  private readonly labelTex: WebGLTexture;
  private readonly doneTex: WebGLTexture;
  private readonly emblemTex: WebGLTexture;

  private dpr = 1;
  private cssWidth = 520;
  private cssHeight = 112;

  constructor(canvas: HTMLCanvasElement) {
    this.host = getSharedHost();
    this.displayCanvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D display context for ShaderStage');
    }
    this.displayCtx = ctx;

    this.labelTex = this.createEmptyTexture();
    this.doneTex = this.createEmptyTexture();
    this.emblemTex = this.createEmptyTexture();
  }

  private createEmptyTexture(): WebGLTexture {
    const gl = this.host.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 0])
    );
    return tex;
  }

  public setSkinShader(fragmentBody: string): void {
    this.cachedProg = this.host.getOrCompileProgram(fragmentBody);
  }

  public uploadTexture(slot: 'label' | 'done' | 'emblem', source: HTMLCanvasElement): void {
    const gl = this.host.gl;
    const tex = slot === 'label' ? this.labelTex : slot === 'done' ? this.doneTex : this.emblemTex;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  }

  public resize(cssWidth: number, cssHeight: number, dpr: number): StageMetrics {
    this.cssWidth = Math.max(200, cssWidth);
    this.cssHeight = Math.max(80, cssHeight);
    this.dpr = Math.min(2.5, Math.max(1, dpr));

    const pw = Math.round(this.cssWidth * this.dpr);
    const ph = Math.round(this.cssHeight * this.dpr);
    if (this.displayCanvas.width !== pw || this.displayCanvas.height !== ph) {
      this.displayCanvas.width = pw;
      this.displayCanvas.height = ph;
    }

    const pillRadiusPx = this.cssHeight * 0.305;
    const pillTotalHalfW = Math.max(pillRadiusPx * 2.4, this.cssWidth * 0.5 - pillRadiusPx * 0.72);
    const pillHalfLenPx = Math.max(pillRadiusPx * 1.4, pillTotalHalfW - pillRadiusPx);

    return {
      width: this.cssWidth,
      height: this.cssHeight,
      pillRadiusPx,
      pillHalfLenPx,
      halfLen: pillHalfLenPx / pillRadiusPx,
      centerX: this.cssWidth * 0.5,
      centerY: this.cssHeight * 0.5,
    };
  }

  public render(state: SwipeFrameState, metrics: StageMetrics): void {
    if (!this.cachedProg) return;
    const w = this.displayCanvas.width;
    const h = this.displayCanvas.height;
    if (w < 1 || h < 1) return;

    this.host.ensureCapacity(w, h);
    const gl = this.host.gl;
    const { program, uniforms: u } = this.cachedProg;

    gl.enable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, w, h);
    gl.scissor(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.bindVertexArray(this.host.vao);

    const pillRadiusDevicePx = h * 0.305;
    gl.uniform2f(u.u_resolution, w, h);
    gl.uniform1f(u.u_halfLen, metrics.halfLen);
    gl.uniform1f(u.u_pxSize, 1.0 / Math.max(1.0, pillRadiusDevicePx));
    gl.uniform1f(u.u_progress, state.progress);
    gl.uniform1f(u.u_maxProgress, state.maxProgress);
    gl.uniform1f(u.u_velocity, state.velocity);
    gl.uniform1f(u.u_inertia, state.inertia);
    gl.uniform1f(u.u_done, state.done ? 1.0 : 0.0);
    gl.uniform1f(u.u_doneElapsed, state.doneElapsed);
    gl.uniform1f(u.u_time, state.time);
    gl.uniform1f(u.u_hover, state.hover);
    gl.uniform1f(u.u_press, state.press);
    gl.uniform1f(u.u_pointerY, state.pointerY);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.labelTex);
    gl.uniform1i(u.u_labelTex, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.doneTex);
    gl.uniform1i(u.u_doneTex, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.emblemTex);
    gl.uniform1i(u.u_emblemTex, 2);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindVertexArray(null);
    gl.disable(gl.SCISSOR_TEST);

    // Blit WebGL bottom-left viewport (0, hostH - h, w, h) onto button's 2D canvas
    const srcY = this.host.canvas.height - h;
    this.displayCtx.clearRect(0, 0, w, h);
    this.displayCtx.drawImage(this.host.canvas, 0, srcY, w, h, 0, 0, w, h);
  }

  public destroy(): void {
    const gl = this.host.gl;
    gl.deleteTexture(this.labelTex);
    gl.deleteTexture(this.doneTex);
    gl.deleteTexture(this.emblemTex);
  }
}
