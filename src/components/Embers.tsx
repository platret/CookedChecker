"use client";

import { useEffect, useRef } from "react";

interface Ember {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  life: number;
  maxLife: number;
}

// A canvas of rising embers. The hotter the doom, the more of them and the
// angrier they burn. Goes quiet (and skips work) when you're not cooked.
export default function Embers({ intensity }: { intensity: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intensityRef = useRef(intensity);

  // The animation loop reads the latest value without restarting.
  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    const embers: Ember[] = [];
    let raf = 0;
    let spawnAcc = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const spawn = () => {
      const maxLife = 60 + Math.random() * 90;
      embers.push({
        x: Math.random() * w,
        y: h + 8,
        vy: -(0.4 + Math.random() * 1.4),
        vx: (Math.random() - 0.5) * 0.5,
        r: 0.6 + Math.random() * 2.2,
        life: 0,
        maxLife,
      });
    };

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      const t = Math.min(Math.max(intensityRef.current, 0), 100) / 100;

      if (!reduced && t > 0.18) {
        // Spawn rate scales with heat.
        spawnAcc += t * t * 2.4;
        while (spawnAcc >= 1) {
          spawn();
          spawnAcc -= 1;
        }
      }

      const hue = 188 - t * 182; // matches the doom hue ramp
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.life++;
        e.x += e.vx;
        e.y += e.vy;
        e.vy -= 0.004; // gentle upward acceleration
        const p = e.life / e.maxLife;
        if (p >= 1 || e.y < -10) {
          embers.splice(i, 1);
          continue;
        }
        const alpha = Math.sin(p * Math.PI) * 0.9;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${hue + 20} 95% ${60 + p * 25}% / ${alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = `hsl(${hue} 95% 60%)`;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
