import { NavLink } from 'react-router-dom';
import {
  Bell, ChevronDown, CircleHelp, CircleUser, Droplet, Factory, FlaskConical,
  LayoutGrid, Waves, Zap,
} from 'lucide-react';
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
          <button className="icon-btn" aria-label="ជូនដំណឹង">
            <Bell size={22} />
            <span className="notif-dot" />
          </button>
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
