'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function AnimatedBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const circles = containerRef.current.querySelectorAll('.floating-circle');

    circles.forEach((circle, index) => {
      gsap.to(circle, {
        x: Math.cos((index / circles.length) * Math.PI * 2) * 100,
        y: Math.sin((index / circles.length) * Math.PI * 2) * 100,
        duration: 20 + index * 2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    });
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden pointer-events-none"
    >
      {/* Floating circles */}
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className={`floating-circle absolute rounded-full blur-3xl bg-gradient-to-r ${
            i % 2 === 0
              ? 'from-blue-500 to-purple-500'
              : 'from-purple-500 to-pink-500'
          }`}
          style={{
            width: `${300 + i * 100}px`,
            height: `${300 + i * 100}px`,
            opacity: 0.1,
            top: `${20 + i * 15}%`,
            left: `${10 + i * 20}%`,
          }}
        />
      ))}

      {/* Grid background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />
    </div>
  );
}

export function GradientText({ children }: { children: React.ReactNode }) {
  return (
    <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
      {children}
    </span>
  );
}

export function GlowButton({ children, onClick, className = '' }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleHover = () => {
    if (!buttonRef.current) return;
    gsap.to(buttonRef.current, {
      scale: 1.05,
      duration: 0.3,
      overwrite: 'auto',
    });
  };

  const handleHoverEnd = () => {
    if (!buttonRef.current) return;
    gsap.to(buttonRef.current, {
      scale: 1,
      duration: 0.3,
      overwrite: 'auto',
    });
  };

  return (
    <button
      ref={buttonRef}
      onClick={onClick}
      onMouseEnter={handleHover}
      onMouseLeave={handleHoverEnd}
      className={`relative px-8 py-3 rounded-lg font-semibold transition-all duration-300 ${className}`}
      style={{
        background: 'linear-gradient(135deg, rgba(96, 165, 250, 0.8), rgba(167, 139, 250, 0.8))',
        boxShadow: '0 0 30px rgba(96, 165, 250, 0.4)',
        border: '1px solid rgba(96, 165, 250, 0.5)',
      }}
    >
      <span className="relative z-10 flex items-center gap-2">
        {children}
      </span>
    </button>
  );
}

export function CardHoverEffect({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    gsap.to(cardRef.current, {
      '--mouse-x': `${x}px`,
      '--mouse-y': `${y}px`,
      duration: 0.3,
      overwrite: 'auto',
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`relative overflow-hidden rounded-xl border border-white/10 backdrop-blur-sm hover:border-blue-500/50 transition-colors duration-300 ${className}`}
      style={{
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8), rgba(30, 27, 75, 0.8))',
      }}
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      {children}
    </div>
  );
}
