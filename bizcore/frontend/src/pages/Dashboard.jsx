import { useEffect, useState, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import { KPICard, Card, Badge, ProgressBar } from '../components/UI';
import { getKPIs, getRecentTransactions, getAIInsights } from '../utils/api';

Chart.register(...registerables);

const fmtMoney = n => n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(0)}K` : `$${n}`;

export default function Dashboard() {
  const [kpis,  setKpis]  = useState(null);
  const [txns,  setTxns]  = useState([]);
  const [insights, setInsights] = useState([]);
  const revenueRef = useRef(null);
  const deptRef    = useRef(null);
  const chartRefs  = useRef({});

  useEffect(() => {
    // Fetch live data, fall back to demo data on error
    getKPIs().then(r => setKpis(r.data.data)).catch(() => setKpis({
      totalRevenue: 2840000, activeEmployees: 348, inventoryValue: 1120000,
      openDeals: 127, pipelineValue: 4700000, winRate: 62, lowStockAlerts: 23,
    }));
    getRecentTransactions().then(r => setTxns(r.data.data)).catch(() => setTxns([
      { _id:1, client:'Acme Corp',       total: 48200,  status:'paid' },
      { _id:2, client:'Warehouse Restock', total:-12800, status:'pending' },
      { _id:3, client:'SaaS Subscriptions',total:-3400, status:'paid' },
      { _id:4, client:'Global Trade Ltd',  total: 91500, status:'processing' },
      { _id:5, client:'Equipment Lease',   total:-7200,  status:'paid' },
    ]));
    getAIInsights().then(r => setInsights(r.data.data)).catch(() => setInsights([
      { color:'#1A6FD4', message:'Q2 revenue projected at $3.2M — 13% above target based on pipeline velocity.' },
      { color:'#C0392B', message:'Components stock at 22% — reorder within 5 days to avoid stockout.' },
      { color:'#1E7D4E', message:'Employee satisfaction up 8pts after remote policy change.' },
      { color:'#6D28D9', message:'Consolidate 3 SaaS tools — estimated $14K/yr savings opportunity.' },
    ]));
  }, []);

  useEffect(() => {
    if (!revenueRef.current) return;
    if (chartRefs.current.revenue) chartRefs.current.revenue.destroy();
    chartRefs.current.revenue = new Chart(revenueRef.current, {
      type: 'bar',
      data: {
        labels: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
        datasets: [
          { label:'Actual', data:[2100,2380,2050,2600,2490,2840], backgroundColor:'#1A6FD4', borderRadius:5 },
          { label:'Target', data:[2200,2200,2200,2500,2500,2500], backgroundColor:'#E2E8F0', borderRadius:5 },
        ],
      },
      options: {
        responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{ display:false } },
        scales:{ y:{ ticks:{ callback: v=>'$'+v/1000+'K' }, grid:{ color:'#F1F5F9' }, border:{display:false} }, x:{ grid:{display:false} } },
      },
    });
    if (chartRefs.current.dept) chartRefs.current.dept.destroy();
    chartRefs.current.dept = new Chart(deptRef.current, {
      type: 'doughnut',
      data: {
        labels: ['Sales','Operations','Engineering','Finance','Other'],
        datasets:[{ data:[38,24,18,14,6], backgroundColor:['#1A6FD4','#1E7D4E','#6D28D9','#B45309','#94A3B8'], borderWidth:2, borderColor:'#fff' }],
      },
      options: { responsive:true, maintainAspectRatio:false, cutout:'70%', plugins:{ legend:{ display:false } } },
    });
    return () => { chartRefs.current.revenue?.destroy(); chartRefs.current.dept?.destroy(); };
  }, []);

  const statusBadge = s => {
    const map = { paid:'green', pending:'amber', processing:'blue', overdue:'red' };
    return <Badge type={map[s]||'gray'}>{s}</Badge>;
  };

  return (
    <div>
      {/* KPI Grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        <KPICard label="Total Revenue"    value={kpis ? fmtMoney(kpis.totalRevenue)    : '...'} change="▲ 12.4% vs last month" changeType="up"  color="blue"   icon="💰" />
        <KPICard label="Active Employees" value={kpis ? kpis.activeEmployees            : '...'} change="▲ 6 new hires"         changeType="up"  color="green"  icon="👥" />
        <KPICard label="Inventory Value"  value={kpis ? fmtMoney(kpis.inventoryValue)  : '...'} change="▼ 3.1% stock used"     changeType="down" color="amber" icon="📦" />
        <KPICard label="Open Sales Deals" value={kpis ? kpis.openDeals                 : '...'} change="▲ 18 new this week"    changeType="up"  color="purple" icon="📈" />
      </div>

      {/* Charts Row */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16, marginBottom:20 }}>
        <Card headerLeft="Revenue vs Target"
          headerRight={
            <div style={{ display:'flex', gap:12, fontSize:11, color:'#94A3B8' }}>
              <span style={{ display:'flex', alignItems:'center', gap:4 }}><span style={{ width:10, height:10, borderRadius:2, background:'#1A6FD4', display:'inline-block' }}/> Actual</span>
              <span style={{ display:'flex', alignItems:'center', gap:4 }}><span style={{ width:10, height:10, borderRadius:2, background:'#E2E8F0', display:'inline-block' }}/> Target</span>
            </div>
          }>
          <div style={{ position:'relative', height:220 }}><canvas ref={revenueRef}/></div>
        </Card>
        <Card headerLeft="Revenue by Dept">
          <div style={{ position:'relative', height:200 }}><canvas ref={deptRef}/></div>
        </Card>
      </div>

      {/* Bottom Grid */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:16 }}>
        {/* Transactions */}
        <Card headerLeft="Recent Transactions">
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead>
              <tr>{['Description','Amount','Status'].map(h=><th key={h} style={{ fontSize:11, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.04em', color:'#94A3B8', padding:'8px 0', borderBottom:'1px solid #E2E8F0', textAlign:'left' }}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {txns.map((t,i) => (
                <tr key={t._id||i}>
                  <td style={{ padding:'9px 0', borderBottom:'1px solid #E2E8F0', color:'#475569', fontSize:12 }}>{t.client||t.description}</td>
                  <td style={{ padding:'9px 0', borderBottom:'1px solid #E2E8F0', fontWeight:600, fontSize:12, color: t.total<0?'#C0392B':'#0F172A' }}>{t.total<0?'-':''}${Math.abs(t.total).toLocaleString()}</td>
                  <td style={{ padding:'9px 0', borderBottom:'1px solid #E2E8F0' }}>{statusBadge(t.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {/* Inventory */}
        <Card headerLeft="Inventory Levels">
          <ProgressBar label="Electronics"   value={78} color="#1A6FD4" />
          <ProgressBar label="Raw Materials" value={45} color="#1E7D4E" />
          <ProgressBar label="Packaging"     value={91} color="#1E7D4E" />
          <ProgressBar label="Components"    value={22} color="#C0392B" />
          <ProgressBar label="Finished Goods"value={61} color="#B45309" />
        </Card>

        {/* AI Insights */}
        <Card headerLeft="AI Insights"
          headerRight={<span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 10px', background:'#EDE9FE', color:'#6D28D9', fontSize:11, fontWeight:600, borderRadius:20 }}>✦ AI</span>}>
          {insights.map((ins, i) => (
            <div key={i} style={{ display:'flex', gap:10, padding:'10px 0', borderBottom: i<insights.length-1?'1px solid #E2E8F0':'none' }}>
              <div style={{ width:7, height:7, borderRadius:'50%', background:ins.color, flexShrink:0, marginTop:5 }} />
              <div style={{ fontSize:12, lineHeight:1.5, color:'#475569' }} dangerouslySetInnerHTML={{ __html: ins.message.replace(/^(\w+[^:]+:)/,'<strong style="color:#0F172A">$1</strong>') }} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
