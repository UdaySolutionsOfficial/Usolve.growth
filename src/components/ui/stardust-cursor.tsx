'use client';

import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  maxSize: number;
  alpha: number;
  decay: number;
  colorRgb: string;
  isStar: boolean;
  rotation: number;
  rotSpeed: number;
}

export function StardustCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Check for reduced motion preference
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: Particle[] = [];
    const maxParticles = 32; // Crisp, non-intrusive pool for corporate polish

    // Stardust colors: Diamond White, Soft Cyan, Subtle Lavender, Pearl
    const palette = [
      '255, 255, 255', // Pure diamond
      '186, 230, 253', // Sky-200 micro-spark
      '199, 210, 254', // Indigo-200 subtle sheen
      '241, 245, 249', // Slate-100 pearl
      '255, 255, 255',
    ];

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize, { passive: true });

    let lastX = 0;
    let lastY = 0;
    let isRunning = false;

    // Helper to draw a tiny 4-pointed shimmering star
    const drawStar = (
      context: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      spikes: number,
      outerRadius: number,
      innerRadius: number
    ) => {
      let rot = (Math.PI / 2) * 3;
      const step = Math.PI / spikes;

      context.beginPath();
      context.moveTo(cx, cy - outerRadius);
      for (let i = 0; i < spikes; i++) {
        let x = cx + Math.cos(rot) * outerRadius;
        let y = cy + Math.sin(rot) * outerRadius;
        context.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        context.lineTo(x, y);
        rot += step;
      }
      context.lineTo(cx, cy - outerRadius);
      context.closePath();
      context.fill();
    };

    const spawnParticles = (x: number, y: number) => {
      // Spawn 1 to 2 featherlight micro-particles per pointer move
      const count = Math.random() < 0.7 ? 1 : 2;

      for (let i = 0; i < count; i++) {
        if (particles.length >= maxParticles) {
          particles.shift(); // Evict oldest
        }

        const color = palette[Math.floor(Math.random() * palette.length)];
        const isStar = Math.random() < 0.4; // 40% micro-stars, 60% microscopic dust dots
        const size = isStar ? Math.random() * 1.0 + 1.2 : Math.random() * 0.7 + 0.6;

        particles.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6 - 0.2, // Delicate upward drift
          size: size,
          maxSize: size,
          alpha: Math.random() * 0.25 + 0.45,
          decay: Math.random() * 0.015 + 0.022, // Fades gracefully over ~30-40 frames
          colorRgb: color,
          isStar: isStar,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.06,
        });
      }

      if (!isRunning) {
        isRunning = true;
        animId = requestAnimationFrame(render);
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.isStar) {
          // Delicate 4-pointed shimmering sparkle star
          ctx.fillStyle = `rgba(${p.colorRgb}, ${p.alpha})`;
          ctx.shadowColor = `rgba(${p.colorRgb}, ${p.alpha * 0.6})`;
          ctx.shadowBlur = 2;
          drawStar(ctx, 0, 0, 4, p.size, p.size * 0.25);
        } else {
          // Microscopic cosmic dust speck
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.colorRgb}, ${p.alpha})`;
          ctx.shadowColor = `rgba(${p.colorRgb}, ${p.alpha * 0.5})`;
          ctx.shadowBlur = 1.5;
          ctx.fill();
        }

        ctx.restore();
      }

      // If particles still exist, continue render loop; else pause loop for 0% CPU consumption
      if (particles.length > 0) {
        animId = requestAnimationFrame(render);
      } else {
        isRunning = false;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      // Ignore touch moves to prevent mobile clutter
      if (e.pointerType === 'touch') return;

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const dist = Math.hypot(dx, dy);

      // Only spawn when mouse has moved at least 4px
      if (dist > 4) {
        lastX = e.clientX;
        lastY = e.clientY;
        spawnParticles(e.clientX, e.clientY);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 h-full w-full select-none"
      aria-hidden="true"
    />
  );
}

export default StardustCursor;
