/**
 * Véu de tule com borda de renda em festonê, desenhado em WebGL puro (sem bibliotecas, decisão
 * da especificação da landing). Uma malha, um shader, um draw call.
 * - Vértice: ondas de vento + empurrão do cursor; normal por diferenças finitas.
 * - Fragmento: recorte em forma de mantilha, tule com trama fina, renda floral procedural na borda.
 */

import type { VeilPose } from "@/lib/landing/sequence";

export type VeilQuality = "high" | "low";

export type VeilController = {
  setPose(pose: VeilPose): void;
  /** cursor em coordenadas normalizadas -1..1 (x direita, y cima) */
  setPointer(x: number, y: number, strength: number): void;
  resize(width: number, height: number, dpr: number): void;
  start(): void;
  stop(): void;
  dispose(): void;
};

const VERT = `
precision highp float;
attribute vec2 aUv;
uniform mat4 uProj;
uniform mat4 uView;
uniform float uTime;
uniform float uWind;
uniform vec3 uPointer;
varying vec2 vPos;
varying vec3 vNormal;
varying float vDepth;

const float W = 1.6;
const float H = 1.9;

float disp(vec2 p) {
  float t = uTime;
  float hang = clamp((H * 0.5 - p.y) / H, 0.0, 1.0);
  float amp = (0.25 + 0.75 * hang) * uWind;
  float z = 0.045 * sin(p.x * 2.6 + t * 1.05)
          + 0.035 * sin(p.y * 3.4 - t * 1.35)
          + 0.020 * sin((p.x + p.y) * 6.2 + t * 2.1)
          + 0.012 * sin(p.x * 11.0 - t * 2.7);
  z *= amp;
  // dobras verticais do caimento, que balançam devagar
  float fold = (0.055 * sin(p.x * 9.0 + sin(p.y * 2.0 + t * 0.7) * 1.6) + 0.03 * sin(p.x * 4.0 - t * 0.5)) * hang * hang;
  vec2 d = p - uPointer.xy;
  float push = uPointer.z * 0.22 * exp(-dot(d, d) * 5.0);
  return z + fold - push;
}

void main() {
  vec2 p = vec2((aUv.x - 0.5) * W, (aUv.y - 0.5) * H);
  float e = 0.01;
  float z = disp(p);
  float zx = disp(p + vec2(e, 0.0));
  float zy = disp(p + vec2(0.0, e));
  vec3 n = normalize(cross(vec3(e, 0.0, zx - z), vec3(0.0, e, zy - z)));
  vec4 world = uView * vec4(p, z, 1.0);
  vNormal = normalize((uView * vec4(n, 0.0)).xyz);
  vPos = p;
  vDepth = z;
  gl_Position = uProj * world;
}
`;

const FRAG = `
precision highp float;
uniform float uOpacity;
varying vec2 vPos;
varying vec3 vNormal;
varying float vDepth;

const float W = 1.6;
const float H = 1.9;
const float PI = 3.14159265;
const float CAP = 0.42;     // raio do topo arredondado (sobre a cabeça)
const float HEM = 0.80;     // meia largura na barra

// meia largura em forma de sino: topo em arco, abrindo até a barra
float halfWidth(float y) {
  float yc = H * 0.5 - CAP;
  if (y > yc) {
    float dy = y - yc;
    return sqrt(max(CAP * CAP - dy * dy, 0.0));
  }
  float t = clamp((yc - y) / (yc + H * 0.5), 0.0, 1.0);
  return CAP + (HEM - CAP) * (1.0 - pow(1.0 - t, 1.6));
}

// distância aproximada até a borda (positivo = dentro), parâmetro ao longo dela e lado (0 laterais, 1 barra)
vec3 shape(vec2 p) {
  float hw = halfWidth(p.y);
  float side = (hw - abs(p.x)) * 0.92;
  float bottomY = -H * 0.5 + 0.12 * (1.0 - pow(p.x / HEM, 2.0));
  float bottom = p.y - bottomY;
  float isBottom = step(bottom, side);
  float d = min(side, bottom);
  float along = mix((H * 0.5 - p.y) + abs(p.x) * 0.35, 2.4 + p.x, isBottom);
  // festonê: arcos grandes com picôs pequenos
  float sc = abs(sin(along * PI * 7.0));
  float pico = 0.5 + 0.5 * cos(along * PI * 42.0);
  return vec3(d - 0.022 * (1.0 - sc) - 0.004 * pico, along, isBottom);
}

float stroke(float v, float w) { return smoothstep(w, w * 0.35, abs(v)); }

// flor de guipure: pétalas contornadas com miolo vazado
float flower(vec2 q, float k) {
  float r = length(q);
  float a = atan(q.y, q.x);
  float petal = 0.26 + 0.10 * cos(a * k);
  float outline = stroke(r - petal, 0.035);
  float inner = stroke(r - petal * 0.55, 0.025);
  float fill = smoothstep(petal, petal - 0.04, r) * 0.38;
  float eye = stroke(r - 0.06, 0.02) + smoothstep(0.03, 0.0, r);
  return clamp(max(max(outline, inner), max(fill, eye)), 0.0, 1.0);
}

// folha: elipse girada com nervura
float leaf(vec2 q, float ang) {
  float c = cos(ang), s = sin(ang);
  q = vec2(c * q.x + s * q.y, -s * q.x + c * q.y);
  float e = length(q / vec2(0.30, 0.12)) - 1.0;
  float outline = stroke(e, 0.18);
  float vein = stroke(q.y, 0.012) * step(abs(q.x), 0.26);
  float fill = smoothstep(0.0, -0.3, e) * 0.3;
  return max(max(outline, vein), fill);
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }

void main() {
  vec3 sh = shape(vPos);
  float d = sh.x;
  if (d < -0.002) discard;
  float edge = smoothstep(-0.002, 0.004, d);

  // tule: trama hexagonal fina; levemente mais denso nas dobras (iluminação faz o resto)
  vec2 g = vPos * vec2(110.0, 95.0);
  vec2 gv = abs(fract(g + vec2(0.5 * floor(mod(g.y, 2.0)), 0.0)) - 0.5);
  float mesh = smoothstep(0.40, 0.5, max(gv.x, gv.y));
  float alpha = 0.30 + 0.05 * mesh;

  // renda larga junto à borda
  float band = 0.25;
  if (d < band) {
    float across = d / band;                      // 0 na borda, 1 por dentro
    float along = sh.y;
    float cellLen = 1.0 / 7.0;                    // um motivo por arco do festonê
    float idx = floor(along / cellLen);
    // coordenadas isotrópicas: meia célula = 0,5
    vec2 q = vec2(fract(along / cellLen) - 0.5, (across - 0.46) * band / cellLen);
    float big = mod(idx, 2.0);
    float f = flower(q * mix(0.95, 0.78, big), mix(5.0, 6.0, big));
    // botões pequenos entre as flores e uma folha deitada sob cada flor grande
    float b1 = flower((q - vec2(0.5, 0.42)) * 2.1, 4.0);
    float b2 = flower((q - vec2(0.5, -0.40)) * 2.4, 4.0);
    float l3 = leaf((q - vec2(0.0, -0.52)) * 1.4, 0.0) * big;
    // trama vazada (rede em losango) que segura os motivos
    vec2 net = abs(fract(vec2(along * 46.0 + across * 9.0, along * 46.0 - across * 9.0)) - 0.5);
    float netLines = smoothstep(0.40, 0.5, max(net.x, net.y)) * 0.55;
    // cordão da borda e cordão interno ondulado
    float rimCord = stroke(across - 0.05, 0.05);
    float vine = stroke(across - (0.84 + 0.07 * abs(sin(along * PI * 7.0 + PI * 0.5))), 0.03);
    float lace = max(max(f, max(b1, max(b2, l3))), max(max(rimCord, vine), netLines));
    // borda interna recortada acompanhando os motivos, como renda aplicada sobre o tule
    float innerEdge = 0.86 + 0.07 * abs(sin(along * PI * 7.0 + PI * 0.5));
    float fadeIn = smoothstep(innerEdge + 0.03, innerEdge - 0.01, across);
    alpha = mix(alpha, 0.10 + 0.88 * lace, fadeIn);
  }

  // luz: difusa suave, brilho de cetim, contorno e um pouco de grão
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 l = normalize(vec3(-0.45, 0.65, 0.85));
  float diff = 0.38 + 0.62 * max(dot(n, l), 0.0);
  float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 18.0) * 0.45;
  float rimLight = pow(1.0 - abs(n.z), 1.6) * 0.45;
  float grain = (hash(floor(vPos * 400.0)) - 0.5) * 0.04;
  vec3 color = vec3(0.99, 0.98, 0.96) * diff + vec3(spec) + vec3(rimLight * 0.9) + grain + vDepth * 0.6;
  float a = clamp(alpha * (0.85 + rimLight * 0.6 + spec * 0.4), 0.0, 1.0);

  float outA = a * edge * uOpacity;
  gl_FragColor = vec4(color * outA, outA);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("WebGL: shader indisponível");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`WebGL: erro no shader: ${log}`);
  }
  return sh;
}

function perspective(fovY: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovY / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect,
    0,
    0,
    0,
    0,
    f,
    0,
    0,
    0,
    0,
    (far + near) * nf,
    -1,
    0,
    0,
    2 * far * near * nf,
    0,
  ]);
}

/** Matriz de modelo-vista: R = Rx(tilt)·Ry(turn), escala e translação (offsetY > 0 sobe o véu). Coluna-maior. */
export function viewMatrix(
  scale: number,
  turn: number,
  tiltX: number,
  offsetY: number,
  distance: number,
): Float32Array {
  const cy = Math.cos(turn);
  const sy = Math.sin(turn);
  const cx = Math.cos(tiltX);
  const sx = Math.sin(tiltX);
  // R = Rx(tilt) * Ry(turn), depois escala e translação
  const m = [
    cy * scale,
    sx * sy * scale,
    -cx * sy * scale,
    0,
    0,
    cx * scale,
    sx * scale,
    0,
    sy * scale,
    -sx * cy * scale,
    cx * cy * scale,
    0,
    0,
    offsetY * scale,
    -distance,
    1,
  ];
  return new Float32Array(m);
}

/** Meia altura visível a 3,4 de distância com campo de visão de 0,62 rad. */
const HALF_VIEW = Math.tan(0.31) * 3.4;

export function createVeil(canvas: HTMLCanvasElement, quality: VeilQuality): VeilController {
  const gl = (canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true }) ??
    canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
  if (!gl) throw new Error("WebGL indisponível");

  const program = gl.createProgram();
  if (!program) throw new Error("WebGL: programa indisponível");
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("WebGL: falha ao ligar o programa");
  gl.useProgram(program);

  // malha: grade de (n+1)×(n+1) vértices em UV
  const n = quality === "high" ? 140 : 70;
  const uvs = new Float32Array((n + 1) * (n + 1) * 2);
  for (let j = 0, k = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      uvs[k++] = i / n;
      uvs[k++] = j / n;
    }
  const indices = new Uint16Array(n * n * 6);
  for (let j = 0, k = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i;
      const b = a + 1;
      const c = a + n + 1;
      const d = c + 1;
      indices.set([a, b, c, b, d, c], k);
      k += 6;
    }
  const uvBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
  const idxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  const aUv = gl.getAttribLocation(program, "aUv");
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uProj = u("uProj");
  const uView = u("uView");
  const uTime = u("uTime");
  const uWind = u("uWind");
  const uPointer = u("uPointer");
  const uOpacity = u("uOpacity");

  gl.enable(gl.BLEND);
  // saída pré-multiplicada (cor × alfa): o navegador compõe o canvas sem multiplicar de novo
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  let pose: VeilPose = { scale: 1, offsetY: 0, wind: 1, turn: 0, opacity: 1 };
  const pointer = { x: 0, y: 0, s: 0, tx: 0, ty: 0, ts: 0 };
  let aspect = 1;
  let raf = 0;
  let running = false;
  let last = performance.now();
  let time = 0;

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    const k = 1 - Math.exp(-6 * dt);
    pointer.x += (pointer.tx - pointer.x) * k;
    pointer.y += (pointer.ty - pointer.y) * k;
    pointer.s += (pointer.ts - pointer.s) * k;

    gl.clear(gl.COLOR_BUFFER_BIT);
    // a mantilha cabe na menor dimensão da tela
    const fit = aspect < 1 ? aspect * 0.95 : 1;
    // tela em pé: sobe o véu para o texto do topo da página ficar abaixo dele (some com o zoom na renda)
    const lift = aspect < 1 ? 0.6 * Math.max(0, 1 - (pose.scale - 1) / 1.2) : 0;
    const offsetY = pose.offsetY + lift;
    const sway = Math.sin(time * 0.4) * 0.12 + pointer.x * 0.25 * pointer.s;
    gl.uniformMatrix4fv(uProj, false, perspective(0.62, aspect, 0.1, 20));
    gl.uniformMatrix4fv(
      uView,
      false,
      viewMatrix(pose.scale * fit, pose.turn + sway, -0.08 + pointer.y * 0.12 * pointer.s, offsetY, 3.4),
    );
    gl.uniform1f(uTime, time);
    gl.uniform1f(uWind, pose.wind);
    // cursor em coordenadas do véu (aproximação suficiente para o empurrão)
    const s = pose.scale * fit;
    gl.uniform3f(
      uPointer,
      (pointer.x * HALF_VIEW * aspect) / s,
      (pointer.y * HALF_VIEW) / s - offsetY,
      pointer.s,
    );
    gl.uniform1f(uOpacity, pose.opacity);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    if (running) raf = requestAnimationFrame(frame);
  };

  return {
    setPose(next) {
      pose = next;
    },
    setPointer(x, y, strength) {
      pointer.tx = x;
      pointer.ty = y;
      pointer.ts = strength;
    },
    resize(width, height, dpr) {
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      aspect = width / Math.max(1, height);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      gl.deleteBuffer(uvBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
