'use client';

import React, { useEffect, useRef } from 'react';

interface RainParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  colorRgb: string;
  isStar: boolean;
  twinklePhase: number;
  twinkleSpeed: number;
  rotation: number;
  rotSpeed: number;
  swayPhase: number;
  swaySpeed: number;
}

export function StardustCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Honor reduced motion accessibility
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Color palette: Diamond White, Soft Cyan, Cosmic Lavender, Mint Shimmer, Electric Indigo
    const palette = [
      '255, 255, 255', // Pure diamond white
      '186, 230, 253', // Sky-200 micro-sparkle
      '199, 210, 254', // Indigo-200 celestial glow
      '224, 231, 255', // Indigo-100 starlight
      '167, 243, 208', // Mint-200 aurora tint
      '241, 245, 249', // Pearl white
    ];

    // Compute optimal density so a rich shower of falling snow/stardust is always active
    const particleCount = Math.floor(
      Math.min(320, Math.max(160, (width * height) / 5500))
    );

    const particles: RainParticle[] = [];

    // Initialize downward-drifting rain particles
    for (let i = 0; i < particleCount; i++) {
      const isStar = Math.random() < 0.4; // 40% 4-pointed micro-stars, 60% circular stardust specks
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.15,
        vy: Math.random() * 0.6 + 0.4, // Steady, gentle downward snow-rain fall
        size: isStar ? Math.random() * 1.2 + 1.2 : Math.random() * 0.9 + 0.8,
        colorRgb: palette[Math.floor(Math.random() * palette.length)],
        isStar: isStar,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.06 + 0.03,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.05,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.03 + 0.015,
      });
    }

    // Cursor tracking state
    let targetX = width / 2;
    let targetY = height / 2;
    let currentX = width / 2;
    let currentY = height / 2;
    let isInside = false;
    let cursorPresence = 0; // Smooth 0 -> 1 fade in/out
    let isRunning = false;
    let lastMoveTime = performance.now();

    const AURORA_RADIUS = 210; // Generous illumination radius around cursor

    // Helper to draw a tiny 4-pointed shimmering diamond star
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

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize, { passive: true });

    const render = () => {
      // Smooth cursor follower interpolation
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;

      // Smooth presence fade (in when mouse inside window, out when leaving)
      const targetPresence = isInside ? 1 : 0;
      cursorPresence += (targetPresence - cursorPresence) * 0.12;

      ctx.clearRect(0, 0, width, height);

      // Only draw if cursor aura is at least slightly present
      if (cursorPresence > 0.01) {
        // 1. Draw subtle ambient Aurora glow around the cursor
        const auraGrad = ctx.createRadialGradient(
          currentX,
          currentY,
          0,
          currentX,
          currentY,
          AURORA_RADIUS
        );
        auraGrad.addColorStop(0, `rgba(56, 71, 255, ${0.08 * cursorPresence})`);
        auraGrad.addColorStop(0.35, `rgba(99, 102, 241, ${0.04 * cursorPresence})`);
        auraGrad.addColorStop(0.7, `rgba(168, 85, 247, ${0.018 * cursorPresence})`);
        auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(currentX, currentY, AURORA_RADIUS, 0, Math.PI * 2);
        ctx.fill();

        // 2. Update and render downward-drifting snow-rain particles
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // Advance particle physics (downward snow-rain drift with organic horizontal sway)
          p.swayPhase += p.swaySpeed;
          p.y += p.vy;
          p.x += p.vx + Math.sin(p.swayPhase) * 0.2;
          p.rotation += p.rotSpeed;
          p.twinklePhase += p.twinkleSpeed;

          // Wrap around viewport edges
          if (p.y > height + 15) {
            p.y = -15;
            p.x = Math.random() * width;
          }
          if (p.x < -15) p.x = width + 15;
          if (p.x > width + 15) p.x = -15;

          // Proximity calculation: particles are revealed exclusively around cursor
          const dx = p.x - currentX;
          const dy = p.y - currentY;
          const dist = Math.hypot(dx, dy);

          if (dist < AURORA_RADIUS) {
            const dNorm = dist / AURORA_RADIUS;
            // Cubic smoothstep falloff from center of cursor outwards
            const falloff = 1 - dNorm;
            const ease = falloff * falloff * (3 - 2 * falloff);

            // Shimmer / twinkle factor
            const twinkle = 0.75 + 0.25 * Math.sin(p.twinklePhase);
            const alpha = ease * twinkle * 0.9 * cursorPresence;

            if (alpha > 0.02) {
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rotation);

              if (p.isStar) {
                // Micro 4-pointed shimmering star
                ctx.fillStyle = `rgba(${p.colorRgb}, ${alpha})`;
                ctx.shadowColor = `rgba(${p.colorRgb}, ${alpha * 0.75})`;
                ctx.shadowBlur = 3;
                drawStar(ctx, 0, 0, 4, p.size, p.size * 0.25);
              } else {
                // Circular diamond dust speck
                ctx.beginPath();
                ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${p.colorRgb}, ${alpha})`;
                ctx.shadowColor = `rgba(${p.colorRgb}, ${alpha * 0.65})`;
                ctx.shadowBlur = 2;
                ctx.fill();
              }

              ctx.restore();
            }
          }
        }
      } else {
        // Just advance particle positions in background while cursor is out
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.y += p.vy;
          p.x += p.vx;
          if (p.y > height + 15) {
            p.y = -15;
            p.x = Math.random() * width;
          }
        }
      }

      // Check if mouse has been completely idle or out of viewport for > 4 seconds
      const now = performance.now();
      const isIdle = !isInside && cursorPresence <= 0.005;

      if (!isIdle || now - lastMoveTime < 4000) {
        animId = requestAnimationFrame(render);
      } else {
        isRunning = false;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const wakeAnimation = () => {
      lastMoveTime = performance.now();
      if (!isRunning) {
        isRunning = true;
        animId = requestAnimationFrame(render);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      // Ignore touch moves to prevent interference with mobile interaction
      if (e.pointerType === 'touch') return;

      targetX = e.clientX;
      targetY = e.clientY;
      isInside = true;
      wakeAnimation();
    };

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetX = e.clientX;
      targetY = e.clientY;
      isInside = true;
      wakeAnimation();
    };

    const onPointerLeave = () => {
      isInside = false;
      wakeAnimation();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerenter', onPointerEnter, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerenter', onPointerEnter);
      document.removeEventListener('pointerleave', onPointerLeave);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-40 h-full w-full select-none"
      aria-hidden="true"
    />
  );
}

export default StardustCursor;
