const NOTIFS = [
  { id:1, msg:'Nova Logistics deal closed — invoice auto-created in Finance', time:'2 min ago', icon:'✓', bg:'#D1FAE5', unread:true },
  { id:2, msg:'Components stock at 22% — reorder recommended immediately', time:'18 min ago', icon:'!', bg:'#FEF3C7', unread:true },
  { id:3, msg:'Vertex Industries deal value updated: $440K → $480K', time:'1 hr ago', icon:'↑', bg:'#DBEAFE', unread:true },
  { id:4, msg:'6 new employee records added to HR module', time:'3 hrs ago', icon:'👤', bg:'#EDE9FE', unread:false },
  { id:5, msg:'Q1 2026 executive report generated and ready', time:'Today, 9:42 AM', icon:'📊', bg:'#CCFBF1', unread:false },
  { id:6, msg:'Payroll of $2.1M processed successfully for March', time:'Yesterday', icon:'$', bg:'#D1FAE5', unread:false },
];

export default function NotifPanel({ open, onClose, onMarkAll }) {
  return (
    <div style={{
      position: 'fixed', top: 60, right: 0, width: 340,
      height: 'calc(100vh - 60px)', background: '#fff',
      borderLeft: '1px solid #E2E8F0', boxShadow: '-4px 0 12px rgba(0,0,0,0.08)',
      zIndex: 80, transform: open ? 'translateX(0)' : 'translateX(100%)',
      transition: 'transform 0.2s ease', overflowY: 'auto',
    }}>
      <div style={{ padding: '16px 18px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, background: '#fff' }}>
        <div style={{ fontSize: 14, fontWeight: 600 }}>Notifications</div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={onMarkAll} style={{ fontSize: 12, color: '#1A6FD4', border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>Mark all read</button>
          <button onClick={onClose} style={{ fontSize: 16, color: '#94A3B8', border: 'none', background: 'none', cursor: 'pointer' }}>✕</button>
        </div>
      </div>
      {NOTIFS.map(n => (
        <div key={n.id} style={{ padding: '14px 18px', borderBottom: '1px solid #E2E8F0', display: 'flex', gap: 10, cursor: 'pointer', background: n.unread ? '#F0F7FF' : '#fff', transition: 'background 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.background = n.unread ? '#E6F2FF' : '#F8FAFC'}
          onMouseLeave={e => e.currentTarget.style.background = n.unread ? '#F0F7FF' : '#fff'}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: n.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>{n.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, lineHeight: 1.4, color: '#0F172A' }}>{n.msg}</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 3 }}>{n.time}</div>
          </div>
          {n.unread && <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#1A6FD4', flexShrink: 0, marginTop: 5 }} />}
        </div>
      ))}
    </div>
  );
}
