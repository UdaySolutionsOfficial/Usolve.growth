'use client';

import React, { useEffect, useRef } from 'react';

interface LightingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  speed: number;
  angle: number;
  angleSpeed: number;
  size: number;
  colorRgb: string;
  isStar: boolean;
  twinklePhase: number;
  twinkleSpeed: number;
  rotation: number;
  rotSpeed: number;
}

export function StardustCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Honor reduced motion accessibility preference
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

    // Luxury palette: Diamond White, Electric Sky Cyan, Soft Indigo, Pearl Starlight
    const palette = [
      '255, 255, 255', // Pure diamond
      '186, 230, 253', // Sky-200 micro-sparkle
      '199, 210, 254', // Indigo-200 celestial sheen
      '224, 231, 255', // Indigo-100 starlight
      '241, 245, 249', // Pearl white
    ];

    // Grid spacing for background micro-pores (matches hero section pore matrix)
    const PORE_SPACING = 34;
    const AURORA_RADIUS = 195; // Illumination radius around cursor

    // Persistent lighting particles that smoothly glide between pores
    const particleCount = Math.floor(
      Math.min(75, Math.max(45, (width * height) / 18000))
    );

    const particles: LightingParticle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const isStar = Math.random() < 0.38; // 38% 4-pointed micro-stars, 62% diamond dust specks
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 0.45 + 0.35; // Calm, weightless floating velocity

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        speed: speed,
        angle: angle,
        angleSpeed: (Math.random() - 0.5) * 0.025, // Gentle organic heading curvature
        size: isStar ? Math.random() * 1.0 + 1.2 : Math.random() * 0.8 + 0.65,
        colorRgb: palette[Math.floor(Math.random() * palette.length)],
        isStar: isStar,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.045 + 0.025,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.04,
      });
    }

    // Cursor tracking state
    let targetX = width / 2;
    let targetY = height / 2;
    let currentX = width / 2;
    let currentY = height / 2;
    let isInside = false;
    let cursorPresence = 0; // Smooth 0 -> 1 fade
    let isRunning = false;
    let lastMoveTime = performance.now();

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

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize, { passive: true });

    const render = () => {
      // Smooth cursor position lag for natural fluid motion
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;

      // Smooth presence fade (fade in when pointer enters, fade out when leaving)
      const targetPresence = isInside ? 1 : 0;
      cursorPresence += (targetPresence - cursorPresence) * 0.1;

      ctx.clearRect(0, 0, width, height);

      // Only draw when the cursor aura is active
      if (cursorPresence > 0.01) {
        // 1. Subtle radial Aurora glow surrounding cursor
        const auraGrad = ctx.createRadialGradient(
          currentX,
          currentY,
          0,
          currentX,
          currentY,
          AURORA_RADIUS
        );
        auraGrad.addColorStop(0, `rgba(56, 71, 255, ${0.075 * cursorPresence})`);
        auraGrad.addColorStop(0.4, `rgba(99, 102, 241, ${0.035 * cursorPresence})`);
        auraGrad.addColorStop(0.75, `rgba(168, 85, 247, ${0.012 * cursorPresence})`);
        auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(currentX, currentY, AURORA_RADIUS, 0, Math.PI * 2);
        ctx.fill();

        // 2. Render Micro-Pore Matrix within the cursor radius
        // Calculate the bounding grid range around cursor for optimal performance
        const minCol = Math.max(0, Math.floor((currentX - AURORA_RADIUS) / PORE_SPACING));
        const maxCol = Math.min(
          Math.floor(width / PORE_SPACING),
          Math.ceil((currentX + AURORA_RADIUS) / PORE_SPACING)
        );
        const minRow = Math.max(0, Math.floor((currentY - AURORA_RADIUS) / PORE_SPACING));
        const maxRow = Math.min(
          Math.floor(height / PORE_SPACING),
          Math.ceil((currentY + AURORA_RADIUS) / PORE_SPACING)
        );

        ctx.fillStyle = `rgba(186, 230, 253, ${0.45 * cursorPresence})`;

        for (let col = minCol; col <= maxCol; col++) {
          const px = col * PORE_SPACING;
          for (let row = minRow; row <= maxRow; row++) {
            const py = row * PORE_SPACING;
            const dist = Math.hypot(px - currentX, py - currentY);

            if (dist < AURORA_RADIUS) {
              const dNorm = dist / AURORA_RADIUS;
              // Smooth cubic falloff for pore illumination
              const falloff = 1 - dNorm;
              const poreAlpha = falloff * falloff * (3 - 2 * falloff) * 0.35 * cursorPresence;

              if (poreAlpha > 0.015) {
                ctx.beginPath();
                ctx.arc(px, py, 0.75, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(186, 230, 253, ${poreAlpha})`;
                ctx.fill();
              }
            }
          }
        }

        // 3. Update & render lighting particles passing smoothly between pores
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // Smooth curved organic wandering trajectory
          p.angle += p.angleSpeed;
          p.vx = Math.cos(p.angle) * p.speed;
          p.vy = Math.sin(p.angle) * p.speed;

          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.rotSpeed;
          p.twinklePhase += p.twinkleSpeed;

          // Wrap edges smoothly
          if (p.x < -15) p.x = width + 15;
          if (p.x > width + 15) p.x = -15;
          if (p.y < -15) p.y = height + 15;
          if (p.y > height + 15) p.y = -15;

          // Check proximity to cursor
          const dist = Math.hypot(p.x - currentX, p.y - currentY);

          if (dist < AURORA_RADIUS) {
            const dNorm = dist / AURORA_RADIUS;
            const falloff = 1 - dNorm;
            const ease = falloff * falloff * (3 - 2 * falloff);

            // Shimmer / twinkle factor
            const twinkle = 0.75 + 0.25 * Math.sin(p.twinklePhase);
            const alpha = ease * twinkle * 0.85 * cursorPresence;

            if (alpha > 0.02) {
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rotation);

              if (p.isStar) {
                // Micro 4-pointed shimmering sparkle star
                ctx.fillStyle = `rgba(${p.colorRgb}, ${alpha})`;
                ctx.shadowColor = `rgba(${p.colorRgb}, ${alpha * 0.7})`;
                ctx.shadowBlur = 2;
                drawStar(ctx, 0, 0, 4, p.size, p.size * 0.25);
              } else {
                // Circular diamond dust speck
                ctx.beginPath();
                ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${p.colorRgb}, ${alpha})`;
                ctx.shadowColor = `rgba(${p.colorRgb}, ${alpha * 0.6})`;
                ctx.shadowBlur = 1.5;
                ctx.fill();
              }

              ctx.restore();
            }
          }
        }
      } else {
        // When cursor is absent, advance particle positions without drawing
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.angle += p.angleSpeed;
          p.x += Math.cos(p.angle) * p.speed;
          p.y += Math.sin(p.angle) * p.speed;
          if (p.x < -15) p.x = width + 15;
          if (p.x > width + 15) p.x = -15;
          if (p.y < -15) p.y = height + 15;
          if (p.y > height + 15) p.y = -15;
        }
      }

      // Check for idle state (pause animation when mouse stopped for > 3.5s to keep 0% CPU)
      const now = performance.now();
      const isIdle = !isInside && cursorPresence <= 0.005;

      if (!isIdle || now - lastMoveTime < 3500) {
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
      // Ignore touch moves to prevent interference with mobile gestures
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
