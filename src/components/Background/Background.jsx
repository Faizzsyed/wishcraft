import React, { useEffect, useRef } from 'react';
import './Background.css';

const Background = ({ themeConfig }) => {
  const canvasRef = useRef(null);
  const particleHex = themeConfig?.particleHex;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId;
    let particles = [];
    let stars = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resize);
    resize();

    // Init Particles
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        alpha: Math.random() * 0.5 + 0.1
      });
    }

    // Init Stars
    for (let i = 0; i < 150; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5,
        alpha: Math.random(),
        twinkleSpeed: Math.random() * 0.05 + 0.01
      });
    }

    const withAlpha = (color, alpha) => {
      const match = color.match(/^rgba?\(([^)]+)\)$/);
      if (!match) return color;

      const parts = match[1].split(',').map((part) => part.trim());
      const baseAlpha = parts[3] ? Number(parts[3]) : 1;
      const resolvedAlpha = Math.abs(alpha) * (Number.isFinite(baseAlpha) ? baseAlpha : 1);
      return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${Math.min(1, resolvedAlpha)})`;
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const styles = getComputedStyle(document.documentElement);
      const starColor = styles.getPropertyValue('--particle-star').trim() || 'rgba(255, 255, 255, 1)';
      const defaultParticleHex = styles.getPropertyValue('--particle-default').trim() || '#FFD8A8';

      // Draw Stars
      stars.forEach(star => {
        star.alpha += star.twinkleSpeed;
        if (star.alpha >= 1 || star.alpha <= 0) {
          star.twinkleSpeed *= -1;
        }
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = withAlpha(starColor, star.alpha);
        ctx.fill();
      });

      // Draw Floating Particles
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        
        // Convert hex to rgb string for alpha usage, fallback to gold
        const hex = particleHex || defaultParticleHex;
        const r = parseInt(hex.slice(1, 3), 16) || 255;
        const g = parseInt(hex.slice(3, 5), 16) || 216;
        const b = parseInt(hex.slice(5, 7), 16) || 168;

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha})`; 
        ctx.shadowBlur = 10;
        ctx.shadowColor = hex;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      if (!reduceMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [particleHex]);

  return (
    <div className="background-wrapper">
      <div className="aurora-container">
        <div className="aurora-gradient aurora-1"></div>
        <div className="aurora-gradient aurora-2"></div>
        <div className="aurora-gradient aurora-3"></div>
      </div>
      <div className="noise-overlay"></div>
      <canvas ref={canvasRef} className="particles-canvas" />
    </div>
  );
};

export default Background;
