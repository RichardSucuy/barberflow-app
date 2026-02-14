'use client';

import { Canvas } from '@react-three/fiber';
import { ParticleField } from '@/components/landing/ParticleField';
import { LandingHero } from '@/components/landing/LandingHero';
import { CTAButton } from '@/components/landing/CTAButton';
import { PlatformSection } from '@/components/landing/PlatformSection';
import { LandingFooter } from '@/components/landing/LandingFooter';

export default function LandingPage() {
  return (
    <main
      className="
        relative flex min-h-[100dvh] flex-col items-center 
        px-[clamp(16px,4vw,40px)] 
        py-[clamp(16px,5vh,40px)]
        text-center bg-[#0d1117] overflow-hidden text-slate-200
      "
    >
      
      {/* Fondo 3D */}
      <div className="absolute inset-0 z-0 opacity-60">
        <Canvas camera={{ position: [0, 0, 1] }}>
          <ParticleField />
        </Canvas>
      </div>

      {/* Aura */}
      <div
        className="
          absolute top-[-12%] left-1/2 -translate-x-1/2 
          w-[min(95vw,600px)] 
          h-[min(45vh,420px)] 
          bg-blue-600/10 blur-[120px] pointer-events-none
        "
      />

      {/* CONTENIDO */}
      <div className="relative z-10 flex flex-col items-center w-full flex-grow justify-start sm:justify-center">
        <LandingHero />
        <CTAButton />
        <PlatformSection />
        <LandingFooter />
      </div>
    </main>
  );
}