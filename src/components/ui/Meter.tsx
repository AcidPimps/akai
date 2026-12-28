interface MeterProps {
  segments: number;
  active: number;
  danger?: number;
  label?: string;
}

export function Meter({ segments, active, danger = 0, label }: MeterProps) {
  return (
    <div
      className="meter"
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={segments}
      aria-valuenow={active}
    >
      {Array.from({ length: segments }, (_, i) => {
        const idx = i + 1;
        const isActive = idx <= active;
        const isDanger = danger > 0 && idx > segments - danger;
        return (
          <div
            key={i}
            className={`meter-seg ${isActive ? 'active' : ''} ${isDanger && isActive ? 'danger' : ''}`}
          />
        );
      })}
    </div>
  );
}
