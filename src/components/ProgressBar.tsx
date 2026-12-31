import { faNum } from '../i18n/fa';

export function ProgressBar({
  value,
  label,
  tone = 'blue',
}: {
  value: number;
  label: string;
  tone?: 'blue' | 'yellow' | 'green';
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="progress-wrap">
      <div
        className={`progress-track progress-${tone}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        aria-label={label}
        aria-valuetext={`${faNum(clamped)} درصد`}
      >
        <span className="progress-fill" style={{ width: `${clamped}%` }} />
      </div>
      <span className="progress-label">{faNum(clamped)}٪</span>
    </div>
  );
}
