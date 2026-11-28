import { CircleCheck, Info, OctagonAlert, TriangleAlert, X } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';

const ICON = { danger: OctagonAlert, warn: TriangleAlert, ok: CircleCheck, info: Info };

export default function Toasts() {
  const { toasts, dismissToast } = useData();
  return (
    <div className="toast-stack no-print" aria-live="assertive">
      {toasts.map((t) => {
        const Icon = ICON[t.tone] || Info;
        return (
          <div key={t.id} className={`toast ${t.tone}`} role="alert">
            <Icon size={22} />
            <span>{t.message}</span>
            <button onClick={() => dismissToast(t.id)} aria-label="បិទ"><X size={16} /></button>
          </div>
        );
      })}
    </div>
  );
}
