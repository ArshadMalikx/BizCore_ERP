import { useEffect, useRef, useState } from 'react';
import { Chart, registerables } from 'chart.js';
import { KPICard, Card, DataTable, Badge, Btn } from '../components/UI';
import { getInvoices, updateInvoice } from '../utils/api';

Chart.register(...registerables);

const DEMO_INVOICES = [
  { _id:'1', client:'Acme Corp',        invoiceNumber:'INV-2024-089', total:48200,  dueDate:'2026-03-10', status:'paid' },
  { _id:'2', client:'Global Trade Ltd', invoiceNumber:'INV-2024-091', total:91500,  dueDate:'2026-03-18', status:'processing' },
  { _id:'3', client:'NexGen Systems',   invoiceNumber:'INV-2024-085', total:23750,  dueDate:'2026-03-01', status:'overdue' },
  { _id:'4', client:'Horizon Logistics',invoiceNumber:'INV-2024-093', total:67300,  dueDate:'2026-03-25', status:'pending' },
];

export default function Finance({ toast }) {
  const [invoices, setInvoices] = useState([]);
  const plRef   = useRef(null);
  const costRef = useRef(null);
  const charts  = useRef({});

  useEffect(() => {
    getInvoices().then(r => setInvoices(r.data.data)).catch(() => setInvoices(DEMO_INVOICES));
  }, []);

  useEffect(() => {
    if (!plRef.current) return;
    if (charts.current.pl) charts.current.pl.destroy();
    charts.current.pl = new Chart(plRef.current, {
      type:'line',
      data:{ labels:['Jan','Feb','Mar'],
        datasets:[
          { label:'Revenue', data:[2200,2490,2840], borderColor:'#1A6FD4', backgroundColor:'rgba(26,111,212,0.07)', fill:true, tension:0.4, pointRadius:4, pointBackgroundColor:'#1A6FD4' },
          { label:'Costs',   data:[1540,1680,1180], borderColor:'#C0392B', backgroundColor:'rgba(192,57,43,0.05)',  fill:true, tension:0.4, pointRadius:4, pointBackgroundColor:'#C0392B' },
        ]},
      options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}},
        scales:{ y:{ ticks:{ callback:v=>'$'+v+'K' }, grid:{ color:'#F1F5F9' }, border:{display:false} }, x:{ grid:{display:false} } }},
    });
    if (charts.current.cost) charts.current.cost.destroy();
    charts.current.cost = new Chart(costRef.current, {
      type:'doughnut',
      data:{ labels:['Payroll 42%','COGS 28%','Ops 14%','Mktg 10%','R&D 6%'],
        datasets:[{ data:[42,28,14,10,6], backgroundColor:['#6D28D9','#1A6FD4','#1E7D4E','#B45309','#C0392B'], borderWidth:2, borderColor:'#fff' }]},
      options:{ responsive:true, maintainAspectRatio:false, cutout:'65%',
        plugins:{ legend:{ display:true, position:'right', labels:{ font:{size:11}, padding:10, boxWidth:10 } }} },
    });
    return () => { charts.current.pl?.destroy(); charts.current.cost?.destroy(); };
  }, []);

  const handleStatusChange = async (inv, newStatus) => {
    try {
      await updateInvoice(inv._id, { status: newStatus });
      setInvoices(prev => prev.map(i => i._id === inv._id ? { ...i, status: newStatus } : i));
      toast?.(`Invoice ${inv.invoiceNumber} marked as ${newStatus}`, 'success');
    } catch { toast?.('Update failed', 'error'); }
  };

  const badgeType = { paid:'green', pending:'amber', processing:'blue', overdue:'red', draft:'gray' };

  const columns = [
    { key:'client',        label:'Client',     render: v => <strong>{v}</strong> },
    { key:'invoiceNumber', label:'Invoice #',  render: v => <span style={{ fontFamily:'monospace', fontSize:12 }}>{v}</span> },
    { key:'total',         label:'Amount',     render: v => `$${Number(v).toLocaleString()}` },
    { key:'dueDate',       label:'Due Date',   render: v => new Date(v).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}) },
    { key:'status',        label:'Status',     render: v => <Badge type={badgeType[v]||'gray'}>{v}</Badge> },
    { key:'_id',           label:'Action',
      render: (_, row) => (
        <div style={{ display:'flex', gap:6 }}>
          {row.status !== 'paid'    && <Btn size="sm" onClick={()=>handleStatusChange(row,'paid')}>Mark paid</Btn>}
          {row.status === 'overdue' && <Btn size="sm" variant="danger" onClick={()=>toast?.(`Escalation sent for ${row.client}`,'warning')}>Escalate</Btn>}
          <Btn size="sm" onClick={()=>toast?.('Invoice downloading...','success')}>↓</Btn>
        </div>
      )},
  ];

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        <KPICard label="Net Profit"          value="$642K"  change="▲ 9.2% MoM"         changeType="up"   color="blue"   />
        <KPICard label="Operating Costs"     value="$1.18M" change="▼ 2.1% optimized"   changeType="up"   color="red"    />
        <KPICard label="Accounts Receivable" value="$384K"  change="14 overdue invoices" changeType="down" color="amber"  />
        <KPICard label="Cash Flow"           value="$218K"  change="▲ Healthy buffer"   changeType="up"   color="green"  />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:20 }}>
        <Card headerLeft="Monthly P&L">
          <div style={{ position:'relative', height:230 }}><canvas ref={plRef}/></div>
        </Card>
        <Card headerLeft="Cost Breakdown">
          <div style={{ position:'relative', height:230 }}><canvas ref={costRef}/></div>
        </Card>
      </div>

      <Card headerLeft="Outstanding Invoices"
        headerRight={<Btn variant="primary" size="sm">+ New Invoice</Btn>}>
        <DataTable columns={columns} rows={invoices} />
      </Card>
    </div>
  );
}
