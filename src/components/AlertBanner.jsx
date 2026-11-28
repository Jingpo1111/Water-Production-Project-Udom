import { Link } from 'react-router-dom';
import { BellRing, OctagonAlert, TriangleAlert } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { num } from '../utils/format.js';

/** Red/orange banner listing chemicals that are out of stock or running low. */
export default function AlertBanner({ onAction }) {
  const { alerts } = useData();
  if (!alerts.length) return null;
  const hasOut = alerts.some((a) => a.state === 'out');

  return (
    <section className={`alert-banner ${hasOut ? 'danger' : 'warn'}`} role="alert">
      <div className="alert-head">
        <BellRing size={22} />
        <b>{hasOut ? 'ការជូនដំណឹង៖ មានសារធាតុគីមីអស់ស្តុក!' : 'ការជូនដំណឹង៖ ស្តុកសារធាតុគីមីជិតអស់'}</b>
      </div>
      <ul>
        {alerts.map(({ chemical: c, state }) => (
          <li key={c.id} className={state}>
            {state === 'out' ? <OctagonAlert size={18} /> : <TriangleAlert size={18} />}
            <span className="alert-text">
              <b>{c.name}</b>{' '}
              {state === 'out' ? 'អស់ស្តុកហើយ (0 kg)' : `ជិតអស់ — នៅសល់ ${num(c.stock)} kg (កម្រិតជូនដំណឹង ${num(c.minStock)} kg)`}
            </span>
            {onAction ? (
              <button className="btn mini-btn" onClick={() => onAction(c.id)}>បន្ថែមស្តុក</button>
            ) : (
              <Link className="btn mini-btn" to="/chemicals">បន្ថែមស្តុក</Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
