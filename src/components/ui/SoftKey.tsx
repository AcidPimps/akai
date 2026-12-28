interface SoftKeyProps {
  index: number;
  label?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export function SoftKey({ index, label, disabled, onClick }: SoftKeyProps) {
  return (
    <button
      className="softkey"
      disabled={disabled}
      onClick={onClick}
      aria-label={`F${index}${label ? `: ${label}` : ''}`}
    >
      <span className="softkey-index">F{index}</span>
      {label && <span className="softkey-label">{label}</span>}
    </button>
  );
}
