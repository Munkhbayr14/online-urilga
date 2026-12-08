"use client";

import { useEffect, useRef } from "react";
import { darken, isDark, lighten, mix, withAlpha } from "@/lib/color";
import type { FallingEffect, TemplateTheme } from "@/types/invitation";

/**
 * Snow, roses or confetti drifting down (balloons float up) over the whole page,
 * envelope included. One canvas; every flake and rose is drawn once into a
 * small sprite, so each frame only moves images around. Skipped entirely for
 * people who ask their device for reduced motion.
 */
export function FallingLayer({ theme }: { theme: TemplateTheme }) {
  const effect = theme.falling;
  if (!effect) return null;
  return (
    <Falling
      // A new set of sprites whenever the colours change.
      key={`${effect.kind}:${effect.colors.join(",")}:${theme.bgPrimary}`}
      effect={effect}
      background={theme.bgPrimary}
      accent={theme.accentColor}
    />
  );
}

/** Pixels of screen per particle: fewer on phones, never a blizzard. */
const DENSITY = { snow: 16000, roses: 34000, confetti: 16000, balloons: 60000 } as const;
const LIMITS = { snow: [16, 60], roses: [6, 20], confetti: [16, 50], balloons: [4, 10] } as const;

/** [smallest, random extra] in pixels, for ordinary and big sprites. */
const SIZES = {
  snow: [[4, 6], [12, 9]],
  roses: [[13, 8], [22, 12]],
  confetti: [[9, 5], [14, 6]],
  balloons: [[34, 14], [52, 18]],
} as const;

type Sprite = HTMLCanvasElement;

interface Particle {
  sprite: Sprite;
  x: number;
  y: number;
  size: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rot: number;
  vrot: number;
  /** Petals and crystals turn over as they fall (scaleX follows a cosine). */
  tumble: number;
  alpha: number;
}

function Falling({ effect, background, accent }: { effect: FallingEffect; background: string; accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dark = isDark(background);
    const sprites =
      effect.kind === "snow"
        ? snowSprites(effect.colors, dark, accent)
        : effect.kind === "roses"
          ? roseSprites(effect.colors, dark)
          : effect.kind === "confetti"
            ? confettiSprites(effect.colors)
            : balloonSprites(effect.colors);
    const rising = effect.kind === "balloons";
    const particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;

    const spawn = (anywhere: boolean): Particle => {
      const pick = sprites[Math.floor(Math.random() * sprites.length)];
      const { kind } = effect;
      const snow = kind === "snow";
      const [small, spread] = SIZES[kind][pick.big ? 1 : 0];
      const size = small + Math.random() * spread;
      return {
        sprite: pick.sprite,
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : rising ? height + size + Math.random() * 60 : -size - Math.random() * 60,
        size,
        // Larger = nearer = faster, which gives the fall some depth.
        vy: rising
          ? -(14 + size * 0.5 + Math.random() * 10)
          : snow
            ? 18 + size * 3.2 + Math.random() * 12
            : 26 + size * 1.3 + Math.random() * 14,
        swayAmp: snow ? 8 + Math.random() * 22 : 18 + Math.random() * 30,
        swayFreq: rising ? 0.08 + Math.random() * 0.12 : 0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        // Balloons hang upright.
        rot: rising ? 0 : Math.random() * Math.PI * 2,
        vrot: rising ? 0 : (Math.random() - 0.5) * (snow ? 0.8 : 1.6),
        tumble: pick.flat ? 0 : 0.6 + Math.random() * 1.2,
        alpha: snow ? 0.55 + Math.random() * 0.45 : rising ? 0.55 + Math.random() * 0.25 : 0.8 + Math.random() * 0.2,
      };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const [min, max] = LIMITS[effect.kind];
      const target = Math.round(Math.min(max, Math.max(min, (width * height) / DENSITY[effect.kind])));
      while (particles.length < target) particles.push(spawn(true));
      particles.length = target;
    };

    // Also follows the desktop editor panel opening beside the page.
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    let frame = 0;
    let last = performance.now();
    let time = 0;
    const tick = (now: number) => {
      // After a hidden tab or a slow frame, resume instead of jumping.
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        let p = particles[i];
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (rising ? p.y + p.size < 0 : p.y - p.size > height) p = particles[i] = spawn(false);
        const x = p.x + Math.sin(time * p.swayFreq * Math.PI * 2 + p.phase) * p.swayAmp;
        const turn = p.tumble ? Math.cos(time * p.tumble + p.phase) : 1;
        ctx.globalAlpha = p.alpha;
        ctx.setTransform(dpr, 0, 0, dpr, x * dpr, p.y * dpr);
        ctx.rotate(p.rot);
        ctx.scale(Math.abs(turn) < 0.15 ? 0.15 * Math.sign(turn || 1) : turn, 1);
        ctx.drawImage(p.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [effect, background, accent]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[45] h-lvh w-[calc(100%-var(--editor-w,0px))]"
    />
  );
}

/* --------------------------------- sprites -------------------------------- */

interface SpriteInfo {
  sprite: Sprite;
  /** Drawn larger than the rest. */
  big: boolean;
  /** Round things don't need to turn over. */
  flat: boolean;
}

const SPRITE_PX = 96;

function makeSprite(draw: (ctx: CanvasRenderingContext2D, r: number) => void): Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SPRITE_PX;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(SPRITE_PX / 2, SPRITE_PX / 2);
  draw(ctx, SPRITE_PX / 2);
  return canvas;
}

function snowSprites(colors: string[], dark: boolean, accent: string): SpriteInfo[] {
  // On a light page white snow needs a faint shadow in the template's colour to show.
  const shade = (ctx: CanvasRenderingContext2D) => {
    if (dark) return;
    ctx.shadowColor = withAlpha(mix(accent, "#5A7BA8", 0.4), 0.9);
    ctx.shadowBlur = SPRITE_PX * 0.12;
  };
  const out: SpriteInfo[] = [];
  for (const color of colors) {
    // Soft round flake
    out.push({
      big: false,
      flat: true,
      sprite: makeSprite((ctx, r) => {
        shade(ctx);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.7);
        g.addColorStop(0, color);
        g.addColorStop(0.55, withAlpha(color, 0.85));
        g.addColorStop(1, withAlpha(color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }),
    });
    // Six-armed crystal
    out.push({
      big: true,
      flat: false,
      sprite: makeSprite((ctx, r) => {
        shade(ctx);
        ctx.strokeStyle = color;
        ctx.lineCap = "round";
        ctx.lineWidth = r * 0.09;
        const arm = r * 0.72;
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -arm);
          for (const at of [0.45, 0.7]) {
            const len = arm * (at === 0.45 ? 0.28 : 0.2);
            ctx.moveTo(0, -arm * at);
            ctx.lineTo(-len, -arm * at - len);
            ctx.moveTo(0, -arm * at);
            ctx.lineTo(len, -arm * at - len);
          }
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }),
    });
  }
  // Mostly soft flakes, a crystal here and there.
  return out.flatMap((s) => (s.flat ? [s, s, s] : [s]));
}

/** Paper strips and dots, which turn over as they fall. */
function confettiSprites(colors: string[]): SpriteInfo[] {
  return colors.flatMap((color) => [
    {
      big: false,
      flat: false,
      sprite: makeSprite((ctx, r) => {
        ctx.fillStyle = color;
        ctx.fillRect(-r * 0.28, -r * 0.75, r * 0.56, r * 1.5);
      }),
    },
    {
      big: false,
      flat: false,
      sprite: makeSprite((ctx, r) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }),
    },
  ]);
}

function balloonSprites(colors: string[]): SpriteInfo[] {
  return colors.map((color, i) => ({
    big: i % 2 === 0,
    flat: true,
    sprite: makeSprite((ctx, r) => {
      const g = ctx.createRadialGradient(-r * 0.18, -r * 0.42, r * 0.05, 0, -r * 0.18, r * 0.7);
      g.addColorStop(0, lighten(color, 0.55));
      g.addColorStop(1, color);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.22, r * 0.5, r * 0.66, 0, 0, Math.PI * 2);
      ctx.fill();
      // Knot and string
      ctx.beginPath();
      ctx.moveTo(0, r * 0.42);
      ctx.lineTo(-r * 0.09, r * 0.54);
      ctx.lineTo(r * 0.09, r * 0.54);
      ctx.fill();
      ctx.strokeStyle = withAlpha(darken(color, 0.25), 0.7);
      ctx.lineWidth = r * 0.025;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.54);
      ctx.quadraticCurveTo(r * 0.14, r * 0.74, 0, r);
      ctx.stroke();
    }),
  }));
}

/** A rounded petal pointing up from 0,0 to 0,-len. */
function petalPath(len: number, wide: number) {
  const p = new Path2D();
  p.moveTo(0, 0);
  p.bezierCurveTo(-wide, -len * 0.25, -wide * 0.9, -len, 0, -len);
  p.bezierCurveTo(wide * 0.9, -len, wide, -len * 0.25, 0, 0);
  p.closePath();
  return p;
}

function roseSprites(colors: string[], dark: boolean): SpriteInfo[] {
  const out: SpriteInfo[] = [];
  for (const color of colors) {
    // Light flowers on a light page need a slightly deeper edge to read.
    const edge = darken(color, dark ? 0.18 : 0.3);
    const deep = mix(color, edge, 0.45);
    const light = lighten(color, 0.35);

    // Rose seen from above: two rings of petals around a curled centre.
    out.push({
      big: true,
      flat: false,
      sprite: makeSprite((ctx, r) => {
        ctx.shadowColor = withAlpha(darken(color, 0.5), dark ? 0.35 : 0.22);
        ctx.shadowBlur = r * 0.12;
        ctx.shadowOffsetY = r * 0.04;
        ctx.lineWidth = r * 0.035;
        ctx.strokeStyle = withAlpha(edge, 0.75);
        const ring = (count: number, len: number, wide: number, offset: number, fillA: string, fillB: string) => {
          for (let i = 0; i < count; i++) {
            ctx.save();
            ctx.rotate(offset + (i * Math.PI * 2) / count);
            const g = ctx.createLinearGradient(0, 0, 0, -len);
            g.addColorStop(0, fillA);
            g.addColorStop(1, fillB);
            ctx.fillStyle = g;
            const petal = petalPath(len, wide);
            ctx.fill(petal);
            ctx.stroke(petal);
            ctx.restore();
          }
        };
        ring(5, r * 0.82, r * 0.62, 0, deep, light);
        ctx.shadowColor = "transparent";
        ring(5, r * 0.6, r * 0.46, Math.PI / 5, color, light);
        ring(4, r * 0.4, r * 0.32, 0.3, deep, color);
        // Curled heart
        ctx.strokeStyle = edge;
        ctx.lineWidth = r * 0.045;
        ctx.lineCap = "round";
        ctx.beginPath();
        for (let t = 0; t < Math.PI * 3.2; t += 0.15) {
          const rad = r * 0.03 + t * r * 0.022;
          const px = Math.cos(t) * rad;
          const py = Math.sin(t) * rad;
          if (t === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }),
    });

    // Loose petal
    out.push({
      big: false,
      flat: false,
      sprite: makeSprite((ctx, r) => {
        ctx.shadowColor = withAlpha(darken(color, 0.5), dark ? 0.3 : 0.18);
        ctx.shadowBlur = r * 0.1;
        ctx.translate(0, r * 0.55);
        const g = ctx.createLinearGradient(0, 0, 0, -r * 1.1);
        g.addColorStop(0, deep);
        g.addColorStop(1, light);
        ctx.fillStyle = g;
        const petal = petalPath(r * 1.1, r * 0.75);
        ctx.fill(petal);
        ctx.shadowColor = "transparent";
        ctx.lineWidth = r * 0.035;
        ctx.strokeStyle = withAlpha(edge, 0.6);
        ctx.stroke(petal);
      }),
    });
  }
  // About two loose petals for every whole rose.
  return out.flatMap((s) => (s.big ? [s] : [s, s]));
}
