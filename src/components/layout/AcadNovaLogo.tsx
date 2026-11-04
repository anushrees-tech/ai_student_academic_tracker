interface AcadNovaLogoProps {
  compact?: boolean;
}

export function AcadNovaLogo({ compact = false }: AcadNovaLogoProps) {
  return (
    <div className={`flex items-center ${compact ? 'justify-center' : 'gap-3'}`} aria-label="AcadNova">
      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-ink-800 shadow-sm ring-1 ring-brand-100 dark:ring-brand-500/30 shrink-0 overflow-hidden">
        <img src="/Screenshot_2026-11-04_192319.png" alt="AcadNova logo" className="w-9 h-9 object-contain" />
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
