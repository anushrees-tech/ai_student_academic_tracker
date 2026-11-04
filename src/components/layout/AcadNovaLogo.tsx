interface AcadNovaLogoProps {
  compact?: boolean;
}

export function AcadNovaLogo({ compact = false }: AcadNovaLogoProps) {
  return (
    <div className={`flex items-center ${compact ? 'justify-center' : 'gap-3'}`} aria-label="AcadNova">
      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-500 via-brand-400 to-accent-400 p-[2px] shadow-glow shrink-0">
        <div className="flex items-center justify-center w-full h-full rounded-[14px] bg-white dark:bg-ink-800 overflow-hidden">
          <img src="/Screenshot_2026-11-04_192319.png" alt="AcadNova logo" className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
        </div>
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
