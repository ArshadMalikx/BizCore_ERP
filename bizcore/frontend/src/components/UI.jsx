import { useState } from 'react';

// ── KPI Card
export function KPICard({ label, value, change, changeType = 'up', color = 'blue', icon }) {
  const colors = {
    blue:   { bar: '#1A6FD4', icon: '#E8F2FD', iconText: '#1A6FD4' },
    green:  { bar: '#1E7D4E', icon: '#E6F5EC', iconText: '#1E7D4E' },
    amber:  { bar: '#B45309', icon: '#FEF3C7', iconText: '#B45309' },
    purple: { bar: '#6D28D9', icon: '#EDE9FE', iconText: '#6D28D9' },
    red:    { bar: '#C0392B', icon: '#FDECEC', iconText: '#C0392B' },
    teal:   { bar: '#0F766E', icon: '#CCFBF1', iconText: '#0F766E' },
  };
  const c = colors[color] || colors.blue;
  return (
    <div style={{ background:'#fff', border:'1px solid #E2E8F0', borderRadius:14, padding:'18px 20px', position:'relative', overflow:'hidden', boxShadow:'0 1px 3px rgba(0,0,0,0.08)', cursor:'default', transition:'transform 0.18s, box-shadow 0.18s' }}
      onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 4px 12px rgba(0,0,0,0.10)'}}
      onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='0 1px 3px rgba(0,0,0,0.08)'}}>
      <div style={{ position:'absolute', top:0, left:0, right:0, height:3, borderRadius:'14px 14px 0 0', background:c.bar }} />
      {icon && <div style={{ position:'absolute', top:16, right:16, width:36, height:36, borderRadius:6, background:c.icon, display:'flex', alignItems:'center', justifyContent:'center', color:c.iconText, fontSize:16 }}>{icon}</div>}
      <div style={{ fontSize:11, fontWeight:600, letterSpacing:'0.05em', textTransform:'uppercase', color:'#94A3B8', marginBottom:8 }}>{label}</div>
      <div style={{ fontSize:26, fontWeight:600, color:'#0F172A', letterSpacing:'-0.5px', lineHeight:1, marginBottom:6 }}>{value}</div>
      {change && <div style={{ fontSize:12, fontWeight:500, color: changeType==='up' ? '#1E7D4E' : changeType==='down' ? '#C0392B' : '#94A3B8' }}>{change}</div>}
    </div>
  );
}

// ── Badge
export function Badge({ children, type = 'blue' }) {
  const styles = {
    green:  { background:'#E6F5EC', color:'#1E7D4E' },
    amber:  { background:'#FEF3C7', color:'#B45309' },
    red:    { background:'#FDECEC', color:'#C0392B' },
    blue:   { background:'#E8F2FD', color:'#1A6FD4' },
    purple: { background:'#EDE9FE', color:'#6D28D9' },
    teal:   { background:'#CCFBF1', color:'#0F766E' },
    gray:   { background:'#F1F5F9', color:'#475569' },
  };
  const s = styles[type] || styles.blue;
  return (
    <span style={{ display:'inline-block', padding:'3px 9px', borderRadius:20, fontSize:11, fontWeight:600, ...s }}>{children}</span>
  );
}

// ── Card
export function Card({ children, style = {}, headerLeft, headerRight }) {
  return (
    <div style={{ background:'#fff', border:'1px solid #E2E8F0', borderRadius:14, boxShadow:'0 1px 3px rgba(0,0,0,0.08)', ...style }}>
      {(headerLeft || headerRight) && (
        <div style={{ padding:'16px 20px 0', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          {headerLeft && <div style={{ fontSize:14, fontWeight:600, color:'#0F172A' }}>{headerLeft}</div>}
          {headerRight}
        </div>
      )}
      <div style={{ padding:20 }}>{children}</div>
    </div>
  );
}

// ── Data Table
export function DataTable({ columns, rows, onRowClick }) {
  return (
    <div style={{ overflowX:'auto' }}>
      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} style={{ fontSize:11, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.04em', color:'#94A3B8', padding:'10px 16px', borderBottom:'1px solid #E2E8F0', textAlign:'left', whiteSpace:'nowrap', background:'#F8FAFC' }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ padding:'32px 16px', textAlign:'center', color:'#94A3B8', fontSize:13 }}>No records found</td></tr>
          ) : rows.map((row, i) => (
            <tr key={i} onClick={() => onRowClick?.(row)}
              style={{ cursor: onRowClick ? 'pointer' : 'default', transition:'background 0.12s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#F8FAFF'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              {columns.map(col => (
                <td key={col.key} style={{ padding:'11px 16px', borderBottom:'1px solid #E2E8F0', color:'#475569' }}>
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Modal
export function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.5)', zIndex:999, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(2px)' }}>
      <div style={{ background:'#fff', borderRadius:14, boxShadow:'0 20px 50px rgba(0,0,0,0.2)', width:500, maxWidth:'95vw', animation:'modalIn 0.2s ease' }}>
        <div style={{ padding:'20px 24px 16px', borderBottom:'1px solid #E2E8F0', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ fontSize:16, fontWeight:600 }}>{title}</div>
          <button onClick={onClose} style={{ width:30, height:30, border:'1px solid #E2E8F0', borderRadius:6, background:'none', cursor:'pointer', fontSize:16, color:'#94A3B8', display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>
        </div>
        <div style={{ padding:'20px 24px' }}>{children}</div>
        {footer && <div style={{ padding:'14px 24px 20px', display:'flex', gap:10, justifyContent:'flex-end', borderTop:'1px solid #E2E8F0' }}>{footer}</div>}
      </div>
    </div>
  );
}

// ── Button
export function Btn({ children, onClick, variant='default', size='md', disabled=false, style={} }) {
  const variants = {
    default: { background:'#fff', color:'#475569', border:'1px solid #E2E8F0' },
    primary: { background:'#1A6FD4', color:'#fff', border:'1px solid #1A6FD4' },
    danger:  { background:'#C0392B', color:'#fff', border:'1px solid #C0392B' },
    ghost:   { background:'transparent', color:'#1A6FD4', border:'none' },
  };
  const sizes = { sm: { padding:'5px 12px', fontSize:12 }, md: { padding:'9px 18px', fontSize:13 }, lg: { padding:'11px 22px', fontSize:14 } };
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ borderRadius:6, fontFamily:'inherit', fontWeight:500, cursor:disabled?'not-allowed':'pointer', opacity:disabled?0.6:1, transition:'all 0.18s', ...variants[variant], ...sizes[size], ...style }}>
      {children}
    </button>
  );
}

// ── Form Input
export function FormInput({ label, type='text', value, onChange, placeholder, options, required }) {
  const inputStyle = { width:'100%', padding:'9px 12px', border:'1px solid #E2E8F0', borderRadius:6, fontFamily:'inherit', fontSize:13, color:'#0F172A', background:'#fff', outline:'none', boxSizing:'border-box' };
  return (
    <div style={{ marginBottom:14 }}>
      {label && <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:5 }}>{label}{required&&<span style={{color:'#C0392B'}}>*</span>}</label>}
      {type === 'select' ? (
        <select value={value} onChange={onChange} style={{ ...inputStyle, appearance:'none' }}>
          {options?.map(o => <option key={o.value || o} value={o.value || o}>{o.label || o}</option>)}
        </select>
      ) : type === 'textarea' ? (
        <textarea value={value} onChange={onChange} placeholder={placeholder} rows={3} style={{ ...inputStyle, resize:'vertical' }} />
      ) : (
        <input type={type} value={value} onChange={onChange} placeholder={placeholder} style={inputStyle} />
      )}
    </div>
  );
}

// ── Toast Container
export function ToastContainer({ toasts, onRemove }) {
  const types = {
    success: { bg:'#1E7D4E', icon:'✓' },
    error:   { bg:'#C0392B', icon:'✕' },
    warning: { bg:'#B45309', icon:'⚠' },
    default: { bg:'#0F172A', icon:'ℹ' },
  };
  return (
    <div style={{ position:'fixed', bottom:24, right:24, zIndex:9999, display:'flex', flexDirection:'column', gap:8 }}>
      {toasts.map(t => {
        const { bg, icon } = types[t.type] || types.default;
        return (
          <div key={t.id} onClick={() => onRemove(t.id)}
            style={{ background:bg, color:'#fff', padding:'12px 18px', borderRadius:10, fontSize:13, boxShadow:'0 4px 12px rgba(0,0,0,0.15)', display:'flex', alignItems:'center', gap:8, maxWidth:320, cursor:'pointer', animation:'toastIn 0.3s ease' }}>
            <span>{icon}</span> {t.message}
          </div>
        );
      })}
    </div>
  );
}

// ── Progress Bar
export function ProgressBar({ label, value, color = '#1A6FD4' }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:10, padding:'6px 0' }}>
      <span style={{ fontSize:12, color:'#475569', width:110, flexShrink:0, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{label}</span>
      <div style={{ flex:1, height:5, background:'#E2E8F0', borderRadius:3, overflow:'hidden' }}>
        <div style={{ width:`${value}%`, height:'100%', background:color, borderRadius:3, transition:'width 1s ease' }} />
      </div>
      <span style={{ fontSize:11, color:'#94A3B8', width:32, textAlign:'right' }}>{value}%</span>
    </div>
  );
}
