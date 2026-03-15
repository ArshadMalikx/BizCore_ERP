import { useState } from 'react';
import { useLocation } from 'react-router-dom';

const titles = {
  '/':             'Executive Dashboard',
  '/finance':      'Finance & Accounting',
  '/hr':           'Human Resources',
  '/inventory':    'Inventory Management',
  '/sales':        'Sales & CRM',
  '/reports':      'Reports',
  '/integrations': 'Integrations',
  '/settings':     'Settings',
};

export default function Topbar({ onNotifClick, unreadCount, onExport, onAddRecord, onDateChange }) {
  const { pathname } = useLocation();
  const [search, setSearch] = useState('');

  return (
    <header style={{
      height: 60, background: '#fff', borderBottom: '1px solid #E2E8F0',
      display: 'flex', alignItems: 'center', padding: '0 28px', gap: 14,
      position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    }}>
      <div style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', flex: 1 }}>
        {titles[pathname] || 'BizCore ERP'}
      </div>

      {/* Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#F4F6FA', border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px', width: 220 }}>
        <span style={{ color: '#94A3B8', fontSize: 13 }}>🔍</span>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search modules, data..."
          style={{ border: 'none', background: 'transparent', fontFamily: 'inherit', fontSize: 13, color: '#0F172A', outline: 'none', width: '100%' }}
        />
      </div>

      {/* Live indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94A3B8' }}>
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#1E7D4E', display: 'inline-block', animation: 'livepulse 2s infinite' }} />
        Live
      </div>

      {/* Date range */}
      <select onChange={e => onDateChange?.(e.target.value)}
        style={{ padding: '7px 14px', fontFamily: 'inherit', fontSize: 13, border: '1px solid #E2E8F0', borderRadius: 6, background: '#fff', cursor: 'pointer', color: '#475569' }}>
        <option>This Month</option>
        <option>Last Quarter</option>
        <option>YTD 2026</option>
        <option>Custom Range</option>
      </select>

      {/* Export */}
      <button onClick={onExport}
        style={{ padding: '7px 14px', fontFamily: 'inherit', fontSize: 13, fontWeight: 500, border: '1px solid #E2E8F0', borderRadius: 6, background: '#fff', cursor: 'pointer', color: '#475569', transition: 'background 0.18s' }}>
        Export
      </button>

      {/* Add Record */}
      <button onClick={onAddRecord}
        style={{ padding: '7px 16px', fontFamily: 'inherit', fontSize: 13, fontWeight: 500, border: 'none', borderRadius: 6, background: '#1A6FD4', cursor: 'pointer', color: '#fff', transition: 'background 0.18s' }}>
        + Add Record
      </button>

      {/* Notifications bell */}
      <button onClick={onNotifClick}
        style={{ position: 'relative', width: 36, height: 36, borderRadius: 6, border: '1px solid #E2E8F0', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
        🔔
        {unreadCount > 0 && (
          <span style={{ position: 'absolute', top: 6, right: 7, width: 7, height: 7, borderRadius: '50%', background: '#C0392B', border: '1.5px solid #fff' }} />
        )}
      </button>

      <style>{`
        @keyframes livepulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
      `}</style>
    </header>
  );
}
