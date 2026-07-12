'use client';

import React, { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

// Dynamic import SideRays to avoid SSR issues with WebGL / ogl
const SideRays = dynamic(() => import('./SideRays'), { ssr: false });

export default function WorldMapBg() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    let lastMousePos = { x: 0, y: 0 };

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const handleMouseMove = (e) => {
      const dx = e.clientX - lastMousePos.x;
      const dy = e.clientY - lastMousePos.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 15) {
        lastMousePos = { x: e.clientX, y: e.clientY };
        for (let i = 0; i < 2; i++) {
          particles.push({
            x: e.clientX + (Math.random() - 0.5) * 8,
            y: e.clientY + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 0.3,
            vy: -0.15 - Math.random() * 0.3,
            size: Math.random() * 1.2 + 0.4,
            alpha: Math.random() * 0.35 + 0.15,
            decay: 0.005 + Math.random() * 0.008
          });
        }
        if (particles.length > 50) particles.shift();
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    const updateAndDraw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.x < 0 || p.x > canvas.width || p.y < 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        const tint = i % 3 === 0 ? '34, 197, 94' : '255, 255, 255';
        ctx.fillStyle = `rgba(${tint}, ${p.alpha})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(updateAndDraw);
    };

    updateAndDraw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <>
      {/* Layer 1: WebGL SideRays Light Leak — sits behind everything */}
      <div 
        className="fixed inset-0 pointer-events-none overflow-hidden"
        style={{ zIndex: 0 }}
      >
        <SideRays
          speed={0.8}
          rayColor1="#22c55e"
          rayColor2="#84cc16"
          intensity={1.2}
          spread={2.0}
          origin="top-right"
          tilt={8}
          saturation={1.0}
          blend={0.55}
          falloff={1.6}
          opacity={0.35}
        />
      </div>

      {/* Layer 2: Cursor dust canvas */}
      <canvas 
        ref={canvasRef} 
        className="fixed inset-0 pointer-events-none w-full h-full"
        style={{ zIndex: 2 }}
      />

      {/* Layer 3: Grain noise texture on top of everything */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.035] mix-blend-overlay"
        style={{
          zIndex: 100,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
        }}
      />
    </>
  );
}
