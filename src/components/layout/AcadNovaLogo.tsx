import { BrainCircuit, GraduationCap } from 'lucide-react';

interface AcadNovaLogoProps {
  compact?: boolean;
}

export function AcadNovaLogo({ compact = false }: AcadNovaLogoProps) {
  return (
    <div className={`flex items-center ${compact ? 'justify-center' : 'gap-3'}`} aria-label="AcadNova">
      <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 via-brand-500 to-accent-500 text-white shadow-glow shrink-0">
        <BrainCircuit className="w-6 h-6" strokeWidth={1.8} />
        <GraduationCap className="absolute -right-1 -top-1 w-4 h-4 text-white drop-shadow-sm" strokeWidth={2.2} />
      </div>
      {!compact && (
        <div className="overflow-hidden">
          <h1 className="text-sm font-extrabold tracking-tight text-ink-800 dark:text-ink-100 leading-tight whitespace-nowrap">AcadNova</h1>
          <p className="text-[10px] text-ink-400 dark:text-ink-500 font-medium whitespace-nowrap">Smart Academic Helper</p>
        </div>
      )}
    </div>
  );
}
