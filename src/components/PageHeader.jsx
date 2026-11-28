import { useRef } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { formatDateKm } from '../utils/format.js';

export function DatePill({ prefix = '' }) {
  const { date, setDate } = useData();
  const ref = useRef(null);
  const open = () => (ref.current?.showPicker ? ref.current.showPicker() : ref.current?.focus());
  return (
    <div className="pill-field" onClick={open} role="button" tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && open()}>
      <CalendarDays size={18} />
      <span>{prefix}{formatDateKm(date)}</span>
      <ChevronDown size={16} />
      <input ref={ref} type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)}
        className="hidden-date" tabIndex={-1} aria-label="ជ្រើសរើសកាលបរិច្ឆេទ" />
    </div>
  );
}

export default function PageHeader({ icon: Icon, title, subtitle, children, boxed = true, soft = false }) {
  return (
    <div className="page-header">
      <div className="page-title">
        <div className={boxed ? (soft ? 'title-icon boxed soft' : 'title-icon boxed') : 'title-icon'}>
          <Icon size={boxed ? 30 : 34} />
        </div>
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="page-actions no-print-actions">{children}</div>
    </div>
  );
}
