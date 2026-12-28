import { useState } from 'react';

interface NumericInputProps {
  value: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
  mono?: boolean;
}

export function NumericInput({
  value,
  label,
  placeholder,
  disabled,
  onChange,
  mono = true,
}: NumericInputProps) {
  const [internal, setInternal] = useState(value);
  const current = onChange ? value : internal;

  return (
    <div className="numeric-input">
      {label && <label className="label">{label}</label>}
      <input
        type="text"
        className={`input-akai ${mono ? 'mono' : ''}`}
        value={current}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => {
          if (onChange) onChange(e.target.value);
          else setInternal(e.target.value);
        }}
        aria-label={label}
      />
    </div>
  );
}
