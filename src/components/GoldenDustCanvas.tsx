import React, { useEffect, useRef, useState } from 'react';

export const GoldenDustCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let targetDriftX = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const mouseX = e.clientX;
      targetDriftX = ((mouseX - width / 2) / width) * 0.45;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Richer quantity (115 golden floating spheres) with varied volumetric depth (fine sparks + luminous bokeh orbs)
    const particles = Array.from({ length: 115 }, (_, idx) => {
      const isBokehOrb = idx % 5 === 0;
      const isMediumSphere = !isBokehOrb && idx % 2 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isBokehOrb
          ? Math.random() * 4.5 + 3.8
          : isMediumSphere
          ? Math.random() * 2.2 + 1.8
          : Math.random() * 1.4 + 0.9,
        speedY: isBokehOrb
          ? Math.random() * 0.32 + 0.12
          : Math.random() * 0.52 + 0.18,
        speedX: (Math.random() - 0.5) * 0.4,
        baseOpacity: isBokehOrb
          ? Math.random() * 0.35 + 0.25
          : Math.random() * 0.55 + 0.3,
        opacity: 0.6,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.022 + 0.009,
        haloMultiplier: isBokehOrb ? 3.2 : 2.6,
      };
    });

    let lastTime = performance.now();

    const render = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.phase += p.pulseSpeed;
        p.opacity = p.baseOpacity + Math.sin(p.phase) * 0.24;

        p.y -= p.speedY * 60 * dt;
        p.x += (p.speedX + targetDriftX) * 60 * dt;

        const margin = p.radius * p.haloMultiplier + 10;
        if (p.y < -margin) p.y = height + margin;
        if (p.x < -margin) p.x = width + margin;
        if (p.x > width + margin) p.x = -margin;

        const currentOpacity = Math.max(0.08, Math.min(0.95, p.opacity));
        const outerRadius = p.radius * p.haloMultiplier;
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, outerRadius);
        gradient.addColorStop(0, `rgba(255, 250, 215, ${currentOpacity})`);
        gradient.addColorStop(0.32, `rgba(242, 204, 88, ${currentOpacity * 0.85})`);
        gradient.addColorStop(0.7, `rgba(212, 175, 55, ${currentOpacity * 0.4})`);
        gradient.addColorStop(1, 'rgba(212, 175, 55, 0)');

        ctx.beginPath();
        ctx.arc(p.x, p.y, outerRadius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="golden-dust-canvas fixed inset-0 pointer-events-none z-10 opacity-85"
      aria-hidden="true"
    />
  );
};
