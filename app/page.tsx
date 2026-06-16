'use client';

import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatedBackground, GradientText, GlowButton } from '@/components/AnimatedComponents';
import { UploadSVGAnimation } from '@/components/SVGComponents';

const DEMO_USER_ID = 'demo-user-123';

export default function HomePage() {
  const [scrollY, setScrollY] = useState(0);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const featureRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Animate hero title
    gsap.from(titleRef.current, {
      opacity: 0,
      y: 20,
      duration: 0.8,
      delay: 0.2,
    });

    gsap.from(subtitleRef.current, {
      opacity: 0,
      y: 20,
      duration: 0.8,
      delay: 0.4,
    });

    // Animate feature cards
    featureRefs.current.forEach((ref, index) => {
      if (ref) {
        gsap.from(ref, {
          opacity: 0,
          y: 40,
          duration: 0.8,
          delay: 0.6 + index * 0.1,
        });
      }
    });
  }, []);

  const features = [
    {
      iconSrc: '/assets/rocket.svg',
      title: 'Lightning Fast',
      description: 'Powered by ScyllaDB for instant uploads and ultra-responsive experience',
    },
    {
      iconSrc: '/assets/security.svg',
      title: 'Secure & Private',
      description: 'Your files are encrypted and stored securely with military-grade protection',
    },
    {
      iconSrc: '/assets/search.svg',
      title: 'AI-Powered Search',
      description: 'Find anything in seconds with intelligent full-text search and suggestions',
    },
    {
      iconSrc: '/assets/data.svg',
      title: '10GB Storage',
      description: 'Generous storage quota with real-time analytics and usage tracking',
    },
    {
      iconSrc: '/assets/docs.svg',
      title: 'Smart Organization',
      description: 'Create folders, organize files, and manage everything with ease',
    },
    {
      iconSrc: '/assets/layout.svg',
      title: 'Beautiful Design',
      description: 'Modern, intuitive interface with smooth animations and dark mode',
    },
  ];

  return (
    <main className="relative w-full min-h-screen overflow-hidden bg-slate-900">
      <AnimatedBackground />

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-xl border-b border-white/5 bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative w-10 h-10 drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]">
              <Image src="/nebula.svg" alt="Nebula Logo" fill className="object-contain" priority />
            </div>
            <div className="text-2xl font-bold tracking-tight">
              <GradientText>Ketivee Nebula</GradientText>
            </div>
          </Link>
          <div className="flex gap-4 items-center">
            <Link
              href={`/dashboard?userId=${DEMO_USER_ID}`}
              className="text-white hover:text-blue-400 transition-colors text-sm font-medium"
            >
              Dashboard
            </Link>
            <Link href={`/dashboard?userId=${DEMO_USER_ID}`}>
              <GlowButton className="px-6 py-2 text-sm">
                Get Started
              </GlowButton>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 pt-24 pb-12">
        <div className="max-w-5xl mx-auto text-center z-10">
          <div className="flex justify-center mb-8 relative">
            <div className="absolute inset-0 bg-blue-500/20 blur-[50px] rounded-full w-32 h-32 mx-auto"></div>
            <Image 
              src="/assets/icon.svg" 
              alt="Ketivee Icon" 
              width={96} 
              height={96} 
              className="drop-shadow-[0_0_20px_rgba(59,130,246,0.8)] relative z-10" 
              priority 
            />
          </div>
          <h1
            ref={titleRef}
            className="text-6xl md:text-8xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-white via-indigo-200 to-blue-400 mb-6 leading-tight tracking-tight drop-shadow-sm"
          >
            The Future of <br className="hidden md:block"/>
            <GradientText>Cloud Storage</GradientText>
          </h1>

          <p
            ref={subtitleRef}
            className="text-xl md:text-2xl text-blue-100/70 mb-12 max-w-3xl mx-auto font-light leading-relaxed drop-shadow-sm"
          >
            Experience lightning-fast file management with AI-powered search,
            stunning design, and unlimited possibilities. Your files, amplified.
          </p>

          <div className="flex flex-col md:flex-row gap-6 justify-center mb-20">
            <Link href={`/dashboard?userId=${DEMO_USER_ID}`}>
              <GlowButton className="px-10 py-5 text-lg font-bold shadow-[0_0_30px_rgba(59,130,246,0.4)] hover:shadow-[0_0_40px_rgba(59,130,246,0.6)]">
                 Launch Nebula
              </GlowButton>
            </Link>
            <button
              className="px-8 py-4 rounded-lg font-semibold text-white border border-white/30 hover:border-white/50 transition-all duration-300 hover:bg-white/5"
              onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
            >
              Learn More ↓
            </button>
          </div>

          <UploadSVGAnimation />
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="text-3xl text-blue-400">↓</div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-32 px-4 z-10">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-bold text-center mb-6 text-white tracking-tight">
            Packed with <GradientText>Powerful Features</GradientText>
          </h2>
          <p className="text-center text-xl text-blue-200/60 mb-20 max-w-3xl mx-auto font-light">
            Everything you need for seamless file management, organization, and effortless workflow.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                ref={el => {
                  featureRefs.current[index] = el;
                }}
                className="group relative p-10 rounded-2xl border border-white/5 bg-slate-900/40 backdrop-blur-xl hover:border-blue-500/40 transition-all duration-500 hover:bg-slate-800/60 hover:shadow-[0_8px_32px_rgba(59,130,246,0.15)] overflow-hidden"
              >
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-colors duration-500"></div>
                <div className="relative w-14 h-14 mb-8 group-hover:scale-110 group-hover:-translate-y-1 transition-all duration-500 drop-shadow-[0_0_12px_rgba(59,130,246,0.4)]">
                  <Image src={feature.iconSrc} alt={feature.title} fill className="object-contain" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-blue-300 transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-blue-100/60 group-hover:text-blue-100/80 transition-colors duration-300 leading-relaxed font-light">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 px-4 z-10 overflow-hidden">
        <div className="absolute inset-0 bg-blue-900/10 blur-[100px] pointer-events-none rounded-full max-w-4xl mx-auto"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-8 tracking-tight">
            Ready to Transform Your <br className="hidden md:block"/> <GradientText>File Management?</GradientText>
          </h2>
          <p className="text-xl text-blue-200/60 mb-14 font-light max-w-2xl mx-auto">
            Join thousands of users who trust Ketivee Nebula for secure, fast, and beautiful cloud storage.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Link href={`/dashboard?userId=${DEMO_USER_ID}`}>
              <GlowButton className="px-12 py-5 text-lg font-bold shadow-[0_0_20px_rgba(59,130,246,0.4)]">
                Start Using Nebula
              </GlowButton>
            </Link>
            <button
              className="px-10 py-4 rounded-lg font-semibold text-white border border-white/30 hover:border-white/50 transition-all duration-300 hover:bg-white/5"
            >
              Documentation
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-white/5 py-12 px-4 bg-slate-900/80 backdrop-blur-xl z-10">
        <div className="max-w-6xl mx-auto text-center text-blue-200/40">
          <div className="flex justify-center mb-6 opacity-30">
            <Image src="/nebula.svg" alt="Nebula Mark" width={24} height={24} />
          </div>
          <p className="font-light tracking-wide text-sm">© 2026 Ketivee Nebula. Next-gen cloud storage powered by AI.</p>
          <div className="mt-4 flex justify-center gap-6">
            {['Privacy', 'Terms', 'Contact'].map(link => (
              <button key={link} className="hover:text-white transition-colors">
                {link}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </main>
  );
}
