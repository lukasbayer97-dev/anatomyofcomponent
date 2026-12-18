"use client";

import { useEffect, useRef, useState } from "react";
import { content, type ChapterId } from "@/content";
import { TravellerStage } from "./TravellerStage";

const CANVAS_W = 320;
const easeInOut = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Fired once, on window, when the button lands in its last anchor (the outro's open slot). */
export const TRAVELLER_LANDED = "traveller:landed";

/**
 * One button that travels down the whole story, after Stride's travelling bar. Every chapter has an anchor
 * (TravellerAnchor), in its opener or, in the outro, in the final page's open slot. While the next anchor
 * rises from the bottom of the screen to a quarter of the way down, this single fixed copy flies from the
 * previous anchor to it, turning edge-on halfway (a
 * flip drawn as a horizontal squash) and coming back as the next stage of its growth: a lone button, the
 * mess, the grid, a token, its states, a field, a dialog, a page, a page in versions, shipped.
 *
 * Decorative and aria-hidden; the story and the playable specimens never depend on it. Off under reduced
 * motion: the anchors then show their own still copies.
 */
export function Traveller() {
  const boxRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<ChapterId | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ids = content.chapters.map((c) => c.id);
    let frame = 0;
    let shown: ChapterId | null = null;
    let landed = false;

    const place = () => {
      frame = 0;
      const box = boxRef.current;
      const flip = flipRef.current;
      if (!box || !flip) return;
      const vh = window.innerHeight;
      const anchors = ids.map((id) => document.querySelector<HTMLElement>(`[data-traveller-anchor="${id}"]`));
      const rects = anchors.map((a) => a?.getBoundingClientRect());

      // The segment: the last anchor that has started to come up from the bottom of the screen.
      let i = 0;
      rects.forEach((r, k) => {
        if (r && r.top < vh) i = k;
      });
      const to = rects[i];
      if (!to) return;

      let rect = { x: to.left, y: to.top, w: to.width, h: to.height };
      let e = 1;
      if (i > 0) {
        const from = rects[i - 1];
        // 0 as the anchor enters at the bottom, 1 once it is a quarter of the way down the screen.
        // The last anchor (the outro's open slot) lands once its centre is a little below the middle.
        const end = i === ids.length - 1 ? Math.max(0, 0.6 * vh - to.height / 2) : 0.25 * vh;
        e = easeInOut(clamp01((vh - to.top) / Math.max(1, vh - end)));
        if (from && e < 1) {
          // Keep both ends just off-screen at most, so the button drops in from the top and lands below.
          const a = { x: from.left, y: Math.max(from.top, -from.height), w: from.width };
          const b = { x: to.left, y: Math.min(to.top, vh), w: to.width };
          const w = a.w + (b.w - a.w) * e;
          rect = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, w, h: (w * 220) / CANVAS_W };
        }
      }

      if (!landed && i === ids.length - 1 && e >= 1) {
        landed = true;
        window.dispatchEvent(new Event(TRAVELLER_LANDED));
      }

      const next = i > 0 && e < 0.5 ? ids[i - 1] : ids[i];
      if (next !== shown) {
        shown = next;
        setStage(next);
      }
      const k = rect.w / CANVAS_W;
      const turn = Math.sin(Math.PI * e) * (i > 0 && e < 1 ? 1 : 0);
      box.style.transform = `translate3d(${rect.x}px, ${rect.y}px, 0) rotate(${turn * 8}deg)`;
      // The flip: squash to edge-on at the midpoint, where the stage swaps, then open again.
      const f = Math.max(0.04, Math.abs(Math.cos(Math.PI * e)));
      flip.style.transform = `translateX(${(rect.w * (1 - f)) / 2}px) scale(${k * f}, ${k})`;
    };

    const request = () => {
      if (reduce.matches) return;
      if (!frame) frame = requestAnimationFrame(place);
    };

    const start = () => {
      if (reduce.matches) {
        delete document.documentElement.dataset.traveller;
        setStage(null);
        shown = null;
        return;
      }
      document.documentElement.dataset.traveller = "on";
      request();
    };

    start();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    reduce.addEventListener("change", start);
    // Layout settles after fonts and images; place again when it does.
    const ro = new ResizeObserver(request);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      reduce.removeEventListener("change", start);
      ro.disconnect();
      delete document.documentElement.dataset.traveller;
    };
  }, []);

  return (
    <div ref={boxRef} aria-hidden hidden={!stage} className="traveller">
      <div ref={flipRef} style={{ transformOrigin: "top left" }}>
        {stage && <TravellerStage id={stage} />}
      </div>
    </div>
  );
}
