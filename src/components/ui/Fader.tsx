import { useState } from 'react';

interface FaderProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  onChange?: (value: number) => void;
  disabled?: boolean;
}

export function Fader({ value, min = 0, max = 100, label, onChange, disabled }: FaderProps) {
  const [internal, setInternal] = useState(value);
  const current = onChange ? value : internal;

  return (
    <div className="fader" aria-label={label}>
      {label && <label className="fader-label">{label}</label>}
      <input
        type="range"
        min={min}
        max={max}
        value={current}
        disabled={disabled}
        onChange={(e) => {
          const v = Number(e.target.value);
          if (onChange) onChange(v);
          else setInternal(v);
        }}
        aria-label={label}
      />
      <span className="fader-value mono">{current}</span>
    </div>
  );
}
