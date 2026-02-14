'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

export function PlatformSection() {
  const platforms = [
    { 
      src: '/logos/web-link.png', 
      label: 'Web', 
      available: true
    },
    { 
      src: '/logos/play-store.png', 
      label: 'Android', 
      available: false
    },
    { 
      src: '/logos/app-store.png', 
      label: 'iOS', 
      available: false
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="flex flex-col items-center gap-5"
    >
      <span className="font-semibold uppercase text-slate-400 tracking-wider text-xs">
        Plataformas
      </span>

      <div className="flex gap-8 items-center">
        {platforms.map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-3 relative">
            {/* Icono */}
            <div className="relative w-12 h-12 rounded-xl bg-slate-800/30 border border-slate-700/40 flex items-center justify-center">
              <div className="relative w-7 h-7">
                <Image 
                  src={item.src} 
                  alt={item.label} 
                  fill 
                  sizes="28px"
                  className="object-contain"
                />
              </div>

              {/* Indicador live solo en disponibles */}
              {item.available && (
                <div className="absolute -top-1 -right-1">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                </div>
              )}
            </div>

            {/* Nombre */}
            <span className="font-bold text-xs uppercase tracking-wide text-slate-400">
              {item.label}
            </span>

            {/* Estado */}
            <span className={`
              text-[9px] font-semibold uppercase tracking-wide
              ${item.available ? 'text-emerald-400' : 'text-slate-500'}
            `}>
              {item.available ? 'Disponible' : 'Próximamente'}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}