import type { VeilPose } from "@/lib/landing/sequence";

/**
 * Véu a partir de uma foto, em WebGL puro (sem bibliotecas).
 * A foto fica parada; o shader move o tecido: o véu flutua, a barra balança com o vento,
 * o cursor empurra o tule e acende uma luz quente onde passa, e a rolagem gira e aproxima
 * a câmera da renda da barra.
 */
export type VeilController = {
  setPose(p: VeilPose): void;
  setPointer(x: number, y: number, strength: number): void;
  resize(width: number, height: number, dpr: number): void;
  start(): void;
  stop(): void;
  dispose(): void;
};

/** Proporção da foto (largura / altura) e altura máxima na tela; o `<img>` estático usa as mesmas medidas. */
export const PHOTO_ASPECT = 1122 / 1402;
export const PHOTO_MAX_VH = 0.78;
export const PHOTO_MAX_VW = 0.9;
export const PHOTO_PORTRAIT_TOP = 0.12;
/** Tela deitada: a foto fica à direita (o título fica à esquerda) e volta ao centro quando a câmera se aproxima. */
export const PHOTO_LANDSCAPE_X = 0.64;
/** Aproximação máxima da foto (a pose vai até 3,4; a foto perderia nitidez). */
export function photoScale(poseScale: number) {
  return 1 + (poseScale - 1) * 0.7;
}

/** Caixa da foto em pixels (centro e meia largura/altura), igual ao layout do `<img>`. */
export function photoBox(width: number, height: number) {
  const h = Math.min(PHOTO_MAX_VH * height, (PHOTO_MAX_VW * width) / PHOTO_ASPECT);
  const w = h * PHOTO_ASPECT;
  const portrait = width < height;
  const cy = portrait ? PHOTO_PORTRAIT_TOP * height + h / 2 : height / 2;
  const cx = portrait ? width / 2 : PHOTO_LANDSCAPE_X * width;
  return { cx, cy, hw: w / 2, hh: h / 2 };
}

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uTime;
uniform vec4 uBox;      // centro (px, y para baixo) e meia largura/altura
uniform float uScale;   // aproximação
uniform float uFocus;   // altura da foto que fica no centro (0 topo, 1 base)
uniform float uSquash;  // giro: estreita a foto na horizontal
uniform float uWind;
uniform float uOpacity;
uniform vec3 uPointer;  // px (y para baixo) e intensidade

vec2 toUv(vec2 px, vec2 c) {
  vec2 rel = (px - c) / (uBox.zw * 2.0);
  rel.x /= uSquash;
  return vec2(0.5, uFocus) + rel / uScale;
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float t = uTime;
  // flutuar: sobe e desce devagar
  vec2 c = uBox.xy + vec2(sin(t * 0.37) * uBox.z * 0.01, sin(t * 0.6) * uBox.w * 0.014);
  vec2 uv = toUv(frag, c);

  // vento: mais forte na barra, quase nada no capuz
  float hang = smoothstep(0.42, 1.0, uv.y);
  vec2 d = vec2(
    sin(uv.y * 13.0 - t * 1.5 + uv.x * 4.0) * 0.0045 + sin(uv.y * 31.0 - t * 2.4) * 0.0012,
    sin(uv.x * 9.0 + t * 1.1) * 0.0022
  ) * hang * uWind;

  // cursor empurra o tule em ondas
  vec2 pUv = toUv(uPointer.xy, c);
  vec2 dp = uv - pUv;
  float r2 = dot(dp, dp);
  float push = exp(-r2 * 70.0) * uPointer.z;
  d += (dp / (sqrt(r2) + 1e-4)) * push * 0.016 * (0.65 + 0.35 * sin(t * 3.0 - sqrt(r2) * 45.0));
  uv -= d;

  vec4 tex = texture2D(uTex, clamp(uv, 0.0, 1.0));
  float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));

  // luz quente que segue o cursor, mais forte no tecido claro
  float light = exp(-r2 * 7.0) * uPointer.z;
  vec3 col = tex.rgb * (1.0 + 0.5 * light * smoothstep(0.12, 0.7, lum));
  col += vec3(0.07, 0.045, 0.025) * light;

  // brilho que passa devagar pelo tecido
  float band = sin((uv.x * 0.7 + uv.y) * 7.0 - t * 0.45);
  col += smoothstep(0.9, 1.0, band) * 0.06 * smoothstep(0.35, 0.85, lum);

  // bordas da foto somem no fundo da página
  float edge = smoothstep(0.0, 0.2, uv.x) * smoothstep(1.0, 0.8, uv.x)
             * smoothstep(0.0, 0.16, uv.y) * smoothstep(1.0, 0.86, uv.y);
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  vec2 s = frag / uRes - 0.5;
  float screen = 1.0 - smoothstep(0.42, 0.75, length(s * vec2(1.0, 1.15)));
  float a = inside * edge * mix(1.0, screen, smoothstep(1.3, 2.4, uScale)) * uOpacity;
  gl_FragColor = vec4(col * a, a);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) throw new Error("shader");
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("imagem"));
    img.src = src;
  });
}

export async function createPhotoVeil(canvas: HTMLCanvasElement, src: string): Promise<VeilController> {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) throw new Error("webgl");
  const img = await loadImage(src);

  const prog = gl.createProgram();
  if (!prog) throw new Error("program");
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uRes = u("uRes");
  const uTime = u("uTime");
  const uBox = u("uBox");
  const uScale = u("uScale");
  const uFocus = u("uFocus");
  const uSquash = u("uSquash");
  const uWind = u("uWind");
  const uOpacity = u("uOpacity");
  const uPointer = u("uPointer");
  gl.uniform1i(u("uTex"), 0);
  gl.clearColor(0, 0, 0, 0);

  let width = 1;
  let height = 1;
  let dpr = 1;
  let pose: VeilPose = { scale: 1, offsetY: 0, wind: 1, turn: 0, opacity: 1 };
  const target = { x: 0, y: 0, s: 0 };
  const pointer = { x: 0, y: 0, s: 0 };
  let raf = 0;
  let last = 0;
  let time = 0;

  const draw = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    time += dt;
    const k = 1 - Math.exp(-dt * 6);
    pointer.x += (target.x - pointer.x) * k;
    pointer.y += (target.y - pointer.y) * k;
    pointer.s += (target.s - pointer.s) * k;

    const W = width * dpr;
    const H = height * dpr;
    const box = photoBox(W, H);
    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, W, H);
    gl.uniform1f(uTime, time);
    // ao aproximar, a foto vai para o centro da tela
    const zoom = Math.min(1, Math.max(0, (pose.scale - 1.15) / (3.4 - 1.15)));
    const cx = box.cx + (W / 2 - box.cx) * zoom;
    gl.uniform4f(uBox, cx, box.cy, box.hw, box.hh);
    gl.uniform1f(uScale, photoScale(pose.scale));
    gl.uniform1f(uFocus, 0.5 + pose.offsetY * 0.43);
    gl.uniform1f(uSquash, 1 - 0.16 * Math.sin(pose.turn));
    gl.uniform1f(uWind, pose.wind);
    gl.uniform1f(uOpacity, pose.opacity);
    gl.uniform3f(uPointer, ((pointer.x + 1) / 2) * W, ((1 - pointer.y) / 2) * H, pointer.s);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    raf = requestAnimationFrame(draw);
  };

  return {
    setPose(p) {
      pose = p;
    },
    setPointer(x, y, strength) {
      target.x = x;
      target.y = y;
      target.s = strength;
    },
    resize(w, h, ratio) {
      width = Math.max(1, w);
      height = Math.max(1, h);
      dpr = ratio;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    },
    start() {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(draw);
      }
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    dispose() {
      cancelAnimationFrame(raf);
      raf = 0;
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    },
  };
}
