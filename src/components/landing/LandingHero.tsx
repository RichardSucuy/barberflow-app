'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

export function LandingHero() {
  return (
    <>
      {/* Badge */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-2"
      >
        <span
          className="
            px-2 py-1.5
            bg-blue-500/10 border border-blue-500/20 
            rounded-full 
            text-[10px] 
            font-bold text-blue-400 uppercase tracking-widest
          "
        >
          Exclusivo para Barberías
        </span>
      </motion.div>

      {/* Hero */}
      <div className="flex flex-col items-center gap-2">
        <motion.h1 
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="
            font-black tracking-tighter text-white italic
            text-[clamp(2.2rem,3vw,5rem)]
            leading-none
          "
        >
          Barber<span className="text-blue-500">Flow</span>
        </motion.h1>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col gap-2"
        >
          <p
            className="
              font-medium text-white/90 leading-tight
              text-[clamp(1rem,2.5vw,1.4rem)]
            "
          >
            Di adiós a las notas manuales y al caos en el papel.
          </p>
        </motion.div>
      </div>

      {/* Logo - ✅ SIZES AGREGADO */}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, delay: 0.4 }}
        className="relative my-0"
      >
        <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-[80px]" />

        <div
          className="
            relative 
            w-[clamp(180px,30vw,280px)] 
            h-[clamp(180px,30vw,280px)]
          "
        >
          <Image 
            src="/images/Logo azul sin fondo.png" 
            alt="BarberFlow Logo" 
            fill 
            sizes="(max-width: 640px) 180px, (max-width: 1024px) 30vw, 280px"
            className="object-contain" 
            priority
          />
        </div>
      </motion.div>

      {/* Texto descriptivo */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mb-8 max-w-lg mx-auto"
      >
        <p className="text-sm md:text-base text-slate-400 leading-relaxed">
          La herramienta definitiva para la <span className="text-blue-400 font-semibold">gestión interna de producción</span>. 
          Controla el rendimiento diario de tu equipo de forma digital, precisa y profesional.
        </p>
      </motion.div>
    </>
  );
}