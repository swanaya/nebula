'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function UploadSVGAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!floatingRef.current) return;

    // Floating animation
    gsap.to(floatingRef.current, {
      y: -20,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-64 flex items-center justify-center"
    >
      <div
        ref={floatingRef}
        className="relative w-48 h-48"
      >
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r="95"
            fill="none"
            stroke="url(#grad1)"
            strokeWidth="2"
            opacity="0.3"
          />

          {/* Inner orbiting circles */}
          <circle
            cx="100"
            cy="100"
            r="60"
            fill="none"
            stroke="url(#grad2)"
            strokeWidth="1.5"
            opacity="0.2"
          />

          {/* Upload arrow */}
          <g transform="translate(100, 100)">
            {/* Arrow shaft */}
            <line
              x1="0"
              y1="20"
              x2="0"
              y2="-10"
              stroke="url(#grad1)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Arrow head */}
            <polygon
              points="0,-10 -8,-2 8,-2"
              fill="url(#grad1)"
            />
            {/* Decorative circles around arrow */}
            <circle cx="-20" cy="0" r="3" fill="url(#grad1)" opacity="0.6" />
            <circle cx="20" cy="0" r="3" fill="url(#grad1)" opacity="0.6" />
          </g>

          {/* Gradients */}
          <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#a78bfa" />
            </linearGradient>
            <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
          </defs>
        </svg>

        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-full blur-3xl animate-pulse" />
      </div>
    </div>
  );
}

export function FileIconSVG() {
  return (
    <svg
      className="w-12 h-12"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 2v7h7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 13h-2M12 17h-2M14 13h-2M14 17h-2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FolderIconSVG() {
  return (
    <svg
      className="w-12 h-12"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SearchIconSVG() {
  return (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
      <path
        d="m21 21-4.35-4.35"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
