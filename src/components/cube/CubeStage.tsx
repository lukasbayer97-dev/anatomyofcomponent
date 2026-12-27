"use client";

import { useEffect, useRef } from "react";
import { INTRO_DONE } from "../splash/intro-events";
import { content } from "@/content";
import {
  CLUSTER_REACH,
  MAX_CLUSTERS,
  createGlassRenderer,
  cssColorToRgb,
  mulMat3,
  orientation,
  rotX,
  rotY,
  rotZ,
  turns,
  type Cluster,
  type Look,
  type Vec3,
} from "@/components/ui/glass-cube";
import { formation, type CubePlace, type Slot } from "./formations";

const easeInOut = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
const WHITE: Vec3 = [1, 1, 1];
const BLACK: Vec3 = [0, 0, 0];
const GLASS: Vec3 = [0.93, 0.95, 0.98];

/** Rotation about the cube's corner axis, so `corner` 0 sits flat on a face and 1 stands on its corner. */
const K = [-Math.SQRT1_2, 0, Math.SQRT1_2];
const THETA = Math.acos(1 / Math.sqrt(3));
function cornerTurn(amount: number) {
  const a = THETA * amount;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const cross = [
    [0, -K[2], K[1]],
    [K[2], 0, -K[0]],
    [-K[1], K[0], 0],
  ];
  const m: number[] = [];
  for (let r = 0; r < 3; r++)
    for (let col = 0; col < 3; col++)
      m.push((r === col ? c : 0) + s * cross[r][col] + (1 - c) * K[r] * K[col]);
  return m;
}

/** The empty slot a cluster grows from, or shrinks into, when two formations have different counts. */
const hidden = (near: Slot | undefined): Slot => ({
  p: near ? [near.p[0] * 0.4, near.p[1] * 0.4, near.p[2]] : [0, 0, 0],
  r: 0,
  turn: near ? near.turn : [0, 0, 0],
  corner: near ? near.corner : 1,
});

type Box = { x: number; y: number; w: number };

/**
 * The glass cube that travels with the reader. One fixed canvas behind the page draws it; every place it can
 * stand has a CubeAnchor (the home page beside the title, each chapter opener where the cut-out shape used to
 * be). While the next anchor rises from the bottom of the screen to a quarter of
 * the way down, the cube flies from the previous anchor to it, and on the way turns into the next formation:
 * more cubes as the system grows, each one tumbling over once as it moves. In between, the halves of every
 * cube keep turning. Decorative and aria-hidden.
 *
 * Reduced motion: no flight, no turns; each anchor on screen shows its formation standing still. No WebGL:
 * nothing is drawn (the anchors are empty boxes).
 */
export function CubeStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // While the entry intro plays, the stage waits: compiling the glass shader would starve its frames.
    let stop: (() => void) | undefined;
    let started = false;
    const begin = () => {
      if (started) return;
      started = true;
      stop = runStage(canvas);
    };
    let fallback: number | undefined;
    if (document.querySelector(".entry-intro")) {
      window.addEventListener(INTRO_DONE, begin, { once: true });
      fallback = window.setTimeout(begin, 6000);
    } else {
      begin();
    }
    return () => {
      window.removeEventListener(INTRO_DONE, begin);
      window.clearTimeout(fallback);
      stop?.();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="cube-stage" />;
}

/** Where the glass cube stands in a place: an empty square box the CubeStage reads. */
export function CubeAnchor({ id, className = "" }: { id: CubePlace; className?: string }) {
  return <div aria-hidden data-cube-anchor={id} className={`cube-anchor ${className}`} />;
}

/** Draws the glass cube for every anchor; returns its cleanup, or nothing when WebGL is unavailable. */
function runStage(canvas: HTMLCanvasElement): (() => void) | undefined {
  const renderer = createGlassRenderer(canvas);
  if (!renderer) return;
  const root = document.documentElement;
  root.dataset.cube = "on";
  const places: CubePlace[] = ["stage", ...content.chapters.map((c) => c.id)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // The light inside each place's cube: the chapter's own colour, from deep to white. The home page's cube
  // has white light; the outro's, where the cube is the whole system, carries four chapters' colours.
  let looks = new Map<CubePlace, Look>();
  const readLooks = () => {
    const read = (id: string, prop: string) => {
      const section = document.querySelector<HTMLElement>(`[data-palette="${id}"]`);
      const value = section ? getComputedStyle(section).getPropertyValue(prop).trim() : "";
      return cssColorToRgb(value || "#888");
    };
    const swatch = (id: string) => read(id, "--swatch");
    const system: Look = {
      light: [swatch("audit"), swatch("atoms"), swatch("living"), swatch("foundations")],
      glass: GLASS,
      glow: 0.7,
      clarity: 1,
    };
    const white: Look = {
      light: [
        [0.86, 0.87, 0.9],
        [0.93, 0.94, 0.96],
        [1, 1, 1],
        [1, 1, 1],
      ],
      glass: [0.98, 0.98, 0.99],
      glow: 0.5,
      clarity: 1,
    };
    looks = new Map(
      places.map((id) => {
        if (id === "stage") return [id, white];
        if (id === "outro") return [id, system];
        const s = swatch(id);
        return [
          id,
          {
            light: [mix3(s, BLACK, 0.25), s, mix3(s, WHITE, 0.45), WHITE],
            glass: GLASS,
            glow: 0.6,
            clarity: 1,
          },
        ];
      }),
    );
  };
  readLooks();

  const moves = Array.from({ length: MAX_CLUSTERS }, (_, i) => turns(7 + i * 13, 0.6 + (i % 5) * 0.7));
  const orients = Array.from({ length: MAX_CLUSTERS }, () => new Float32Array(9));
  let time = 0;
  let frame = 0;
  let last = performance.now();
  let slow = 0;
  // On touch screens the idle spin runs at 30 fps; while the page moves the cube follows every frame.
  const touch = window.matchMedia("(pointer: coarse)").matches;
  let scrolled = 0;
  let quality = 1;

  const toCluster = (s: Slot, box: Box, i: number, tumble: number, still: boolean): Cluster => {
    const R = box.w / 2;
    const turn = mulMat3(
      mulMat3(mulMat3(rotY(s.turn[1]), rotX(s.turn[0] + tumble)), rotZ(s.turn[2] + tumble * 0.5)),
      cornerTurn(s.corner),
    );
    return {
      x: box.x + R + s.p[0] * R,
      y: box.y + R - s.p[1] * R,
      z: s.p[2] * R,
      scale: (s.r * R) / CLUSTER_REACH,
      orient: orientation(turn, orients[i], false),
      move: still ? [-1, 0, 0] : moves[i](0),
    };
  };

  const anchorBox = (id: CubePlace) => {
    const el = document.querySelector<HTMLElement>(`[data-cube-anchor="${id}"]`);
    return el?.getBoundingClientRect();
  };

  const scene = (): { clusters: Cluster[]; look: Look } | null => {
    const vh = window.innerHeight;
    const rects = places.map(anchorBox);
    const spin = 0.6 + time * 0.22 + window.scrollY * 0.0012;

    if (reduce.matches) {
      // every anchor on screen, standing still where it is
      const clusters: Cluster[] = [];
      let look: Look | undefined;
      places.forEach((id, k) => {
        const r = rects[k];
        if (!r || r.bottom < 0 || r.top > vh) return;
        look ??= looks.get(id);
        for (const s of formation(id, 0, 0.6)) {
          if (clusters.length >= MAX_CLUSTERS) break;
          clusters.push(toCluster(s, { x: r.left, y: r.top, w: r.width }, clusters.length, 0, true));
        }
      });
      return look ? { clusters, look } : null;
    }

    // the segment: the last anchor that has started to come up from the bottom of the screen
    let i = 0;
    rects.forEach((r, k) => {
      if (r && r.top < vh) i = k;
    });
    const to = rects[i];
    if (!to) return null;
    let box: Box = { x: to.left, y: to.top, w: to.width };
    let e = 1;
    const from = i > 0 ? rects[i - 1] : undefined;
    if (from) {
      e = easeInOut(clamp01((vh - to.top) / Math.max(1, 0.75 * vh)));
      if (e < 1) {
        // both ends at most just off screen, so the cube drops in from the top and settles below
        const a = { x: from.left, y: Math.max(from.top, -from.height), w: from.width };
        const b = { x: to.left, y: Math.min(to.top, vh), w: to.width };
        box = { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), w: lerp(a.w, b.w, e) };
      }
    }
    const A = from && e < 1 ? formation(places[i - 1], time, spin) : [];
    const B = formation(places[i], time, spin);
    const n = Math.min(MAX_CLUSTERS, Math.max(A.length, B.length));
    const flying = A.length > 0;
    const clusters: Cluster[] = [];
    for (let k = 0; k < n; k++) {
      let s = B[k] ?? hidden(B[k % B.length]);
      if (flying) {
        const a = A[k] ?? hidden(A[k % A.length]);
        const b = B[k] ?? hidden(B[k % B.length]);
        // each cube sets off a little after the one before, and comes towards the viewer on the way
        const lag = n > 1 ? (k / (n - 1)) * 0.25 : 0;
        const f = easeInOut(clamp01((e - lag) / 0.75));
        s = {
          p: [
            lerp(a.p[0], b.p[0], f),
            lerp(a.p[1], b.p[1], f),
            lerp(a.p[2], b.p[2], f) + Math.sin(Math.PI * f) * 0.5,
          ],
          r: lerp(a.r, b.r, f),
          turn: [lerp(a.turn[0], b.turn[0], f), lerp(a.turn[1], b.turn[1], f), lerp(a.turn[2], b.turn[2], f)],
          corner: lerp(a.corner, b.corner, f),
        };
        clusters.push(toCluster(s, box, k, Math.PI * 2 * f, false));
      } else {
        clusters.push(toCluster(s, box, k, 0, false));
      }
    }
    const la = from ? looks.get(places[i - 1]) : undefined;
    const lb = looks.get(places[i])!;
    const look: Look =
      la && e < 1
        ? {
            light: la.light.map((c, j) => mix3(c, lb.light[j], e)) as Look["light"],
            glass: GLASS,
            glow: lerp(la.glow, lb.glow, e),
            clarity: lb.clarity,
          }
        : lb;
    return { clusters, look };
  };

  const draw = (now: number) => {
    frame = 0;
    if (touch && now - scrolled > 200 && now - last < 30 && !reduce.matches) {
      frame = requestAnimationFrame(draw);
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduce.matches) {
      time += dt;
      // keep the frame rate: lower the resolution a step when frames run long, never below 60%
      slow = slow * 0.95 + (dt > 0.03 ? 1 : 0) * 0.05;
      if (slow > 0.5 && quality > 0.6) {
        quality = Math.max(0.6, quality - 0.1);
        renderer.setQuality(quality);
        slow = 0;
      }
    }
    const s = scene();
    if (!s) {
      renderer.draw([]);
      return;
    }
    renderer.setLook(s.look);
    // the halves keep turning, one step of time per frame
    if (!reduce.matches) s.clusters.forEach((c, k) => (c.move = moves[k](dt)));
    const onScreen = renderer.draw(s.clusters);
    if (onScreen && !reduce.matches && !document.hidden) frame = requestAnimationFrame(draw);
  };

  const request = () => {
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  };

  const onResize = () => {
    renderer.resize();
    request();
  };
  const onTheme = () => {
    // the section colours change with the theme; read them once the new values apply
    requestAnimationFrame(() => {
      readLooks();
      request();
    });
  };

  renderer.resize();
  request();
  const onScroll = () => {
    scrolled = performance.now();
    request();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", request);
  reduce.addEventListener("change", request);
  const mo = new MutationObserver(onTheme);
  mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  const ro = new ResizeObserver(request);
  ro.observe(document.body);
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", request);
    reduce.removeEventListener("change", request);
    mo.disconnect();
    ro.disconnect();
    renderer.dispose();
    delete root.dataset.cube;
  };
}
