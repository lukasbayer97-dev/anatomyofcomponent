"use client";

import * as React from "react";

/*
 * Glass cube: a 2×2×2 cube of clear glass standing on its corner, lit from inside by soft coloured light, its
 * halves turning now and then. Adapted from the "Glass Cube" component on 21st.dev (see README, Credits): the
 * pedestal, floor, studio room and camera controls are gone; what is left is the cube itself, ray traced in one
 * WebGL 2 shader and drawn on a transparent canvas, so the page's own colour shows through the glass.
 *
 * One renderer draws up to MAX_CLUSTERS cubes at once (the story multiplies the cube chapter by chapter). Each
 * cluster has a place on screen (CSS pixels), a size, its own orientation and its own turning half. A second
 * pass smooths only the pixels on edges. Decorative everywhere it is used: callers mark it aria-hidden.
 */

export type Vec3 = [number, number, number];
export const MAX_CLUSTERS = 16;
/** How far a cluster reaches from its centre, in its own units (a cube cell is 0.96 apart). */
export const CLUSTER_REACH = 1.62;

export interface Cluster {
  /** Centre in CSS pixels from the top left of the canvas; z towards the viewer. */
  x: number;
  y: number;
  z: number;
  /** CSS pixels per cube unit (one small cube is 0.9 units). 0 hides the cluster. */
  scale: number;
  /** Column-major 3×3 rotation. */
  orient: Float32Array;
  /** The turning half: [axis 0..2 or -1 for none, side ±1, angle]. */
  move: Vec3;
}

export interface Look {
  /** The light inside, bottom corner to top, linear 0..1 RGB. */
  light: [Vec3, Vec3, Vec3, Vec3];
  glass: Vec3;
  /** Brightness of the light inside. */
  glow: number;
  /** 0 frosted, 1 clear. */
  clarity: number;
  /** The page colour behind the cube, which frosted glass shows softened instead of letting it through. */
  back?: Vec3;
  /** How much of the light through the glass is frosted (0 clear, 1 fully frosted). */
  frost?: number;
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Shaders                                                                                                            */
/* ------------------------------------------------------------------------------------------------------------------ */

const VERTEX = /* glsl */ `#version 300 es
out vec2 vUv;
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = corner;
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}
`;

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp int;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uSize;
uniform float uFocal;
uniform int uCount;
uniform vec4 uPos[${MAX_CLUSTERS}];
uniform mat3 uOri[${MAX_CLUSTERS}];
uniform vec3 uMv[${MAX_CLUSTERS}];
uniform vec3 uGlowColors[8];
uniform float uGlowSize;
uniform vec3 uGlass;
uniform float uMilk;
uniform vec3 uLight;
uniform vec3 uBack;
uniform float uFrost;
uniform int uPass;
uniform sampler2D uDrawn;

const float PITCH = 0.96;
const float HALF = 0.45;
const float ROUND = 0.04;
const float REACH = 1.59;
const float IOR = 1.5;

// the cluster being traced
vec3 gMove;
mat3 gOri;

vec3 turnAround(vec3 p, int axis, float angle) {
  float c = cos(angle), s = sin(angle);
  if (axis == 0) return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
  if (axis == 1) return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
  return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z);
}

float roundedBox(vec3 p) {
  vec3 q = abs(p) - vec3(HALF - ROUND);
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - ROUND;
}

vec3 boxNormal(vec3 p) {
  vec3 q = abs(p) - vec3(HALF - ROUND);
  vec3 m = max(q, 0.0);
  if (dot(m, m) > 1e-12) return normalize(m) * sign(p);
  if (q.x > q.y && q.x > q.z) return vec3(sign(p.x), 0.0, 0.0);
  return q.y > q.z ? vec3(0.0, sign(p.y), 0.0) : vec3(0.0, 0.0, sign(p.z));
}

vec3 halfCell(vec3 q) {
  return vec3(q.x < 0.0 ? -0.5 : 0.5, q.y < 0.0 ? -0.5 : 0.5, q.z < 0.0 ? -0.5 : 0.5);
}

vec3 ownFrame(vec3 q, out bool turned) {
  int axis = int(gMove.x + 0.5);
  bool moving = gMove.x > -0.5;
  vec3 cell = halfCell(q);
  if (moving) cell[axis] = -0.5 * gMove.y;
  vec3 local = q - cell * PITCH;
  turned = false;
  if (moving) {
    vec3 r = turnAround(q, axis, -gMove.z);
    vec3 c = halfCell(r);
    c[axis] = 0.5 * gMove.y;
    vec3 other = r - c * PITCH;
    if (roundedBox(other) < roundedBox(local)) {
      local = other;
      turned = true;
    }
  }
  return local;
}

vec3 ownToCube(vec3 v, bool turned) {
  return turned ? turnAround(v, int(gMove.x + 0.5), gMove.z) : v;
}

float boxExit(vec3 l, vec3 d) {
  vec3 side = vec3(d.x < 0.0 ? -1.0 : 1.0, d.y < 0.0 ? -1.0 : 1.0, d.z < 0.0 ? -1.0 : 1.0);
  vec3 t = (HALF - l * side) / max(abs(d), vec3(1e-6));
  return max(min(t.x, min(t.y, t.z)), 0.0);
}

float enterCube(vec3 o, vec3 d) {
  vec3 side = vec3(d.x < 0.0 ? -1.0 : 1.0, d.y < 0.0 ? -1.0 : 1.0, d.z < 0.0 ? -1.0 : 1.0);
  vec3 slow = max(abs(d), vec3(1e-6));
  vec3 near = (-HALF - o * side) / slow;
  vec3 far = (HALF - o * side) / slow;
  float enter = max(near.x, max(near.y, near.z));
  float leave = min(far.x, min(far.y, far.z));
  if (enter > leave || enter <= 0.0) return -1.0;
  vec3 p = abs(o + d * enter) - (HALF - ROUND);
  if ((p.x > 0.0 ? 1 : 0) + (p.y > 0.0 ? 1 : 0) + (p.z > 0.0 ? 1 : 0) < 2) return enter;
  float t = enter;
  for (int i = 0; i < 8; i++) {
    float s = roundedBox(o + d * t);
    if (s < 0.0002) return t;
    t += s;
    if (t > leave) return -1.0;
  }
  return t;
}

float hitCube(vec3 o, vec3 d) {
  int axis = int(gMove.x + 0.5);
  bool moving = gMove.x > -0.5;
  vec3 turnedO = moving ? turnAround(o, axis, -gMove.z) : o;
  vec3 turnedD = moving ? turnAround(d, axis, -gMove.z) : d;
  float best = 1e9;
  for (int i = 0; i < 8; i++) {
    vec3 cell = vec3(float(i / 4), float((i / 2) % 2), float(i % 2)) - 0.5;
    bool turning = moving && cell[axis] * gMove.y > 0.0;
    float t = enterCube((turning ? turnedO : o) - cell * PITCH, turning ? turnedD : d);
    if (t > 0.0 && t < best) best = t;
  }
  return best > 1e8 ? -1.0 : best;
}

vec3 glowPlace(int i) {
  return (vec3(float(i / 4), float((i / 2) % 2), float(i % 2)) - 0.5) * PITCH;
}

vec3 innerLight(vec3 s) {
  vec3 e = vec3(0.0);
  float k = 0.5 / (uGlowSize * uGlowSize);
  for (int i = 0; i < 8; i++) {
    vec3 d = s - glowPlace(i);
    e += uGlowColors[i] * exp(-dot(d, d) * k);
  }
  return e;
}

// a clean room the glass mirrors: bright sky above; below the horizon it mirrors the page itself, which the
// canvas lets through instead of drawing (how much of a reflection is sky, 0..1)
float sky(vec3 r) {
  return smoothstep(-0.25, 0.75, r.y) + 0.6 * smoothstep(0.93, 0.97, dot(r, normalize(vec3(-0.6, 0.6, 0.5))));
}

float softbox(vec3 r, vec3 c, vec3 up, vec2 size, float softness) {
  float facing = dot(r, c);
  if (facing <= 0.0) return 0.0;
  vec3 side = normalize(cross(up, c));
  vec3 top = cross(c, side);
  vec2 q = abs(vec2(dot(r, side), dot(r, top)) / facing);
  vec2 inside = 1.0 - smoothstep(size - softness, size, q);
  return inside.x * inside.y;
}

vec3 lamps(vec3 r) {
  vec3 l = vec3(1.0) * 2.2 * softbox(r, normalize(vec3(-0.78, 0.4, 0.48)), vec3(0.0, 1.0, 0.0), vec2(0.45, 0.3), 0.1);
  l += vec3(1.0) * 1.8 * softbox(r, normalize(vec3(0.78, 0.4, 0.48)), vec3(0.0, 1.0, 0.0), vec2(0.45, 0.3), 0.1);
  l += vec3(1.0) * 1.6 * softbox(r, normalize(vec3(-0.2, 0.9, 0.38)), vec3(0.0, 0.0, -1.0), vec2(0.5, 0.36), 0.16);
  l += vec3(20.0 * pow(max(dot(r, uLight), 0.0), 1500.0));
  return l;
}

vec3 roomInside(vec3 s, vec3 sun) {
  float depth = max(HALF - max(abs(s.x), max(abs(s.y), abs(s.z))), 0.0);
  float toSun = boxExit(s, sun);
  vec3 fill = 0.5 * pow(uGlass, vec3(depth * 1.5)) * exp(-1.1 * depth);
  vec3 lit = 0.9 * pow(uGlass, vec3(toSun * 1.5)) * exp(-1.1 * toSun);
  return (fill + lit) * 0.14;
}

vec3 cubeGlow(vec3 l, vec3 color) {
  vec3 a = abs(l);
  a *= a;
  float r2 = pow(a.x * a.x * a.x + a.y * a.y * a.y + a.z * a.z * a.z, 1.0 / 3.0);
  return color * exp(-r2 * 0.5 / (uGlowSize * uGlowSize));
}

float edgeness(vec3 own) {
  return 1.0 - max(abs(own.x), max(abs(own.y), abs(own.z)));
}

// the rounded edges catch the light as one clean white line across the bevel (edgeness 0 on a flat face,
// growing towards the corner of the bevel)
float band(float e, float at) {
  float x = (e - at) / 0.07;
  return exp(-x * x);
}
vec3 fringe(float e) {
  return vec3(smoothstep(0.0005, 0.01, e) * band(e, 0.12));
}

// one small cube of glass, in the cluster's frame: light given off (premultiplied) and how much it covers
vec4 glassCube(vec3 o, vec3 d, float t) {
  vec3 p = o + d * t;
  bool turned;
  vec3 own = ownFrame(p, turned);
  vec3 ownNormal = boxNormal(own);
  vec3 n = ownToCube(ownNormal, turned);
  int axis = int(gMove.x + 0.5);
  vec3 inside = refract(d, n, 1.0 / IOR);
  vec3 ownInside = turned ? turnAround(inside, axis, -gMove.z) : inside;
  vec3 sunCube = transpose(gOri) * uLight;
  vec3 ownSun = turned ? turnAround(sunCube, axis, -gMove.z) : sunCube;
  vec3 ownQ = own - ownNormal * 0.003;
  float chord = boxExit(ownQ, ownInside);
  vec3 glowColor = innerLight(p - ownToCube(own, turned));
  float st = chord / 4.0;
  float scattered = 1.0 - exp(-uMilk * st);
  vec3 pass = pow(uGlass, vec3(st * 1.5)) * exp(-uMilk * st);
  vec3 seen = vec3(0.0);
  vec3 through = vec3(1.0);
  for (int i = 0; i < 4; i++) {
    float along = st * (float(i) + 0.5);
    seen += through * (scattered * roomInside(ownQ + ownInside * along, ownSun) * uGlass + cubeGlow(ownQ + ownInside * along, glowColor) * st);
    through *= pass;
  }
  vec3 ownFar = boxNormal(ownQ + ownInside * chord);
  vec3 nFar = ownToCube(ownFar, turned);
  vec3 leaving = refract(inside, -nFar, IOR);
  vec3 trans = vec3(0.0);
  if (dot(leaving, leaving) > 1e-6) trans = through * uGlass;
  else {
    // light caught inside: clean glass mostly passes the page on, with a faint sheen where it meets the sky
    float k = sky(gOri * reflect(inside, nFar));
    seen += through * uGlass * 0.18 * k;
    trans = through * uGlass * (1.0 - 0.35 * min(k, 1.0));
  }
  seen += through * fringe(edgeness(ownFar)) * 0.45;
  seen += smoothstep(0.0005, 0.004, edgeness(ownNormal)) * cubeGlow(own - ownNormal * 0.12, glowColor) * 0.35;
  seen += fringe(edgeness(ownNormal)) * 0.7;
  vec3 r = gOri * reflect(d, n);
  float f = 0.04 + 0.96 * pow(1.0 - clamp(dot(-d, n), 0.0, 1.0), 5.0);
  float k = sky(r);
  vec3 light = (1.0 - f) * seen + f * (vec3(0.4 * k) + lamps(r));
  vec3 left = (1.0 - f) * trans + f * (1.0 - min(k, 1.0));
  // frosted: part of what would show through is the page colour, softened and a touch lighter
  light += left * uFrost * mix(uBack, vec3(1.0), 0.12);
  left *= 1.0 - uFrost;
  float cover = clamp(1.0 - dot(left, vec3(1.0 / 3.0)), 0.0, 1.0);
  light = light / (1.0 + 0.14 * max(light - 1.0, 0.0));
  return vec4(min(light, vec3(1.0)), cover);
}

vec4 render(vec2 px) {
  vec3 origin = vec3(uSize * 0.5, uFocal);
  vec3 dir = normalize(vec3(px, 0.0) - origin);
  float best = 1e20;
  int hit = -1;
  for (int k = 0; k < ${MAX_CLUSTERS}; k++) {
    if (k >= uCount) break;
    vec4 P = uPos[k];
    if (P.w < 0.5) continue;
    vec3 oc = (origin - P.xyz) / P.w;
    float b = dot(oc, dir);
    float c = dot(oc, oc) - REACH * REACH;
    float disc = b * b - c;
    if (disc < 0.0) continue;
    if ((-b - sqrt(disc)) * P.w > best) continue;
    gMove = uMv[k];
    mat3 back = transpose(uOri[k]);
    float t = hitCube(back * oc, back * dir);
    if (t > 0.0 && t * P.w < best) {
      best = t * P.w;
      hit = k;
    }
  }
  if (hit < 0) return vec4(0.0);
  vec4 P = uPos[hit];
  gMove = uMv[hit];
  gOri = uOri[hit];
  mat3 back = transpose(gOri);
  vec3 o = back * ((origin - P.xyz) / P.w);
  vec3 d = back * dir;
  return glassCube(o, d, best / P.w);
}

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

void main() {
  vec2 px = vUv * uSize;
  if (uPass == 0) {
    fragColor = render(px);
    return;
  }
  ivec2 size = textureSize(uDrawn, 0);
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 c = texelFetch(uDrawn, p, 0);
  vec4 n1 = texelFetch(uDrawn, clamp(p + ivec2(1, 0), ivec2(0), size - 1), 0);
  vec4 n2 = texelFetch(uDrawn, clamp(p - ivec2(1, 0), ivec2(0), size - 1), 0);
  vec4 n3 = texelFetch(uDrawn, clamp(p + ivec2(0, 1), ivec2(0), size - 1), 0);
  vec4 n4 = texelFetch(uDrawn, clamp(p - ivec2(0, 1), ivec2(0), size - 1), 0);
  vec4 lo = min(c, min(min(n1, n2), min(n3, n4)));
  vec4 hi = max(c, max(max(n1, n2), max(n3, n4)));
  if (hi.a - lo.a < 0.08 && luma(hi.rgb) - luma(lo.rgb) < 0.07) {
    fragColor = c;
    return;
  }
  vec2 texel = uSize / vec2(size);
  vec4 sum = c;
  sum += render(px + vec2(-0.125, -0.375) * texel);
  sum += render(px + vec2(0.375, -0.125) * texel);
  sum += render(px + vec2(0.125, 0.375) * texel);
  sum += render(px + vec2(-0.375, 0.125) * texel);
  fragColor = sum / 5.0;
}
`;

/* ------------------------------------------------------------------------------------------------------------------ */
/* Renderer                                                                                                           */
/* ------------------------------------------------------------------------------------------------------------------ */

const SUN: Vec3 = (() => {
  const raw: Vec3 = [-0.3, 1, 0.45];
  const length = Math.hypot(...raw);
  return raw.map((v) => v / length) as Vec3;
})();

/** Any CSS colour as linear-ish 0..1 RGB, read back through a 1×1 canvas so every colour syntax works. */
export function cssColorToRgb(value: string): Vec3 {
  if (typeof document === "undefined") return [1, 1, 1];
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return [1, 1, 1];
  ctx.fillStyle = "#fff";
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

export function createGlassRenderer(canvas: HTMLCanvasElement, maxPixels = 3_200_000) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
    return shader;
  };

  let program: WebGLProgram;
  try {
    program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) ?? "link");
  } catch (error) {
    console.error("GlassCube: the shader did not build on this GPU.", error);
    return null;
  }
  const cache = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
    return cache.get(name)!;
  };

  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());

  // the first pass's picture, which the second pass reads to smooth the edges
  gl.activeTexture(gl.TEXTURE0);
  const drawn = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, drawn);
  for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
  for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, drawn, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);

  gl.uniform1i(at("uDrawn"), 0);
  gl.uniform3fv(at("uLight"), SUN);
  gl.uniform1f(at("uGlowSize"), 0.25);

  let quality = 1;
  let cssW = 1;
  let cssH = 1;

  function resize() {
    cssW = Math.max(1, canvas.clientWidth);
    cssH = Math.max(1, canvas.clientHeight);
    // Phones draw at 1x: every pixel is ray-traced twice, and the GPU has to stay free for scrolling.
    const cap = window.matchMedia("(pointer: coarse)").matches ? 1 : 2;
    const dpr = Math.min(window.devicePixelRatio || 1, cap);
    const scale = Math.min(dpr, Math.sqrt(maxPixels / (cssW * cssH))) * quality;
    const w = Math.max(1, Math.floor(cssW * scale));
    const h = Math.max(1, Math.floor(cssH * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl!.bindTexture(gl!.TEXTURE_2D, drawn);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA8, w, h, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
      gl!.bindTexture(gl!.TEXTURE_2D, null);
    }
    gl!.uniform2f(at("uSize"), cssW, cssH);
    gl!.uniform1f(at("uFocal"), 2.4 * Math.max(cssW, cssH));
  }

  function setQuality(next: number) {
    if (Math.abs(next - quality) < 0.01) return;
    quality = next;
    resize();
  }

  const glowData = new Float32Array(24);
  function setLook(look: Look) {
    for (let i = 0; i < 8; i++) {
      const level = (i >> 2) + ((i >> 1) & 1) + (i & 1);
      glowData.set(
        look.light[level].map((c) => c * look.glow),
        3 * i,
      );
    }
    gl!.uniform3fv(at("uGlowColors"), glowData);
    gl!.uniform3fv(at("uGlass"), look.glass);
    gl!.uniform1f(at("uMilk"), 0.5 * 10 ** (1 - Math.min(1, Math.max(0, look.clarity))));
    gl!.uniform3fv(at("uBack"), look.back ?? [0, 0, 0]);
    gl!.uniform1f(at("uFrost"), look.back ? (look.frost ?? 0) : 0);
  }

  const pos = new Float32Array(4 * MAX_CLUSTERS);
  const ori = new Float32Array(9 * MAX_CLUSTERS);
  const mv = new Float32Array(3 * MAX_CLUSTERS);

  /** Draws the clusters; returns false when none is on screen (nothing drawn, canvas cleared). */
  function draw(clusters: readonly Cluster[]) {
    if (gl!.isContextLost()) return false;
    const count = Math.min(clusters.length, MAX_CLUSTERS);
    // the box on screen that any cluster can touch, to keep the work to it
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    const focal = 2.4 * Math.max(cssW, cssH);
    for (let k = 0; k < count; k++) {
      const c = clusters[k];
      pos.set([c.x, cssH - c.y, c.z, c.scale], 4 * k);
      ori.set(c.orient, 9 * k);
      mv.set(c.move, 3 * k);
      if (c.scale < 0.5) continue;
      const grow = focal / Math.max(1, focal - c.z - CLUSTER_REACH * c.scale);
      const r = CLUSTER_REACH * c.scale * grow + 4;
      const cx = cssW / 2 + (c.x - cssW / 2) * grow;
      const cy = cssH / 2 + (c.y - cssH / 2) * grow;
      x0 = Math.min(x0, cx - r);
      x1 = Math.max(x1, cx + r);
      y0 = Math.min(y0, cy - r);
      y1 = Math.max(y1, cy + r);
    }
    gl!.disable(gl!.SCISSOR_TEST);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    x0 = Math.max(0, x0);
    y0 = Math.max(0, y0);
    x1 = Math.min(cssW, x1);
    y1 = Math.min(cssH, y1);
    if (!(x1 > x0 && y1 > y0)) return false;

    gl!.uniform1i(at("uCount"), count);
    gl!.uniform4fv(at("uPos"), pos);
    gl!.uniformMatrix3fv(at("uOri"), false, ori);
    gl!.uniform3fv(at("uMv"), mv);

    const k = canvas.width / cssW;
    const sx = Math.floor(x0 * k);
    const sy = Math.floor((cssH - y1) * k);
    const sw = Math.ceil((x1 - x0) * k) + 1;
    const sh = Math.ceil((y1 - y0) * k) + 1;
    gl!.enable(gl!.SCISSOR_TEST);
    gl!.scissor(sx, sy, sw, sh);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, target);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform1i(at("uPass"), 0);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.bindTexture(gl!.TEXTURE_2D, drawn);
    gl!.uniform1i(at("uPass"), 1);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    gl!.bindTexture(gl!.TEXTURE_2D, null);
    return true;
  }

  function dispose() {
    gl!.getExtension("WEBGL_lose_context")?.loseContext();
  }

  return { draw, resize, setQuality, setLook, dispose };
}

export type GlassRenderer = NonNullable<ReturnType<typeof createGlassRenderer>>;

/* ------------------------------------------------------------------------------------------------------------------ */
/* Motion: orientation and the turns                                                                                  */
/* ------------------------------------------------------------------------------------------------------------------ */

type Mat3 = number[];

const mul = (a: Mat3, b: Mat3): Mat3 => {
  const m: Mat3 = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) m.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
  return m;
};

/** Row-major rotations about the screen axes (x right, y up, z towards the viewer). */
export const rotX = (a: number): Mat3 => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
export const rotY = (a: number): Mat3 => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
export const rotZ = (a: number): Mat3 => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];

// standing on a corner: the cube's diagonal (1, 1, 1) turned to the vertical
const ALIGN: Mat3 = (() => {
  const k = [-Math.SQRT1_2, 0, Math.SQRT1_2];
  const cos = 1 / Math.sqrt(3);
  const sin = Math.sqrt(2 / 3);
  const cross = [
    [0, -k[2], k[1]],
    [k[2], 0, -k[0]],
    [-k[1], k[0], 0],
  ];
  const m: Mat3 = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) m.push((r === c ? cos : 0) + sin * cross[r][c] + (1 - cos) * k[r] * k[c]);
  return m;
})();

/** Rotation that takes the cube's own frame to the screen: `turn` (row-major) after standing it on its corner. */
export function orientation(turn: Mat3, out: Float32Array = new Float32Array(9), onCorner = true) {
  const m = onCorner ? mul(turn, ALIGN) : turn;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out[c * 3 + r] = m[r * 3 + c];
  return out;
}

export { mul as mulMat3 };

/** Applies a row-major rotation to a vector. */
export const apply = (m: Mat3, v: Vec3): Vec3 => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Move = { axis: number; side: number; dir: number } | { pause: number };

/** Two to four eased quarter turns in a row, then a breath; never the same half twice in a row. */
export function turns(seed = 11, firstPause = 2.4) {
  const rand = seeded(seed);
  const TURN = 0.55;
  const GAP = 0.14;
  const plan: Move[] = [];
  let last: { axis: number; side: number } | null = null;
  let current: Move | null = { pause: firstPause };
  let clock = 0;
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  return (delta: number): Vec3 => {
    clock += delta;
    if (!current) {
      if (!plan.length) {
        const count = 2 + Math.floor(rand() * 3);
        for (let i = 0; i < count; i++) {
          let move: { axis: number; side: number; dir: number };
          do move = { axis: Math.floor(rand() * 3), side: rand() < 0.5 ? -1 : 1, dir: rand() < 0.5 ? -1 : 1 };
          while (last && last.axis === move.axis && last.side === move.side);
          plan.push(move);
          last = move;
        }
        plan.push({ pause: 1.2 + rand() * 1.6 });
      }
      current = plan.shift()!;
      clock = 0;
    }
    if ("pause" in current) {
      if (clock >= current.pause) current = null;
      return [-1, 0, 0];
    }
    if (clock < TURN) return [current.axis, current.side, current.dir * (Math.PI / 2) * ease(clock / TURN)];
    if (clock >= TURN + GAP) current = null;
    return [-1, 0, 0];
  };
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* A single cube in a box                                                                                             */
/* ------------------------------------------------------------------------------------------------------------------ */

export interface GlassCubeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  look: Look;
}

/**
 * One glass cube filling its box, turning slowly; still under reduced motion and paused off screen. The story
 * itself uses the renderer through CubeStage (one canvas for every chapter); this is the plain component.
 */
export function GlassCube({ look, className, ...rest }: GlassCubeProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = createGlassRenderer(canvas, 1_500_000);
    if (!renderer) return;
    renderer.resize();
    renderer.setLook(look);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = turns();
    const orient = new Float32Array(9);
    let spin = 0.5;
    let frame = 0;
    let last = performance.now();
    let visible = true;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) spin += dt * 0.3;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      renderer.draw([
        {
          x: w / 2,
          y: h / 2,
          z: 0,
          scale: Math.min(w, h) / (2 * CLUSTER_REACH),
          orient: orientation(rotY(spin), orient),
          move: reduce ? [-1, 0, 0] : step(dt),
        },
      ]);
      frame = !reduce && visible ? requestAnimationFrame(draw) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      renderer.resize();
      if (!frame) frame = requestAnimationFrame(draw);
    });
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      renderer.dispose();
    };
  }, [look]);
  return (
    <div aria-hidden className={className} {...rest}>
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
