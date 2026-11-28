import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Bell, ChevronDown, CircleHelp, CircleUser, Droplet, Factory, FlaskConical,
  LayoutGrid, Moon, OctagonAlert, Sun, TriangleAlert, Waves, Zap,
} from 'lucide-react';
import { useTheme } from '../utils/useTheme.js';
import { useData } from '../context/DataContext.jsx';
import { num } from '../utils/format.js';
import Logo from './Logo.jsx';
import PlantBanner from './PlantBanner.jsx';

const NAV = [
  { to: '/', label: 'ផ្ទាំងគ្រប់គ្រង', icon: LayoutGrid, end: true },
  { to: '/production', label: 'ផលិតកម្ម', icon: Factory },
  { to: '/quality', label: 'គុណភាពទឹក', icon: Droplet },
  { to: '/chemicals', label: 'ស្តុកសារធាតុគីមី', icon: FlaskConical },
  { to: '/distribution', label: 'ការចែកចាយទឹក', icon: Waves },
  { to: '/energy', label: 'ថាមពលអគ្គិសនី', icon: Zap },
];

export default function Header() {
  const { alerts } = useData();
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  const [open, setOpen] = useState(false);
  return (
    <header className="header no-print">
      <div className="topbar">
        <PlantBanner />
        <div className="brand">
          <Logo size={46} />
          <div className="brand-text">
            <span className="brand-name">AquaFlow</span>
            <span className="brand-sub">ប្រព័ន្ធគ្រប់គ្រងរោងចក្រផលិតទឹកស្អាត</span>
          </div>
          <span className="brand-divider" />
          <span className="brand-badge">Water Treatment Plant System</span>
        </div>

        <div className="topbar-right">
          <button className="icon-btn theme-btn" onClick={toggle} aria-pressed={dark}
            aria-label={dark ? 'ប្តូរទៅទម្រង់ភ្លឺ' : 'ប្តូរទៅទម្រង់ងងឹត'} title={dark ? 'ទម្រង់ភ្លឺ (Light)' : 'ទម្រង់ងងឹត (Dark)'}>
            {dark ? <Sun size={22} /> : <Moon size={22} />}
          </button>
          <div className="bell-wrap">
            <button className="icon-btn" aria-label="ជូនដំណឹង" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
              <Bell size={22} />
              {alerts.length > 0 && <span className="notif-count">{alerts.length}</span>}
            </button>
            {open && (
              <>
                <div className="bell-backdrop" onClick={() => setOpen(false)} />
                <div className="bell-menu" role="menu">
                  <div className="bell-title">ការជូនដំណឹង</div>
                  {alerts.length === 0 && <div className="bell-empty">គ្មានការជូនដំណឹង — ស្តុកទាំងអស់គ្រប់គ្រាន់</div>}
                  {alerts.map(({ chemical: c, state }) => (
                    <Link key={c.id} to="/chemicals" className={`bell-item ${state}`} onClick={() => setOpen(false)}>
                      {state === 'out' ? <OctagonAlert size={20} /> : <TriangleAlert size={20} />}
                      <span>
                        <b>{c.name}</b>
                        <small>{state === 'out' ? 'អស់ស្តុកហើយ' : `ជិតអស់ — នៅសល់ ${num(c.stock)} kg`}</small>
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
          <button className="icon-btn hide-sm" aria-label="ជំនួយ">
            <CircleHelp size={22} />
          </button>
          <button className="user-btn">
            <CircleUser size={30} />
            <span className="hide-sm">អ្នកគ្រប់គ្រង</span>
            <ChevronDown size={16} />
          </button>
        </div>
      </div>

      <nav className="nav" aria-label="ម៉ឺនុយមេ">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
