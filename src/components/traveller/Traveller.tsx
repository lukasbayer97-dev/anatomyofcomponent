"use client";

import { useEffect, useRef, useState } from "react";
import { content, type ChapterId } from "@/content";
import { TravellerStage } from "./TravellerStage";

const CANVAS_W = 320;
const easeInOut = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/**
 * One button that travels down the whole story, after Stride's travelling bar. Every chapter opener has an
 * anchor (TravellerAnchor). While a chapter's section rises from the bottom of the screen to the top, this
 * single fixed copy flies from the previous chapter's anchor to the new one, turning edge-on halfway (a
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

    const place = () => {
      frame = 0;
      const box = boxRef.current;
      const flip = flipRef.current;
      if (!box || !flip) return;
      const vh = window.innerHeight;
      const sections = ids.map((id) => document.getElementById(id));
      const anchors = ids.map((id) => document.querySelector<HTMLElement>(`[data-traveller-anchor="${id}"]`));

      // The segment: the last chapter whose section has started to come up from the bottom of the screen.
      let i = 0;
      sections.forEach((s, k) => {
        if (s && s.getBoundingClientRect().top < vh) i = k;
      });
      const to = anchors[i]?.getBoundingClientRect();
      if (!to) return;

      let rect = { x: to.left, y: to.top, w: to.width, h: to.height };
      let e = 1;
      if (i > 0) {
        const from = anchors[i - 1]?.getBoundingClientRect();
        const top = sections[i]!.getBoundingClientRect().top;
        e = easeInOut(clamp01(1 - top / vh));
        if (from && e < 1) {
          // Keep both ends just off-screen at most, so the button drops in from the top and lands below.
          const a = { x: from.left, y: Math.max(from.top, -from.height), w: from.width };
          const b = { x: to.left, y: Math.min(to.top, vh), w: to.width };
          const w = a.w + (b.w - a.w) * e;
          rect = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, w, h: (w * 220) / CANVAS_W };
        }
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
