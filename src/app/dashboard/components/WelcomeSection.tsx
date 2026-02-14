'use client';

interface WelcomeSectionProps {
  userName?: string;
}

export function WelcomeSection({ userName }: WelcomeSectionProps) {
  const firstName = userName?.split(' ')[0] || 'Usuario';

  return (
    <div className="mb-6 sm:mb-8">
      <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">
        Bienvenido, {firstName}
      </h2>
      <p className="text-sm sm:text-base text-slate-600">Panel de control de tu barbería</p>
    </div>
  );
}