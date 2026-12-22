interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  activeColor?: 'charcoal' | 'pine' | 'cobalt' | 'amber' | 'red';
  disabled?: boolean;
  size?: 'sm' | 'md';
}

const COLOR_MAP: Record<NonNullable<ToggleSwitchProps['activeColor']>, string> = {
  charcoal: 'bg-charcoal',
  pine: 'bg-pine',
  cobalt: 'bg-cobalt',
  amber: 'bg-amber-warn',
  red: 'bg-red-alert',
};

export function ToggleSwitch({
  checked,
  onChange,
  label,
  activeColor = 'pine',
  disabled = false,
  size = 'md',
}: ToggleSwitchProps) {
  const trackClasses = size === 'sm' ? 'h-5 w-9' : 'h-7 w-12';
  const thumbClasses = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5';
  const translateChecked = size === 'sm' ? 'translate-x-4.5' : 'translate-x-6';
  const translateUnchecked = 'translate-x-1';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`group relative inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
        disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'
      }`}
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex ${trackClasses} shrink-0 items-center rounded-full transition-colors duration-150 ${
          checked
            ? COLOR_MAP[activeColor]
            : 'bg-[#C4BDB1] shadow-[inset_0_1px_2px_rgba(31,36,33,0.22)]'
        }`}
      >
        <span
          className={`inline-block ${thumbClasses} transform rounded-full bg-ivory shadow-[0_1px_3px_rgba(31,36,33,0.3)] transition-transform duration-150 ease-out ${
            checked ? translateChecked : translateUnchecked
          }`}
        />
      </span>
    </button>
  );
}
