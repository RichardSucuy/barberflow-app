'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export function CTAButton() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="mb-12"
    >
      <Link href="/auth/login">
        <button
          className="
            group relative
            px-8 py-4
            bg-blue-500/20
            hover:bg-blue-500/30
            backdrop-blur-sm
            border border-blue-400/40
            hover:border-blue-400/60
            text-white font-bold text-lg
            rounded-xl
            shadow-lg shadow-blue-500/20
            hover:shadow-xl hover:shadow-blue-500/30
            transition-all duration-300
            hover:scale-[1.02]
            active:scale-[0.98]
          "
        >
          <span className="relative flex items-center gap-2.5">
            Ingresar al Sistema
            <svg 
              className="w-5 h-5 group-hover:translate-x-1 transition-transform" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </span>
        </button>
      </Link>

      <p className="text-xs text-slate-500 mt-3 font-medium">
        Accede con tu cuenta de barbería
      </p>
    </motion.div>
  );
}