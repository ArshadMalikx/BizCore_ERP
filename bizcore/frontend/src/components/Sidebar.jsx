import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/',            label: 'Dashboard',       icon: '⬛', group: 'Core' },
  { to: '/finance',     label: 'Finance',          icon: '◆',  group: 'Core' },
  { to: '/hr',          label: 'Human Resources',  icon: '●',  group: 'Core' },
  { to: '/inventory',   label: 'Inventory',        icon: '▣',  group: 'Core' },
  { to: '/sales',       label: 'Sales & CRM',      icon: '▲',  group: 'Core', badge: 3 },
  { to: '/reports',     label: 'Reports',          icon: '□',  group: 'Tools' },
  { to: '/integrations',label: 'Integrations',     icon: '⬡',  group: 'Tools' },
  { to: '/settings',    label: 'Settings',         icon: '◉',  group: 'System' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const groups = [...new Set(navItems.map(n => n.group))];

  return (
    <nav style={{
      width: 230, background: '#0F172A', color: '#94A3B8',
      display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 20px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: 17, fontWeight: 700, color: '#fff', letterSpacing: '-0.3px' }}>BizCore ERP</div>
        <div style={{ fontSize: 10, color: '#64748B', marginTop: 2, letterSpacing: '0.04em' }}>Unified Management Suite</div>
      </div>

      {/* Nav */}
      <div style={{ flex: 1, padding: '14px 0', overflowY: 'auto' }}>
        {groups.map(group => (
          <div key={group}>
            <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', padding: '10px 20px 4px' }}>
              {group}
            </div>
            {navItems.filter(n => n.group === group).map(item => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 20px', fontSize: 13, textDecoration: 'none',
                  color: isActive ? '#fff' : '#94A3B8',
                  background: isActive ? 'rgba(26,111,212,0.12)' : 'transparent',
                  borderLeft: `3px solid ${isActive ? '#1A6FD4' : 'transparent'}`,
                  transition: 'all 0.18s',
                })}>
                <span style={{ fontSize: 14, width: 16, textAlign: 'center', opacity: 0.8 }}>{item.icon}</span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge && (
                  <span style={{ background: '#C0392B', color: '#fff', fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 20 }}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </div>

      {/* User footer */}
      <div style={{ padding: '14px 16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#1A6FD4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
            {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'AM'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, color: '#CBD5E1', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'Arshad M.'}</div>
            <div style={{ fontSize: 11, color: '#64748B', textTransform: 'capitalize' }}>{user?.role || 'admin'}</div>
          </div>
          <button onClick={logout} title="Logout"
            style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', fontSize: 16, padding: 4, lineHeight: 1 }}>
            ↩
          </button>
        </div>
      </div>
    </nav>
  );
}
