import { PipeArt } from './icons.jsx';

export function Card({ title, icon: Icon, action, className = '', children }) {
  return (
    <section className={`card ${className}`}>
      {title && (
        <div className="card-head">
          <h2>
            {Icon && <Icon size={22} className="card-head-icon" />}
            {title}
          </h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ icon: Icon, label, value, unit, tone = 'blue', art = 'wave', fill = false, children }) {
  return (
    <div className={`stat-card tone-${tone}`}>
      <div className="stat-icon"><Icon size={38} {...(fill ? { fill: 'currentColor' } : {})} /></div>
      <div className="stat-body">
        <span className="stat-label">{label}</span>
        <span className="stat-value">
          {value}
          {unit && <small>{unit}</small>}
        </span>
        {children}
      </div>
      {art === 'pipe' ? <PipeArt /> : (
        <svg className="stat-wave" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 40 C40 10 80 60 120 32 S180 8 200 24 V60 H0Z" />
        </svg>
      )}
    </div>
  );
}
