// ── HR PAGE ───────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react';
import { Chart, registerables } from 'chart.js';
import { KPICard, Card, DataTable, Badge, Btn } from '../components/UI';
import { getDeals, getPipeline, getInventoryStats, syncIntegration } from '../utils/api';

Chart.register(...registerables);

// ── HR ────────────────────────────────────────────────────────────────
export function HR({ toast }) {
  const hrRef = useRef(null);
  const chartRef = useRef(null);
  useEffect(() => {
    if (!hrRef.current) return;
    if (chartRef.current) chartRef.current.destroy();
    chartRef.current = new Chart(hrRef.current, {
      type:'line',
      data:{ labels:['Sep','Oct','Nov','Dec','Jan','Feb','Mar'],
        datasets:[{ label:'Headcount', data:[318,324,328,336,340,342,348], borderColor:'#1E7D4E', backgroundColor:'rgba(30,125,78,0.08)', fill:true, tension:0.4, pointRadius:4, pointBackgroundColor:'#1E7D4E' }]},
      options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}},
        scales:{ y:{ min:300, grid:{color:'#F1F5F9'}, border:{display:false} }, x:{grid:{display:false}} }},
    });
    return () => chartRef.current?.destroy();
  }, []);

  const DEPTS = [
    { initials:'EN', bg:'#DBEAFE', color:'#1D4ED8', name:'Engineering',  count:'94 employees · 4 open' },
    { initials:'SA', bg:'#FCE7F3', color:'#9D174D', name:'Sales',        count:'67 employees · 3 open' },
    { initials:'OP', bg:'#D1FAE5', color:'#065F46', name:'Operations',   count:'81 employees · 2 open' },
    { initials:'HR', bg:'#EDE9FE', color:'#5B21B6', name:'HR & Admin',   count:'28 employees · 1 open' },
    { initials:'FI', bg:'#CCFBF1', color:'#0F766E', name:'Finance',      count:'42 employees · 1 open' },
    { initials:'MK', bg:'#FEF3C7', color:'#92400E', name:'Marketing',    count:'36 employees · 1 open' },
  ];

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        <KPICard label="Total Headcount" value="348"    change="▲ 6 this month"    changeType="up"      color="green"  />
        <KPICard label="Attrition Rate"  value="4.2%"  change="▼ Down 1.8%"       changeType="up"      color="blue"   />
        <KPICard label="Avg Tenure"      value="3.4 yrs" change="— Stable"         changeType="neutral" color="teal"   />
        <KPICard label="Open Positions"  value="12"    change="4 critical roles"   changeType="down"    color="amber"  />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:20 }}>
        {DEPTS.map(d => (
          <div key={d.name} style={{ background:'#F8FAFC', border:'1px solid #E2E8F0', borderRadius:10, padding:'12px 14px', display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:38, height:38, borderRadius:'50%', background:d.bg, color:d.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, flexShrink:0 }}>{d.initials}</div>
            <div>
              <div style={{ fontSize:13, fontWeight:600, color:'#0F172A' }}>{d.name}</div>
              <div style={{ fontSize:11, color:'#94A3B8' }}>{d.count}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <Card headerLeft="Headcount Trend">
          <div style={{ position:'relative', height:220 }}><canvas ref={hrRef}/></div>
        </Card>
        <Card headerLeft="Pending Actions">
          {[
            { dot:'#B45309', text:'<strong>4 offer letters</strong> pending approval — deadline Mar 20' },
            { dot:'#1A6FD4', text:'<strong>Q1 reviews due</strong> — 62 of 348 employees pending submission' },
            { dot:'#1E7D4E', text:'<strong>Payroll processed</strong> — $2.1M disbursed on Mar 1. All clear.' },
          ].map((item,i) => (
            <div key={i} style={{ display:'flex', gap:10, padding:'10px 0', borderBottom: i<2?'1px solid #E2E8F0':'none' }}>
              <div style={{ width:7, height:7, borderRadius:'50%', background:item.dot, flexShrink:0, marginTop:5 }} />
              <div style={{ fontSize:12, lineHeight:1.5, color:'#475569' }} dangerouslySetInnerHTML={{ __html:item.text }} />
            </div>
          ))}
          <div style={{ marginTop:14 }}>
            <Btn variant="primary" onClick={() => toast?.('Opening payroll module...','success')}>Process payroll</Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── INVENTORY ─────────────────────────────────────────────────────────
export function Inventory({ toast }) {
  const stockRef = useRef(null);
  const catRef   = useRef(null);
  const charts   = useRef({});

  useEffect(() => {
    if (!stockRef.current) return;
    if (charts.current.stock) charts.current.stock.destroy();
    charts.current.stock = new Chart(stockRef.current, {
      type:'bar',
      data:{ labels:['Mar 1','Mar 5','Mar 9','Mar 13','Mar 17','Mar 21','Mar 25'],
        datasets:[
          { label:'Inbound',  data:[280,150,420,310,190,360,240],                             backgroundColor:'#1E7D4E', borderRadius:4 },
          { label:'Outbound', data:[-180,-220,-310,-190,-280,-240,-310], backgroundColor:'#C0392B', borderRadius:4 },
        ]},
      options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}},
        scales:{ y:{ ticks:{callback:v=>Math.abs(v)+'u'}, grid:{color:'#F1F5F9'}, border:{display:false} }, x:{grid:{display:false}} }},
    });
    if (charts.current.cat) charts.current.cat.destroy();
    charts.current.cat = new Chart(catRef.current, {
      type:'pie',
      data:{ labels:['Electronics','Raw Mat.','Packaging','Components','Finished'],
        datasets:[{ data:[31,22,18,14,15], backgroundColor:['#1A6FD4','#1E7D4E','#6D28D9','#C0392B','#B45309'], borderWidth:2, borderColor:'#fff' }]},
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{ display:true, position:'right', labels:{ font:{size:11}, padding:8, boxWidth:10 } } }},
    });
    return () => { charts.current.stock?.destroy(); charts.current.cat?.destroy(); };
  }, []);

  const critical = [
    { name:'MCU Microcontrollers', sku:'EL-MCU-302', stock:'48 units',  reorder:'200 units', status:'red' },
    { name:'Copper Wire 2mm',      sku:'RM-CW-02',   stock:'120 kg',    reorder:'150 kg',    status:'amber' },
    { name:'HDMI Cables 2m',       sku:'EL-HD-200',  stock:'340 units', reorder:'500 units', status:'amber' },
    { name:'Bubble Wrap Rolls',    sku:'PK-BW-R1',   stock:'1,200 m',   reorder:'800 m',     status:'green' },
  ];
  const cols = [
    { key:'name',   label:'Item',          render: v => <strong>{v}</strong> },
    { key:'sku',    label:'SKU',           render: v => <span style={{fontFamily:'monospace',fontSize:12}}>{v}</span> },
    { key:'stock',  label:'In Stock' },
    { key:'reorder',label:'Reorder Point' },
    { key:'status', label:'Status',        render: v => <Badge type={v}>{v==='red'?'Critical':v==='amber'?'Low':'OK'}</Badge> },
  ];

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        <KPICard label="Total SKUs"         value="2,841" change="▲ 134 added"      changeType="up"      color="blue"   />
        <KPICard label="Low Stock Alerts"   value="23"    change="Needs attention"  changeType="down"    color="red"    />
        <KPICard label="Warehouse Capacity" value="68%"   change="Normal range"     changeType="neutral" color="teal"   />
        <KPICard label="Avg Turnover Rate"  value="14.2×" change="▲ Industry: 9×"  changeType="up"      color="green"  />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16, marginBottom:20 }}>
        <Card headerLeft="Stock Movement (30 days)">
          <div style={{ position:'relative', height:220 }}><canvas ref={stockRef}/></div>
        </Card>
        <Card headerLeft="Category Distribution">
          <div style={{ position:'relative', height:200 }}><canvas ref={catRef}/></div>
        </Card>
      </div>

      <Card headerLeft="Critical Stock Items"
        headerRight={<Btn variant="primary" size="sm" onClick={()=>toast?.('Auto reorder triggered for 3 items','success')}>Auto Reorder</Btn>}>
        <DataTable columns={cols} rows={critical} />
      </Card>
    </div>
  );
}

// ── SALES ─────────────────────────────────────────────────────────────
export function Sales({ toast }) {
  const funnelRef = useRef(null);
  const chartRef  = useRef(null);

  useEffect(() => {
    if (!funnelRef.current) return;
    if (chartRef.current) chartRef.current.destroy();
    chartRef.current = new Chart(funnelRef.current, {
      type:'bar',
      data:{ labels:['Leads (890)','Qualified (412)','Proposal (198)','Negotiation (89)','Closed (41)'],
        datasets:[{ data:[890,412,198,89,41], backgroundColor:['#BFDBFE','#93C5FD','#60A5FA','#3B82F6','#1A6FD4'], borderRadius:5 }]},
      options:{ responsive:true, maintainAspectRatio:false, indexAxis:'y', plugins:{legend:{display:false}},
        scales:{ x:{ grid:{color:'#F1F5F9'}, border:{display:false} }, y:{grid:{display:false}} }},
    });
    return () => chartRef.current?.destroy();
  }, []);

  const deals = [
    { client:'Vertex Industries', value:'$480K', stage:'Negotiation', stageType:'amber' },
    { client:'BlueStar Holdings', value:'$320K', stage:'Proposal',    stageType:'green' },
    { client:'ZenTech Corp',      value:'$215K', stage:'Discovery',   stageType:'blue'  },
    { client:'Nova Logistics',    value:'$178K', stage:'Closing',     stageType:'teal'  },
    { client:'Apex Retail',       value:'$143K', stage:'Negotiation', stageType:'amber' },
  ];

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        <KPICard label="Pipeline Value" value="$4.7M"  change="▲ 22% vs last Q"  changeType="up" color="blue"   />
        <KPICard label="Deals Closed"   value="41"     change="▲ 8 this week"    changeType="up" color="green"  />
        <KPICard label="Win Rate"       value="62%"    change="▲ Up from 54%"    changeType="up" color="teal"   />
        <KPICard label="Avg Deal Size"  value="$114K"  change="▲ $18K higher"    changeType="up" color="purple" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'3fr 2fr', gap:16 }}>
        <Card headerLeft="Sales Pipeline Funnel">
          <div style={{ position:'relative', height:240 }}><canvas ref={funnelRef}/></div>
        </Card>
        <Card headerLeft="Top Active Deals">
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead><tr>{['Client','Value','Stage'].map(h=><th key={h} style={{ fontSize:11,fontWeight:600,textTransform:'uppercase',letterSpacing:'0.04em',color:'#94A3B8',padding:'8px 0',borderBottom:'1px solid #E2E8F0',textAlign:'left' }}>{h}</th>)}</tr></thead>
            <tbody>
              {deals.map((d,i) => (
                <tr key={i}>
                  <td style={{ padding:'9px 0', borderBottom:'1px solid #E2E8F0', fontWeight:600, fontSize:12 }}>{d.client}</td>
                  <td style={{ padding:'9px 0', borderBottom:'1px solid #E2E8F0', fontSize:12 }}>{d.value}</td>
                  <td style={{ padding:'9px 0', borderBottom:'1px solid #E2E8F0' }}><Badge type={d.stageType}>{d.stage}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
          <Btn variant="primary" style={{ width:'100%', marginTop:14 }} onClick={()=>toast?.('Opening new deal form...','success')}>+ Add New Deal</Btn>
        </Card>
      </div>
    </div>
  );
}

// ── REPORTS ───────────────────────────────────────────────────────────
export function Reports({ toast }) {
  const [selected, setSelected] = useState('Executive Summary');
  const OPTS = ['Executive Summary','Finance Report','HR Report','Inventory Report','Sales Report','Custom Report'];
  const recent = [
    { name:'Q1 2026 Executive Report',  type:'PDF',   date:'Mar 14, 2026', size:'18 KB' },
    { name:'February Finance Summary',  type:'Excel', date:'Mar 1, 2026',  size:'42 KB' },
    { name:'HR Attrition Analysis',     type:'PDF',   date:'Feb 28, 2026', size:'12 KB' },
    { name:'Inventory Stock Report',    type:'CSV',   date:'Feb 25, 2026', size:'8 KB'  },
  ];
  const typeColor = { PDF:'blue', Excel:'green', CSV:'amber' };

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        <KPICard label="Reports Generated" value="142" change="▲ This month"   changeType="up"      color="blue"   />
        <KPICard label="Scheduled Reports" value="12"  change="Weekly & monthly" changeType="neutral" color="green"  />
        <KPICard label="Exports"           value="89"  change="▲ PDF & Excel"  changeType="up"      color="purple" />
        <KPICard label="Pending Reports"   value="3"   change="Scheduled today" changeType="neutral" color="amber"  />
      </div>

      <Card headerLeft="Quick Generate" style={{ marginBottom:16 }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:16 }}>
          {OPTS.map(opt => (
            <div key={opt} onClick={()=>setSelected(opt)}
              style={{ border:`1px solid ${selected===opt?'#1A6FD4':'#E2E8F0'}`, background:selected===opt?'#E8F2FD':'#fff', borderRadius:10, padding:'12px 14px', cursor:'pointer', transition:'all 0.15s' }}>
              <div style={{ fontSize:13, fontWeight:600, color:selected===opt?'#1A6FD4':'#0F172A', marginBottom:2 }}>{opt}</div>
              <div style={{ fontSize:11, color:'#94A3B8' }}>Click to select</div>
            </div>
          ))}
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <Btn variant="primary" onClick={()=>toast?.('Report generated and downloading...','success')}>Generate PDF</Btn>
          <Btn onClick={()=>toast?.('Exporting to Excel...','success')}>Export Excel</Btn>
          <Btn onClick={()=>toast?.('Report scheduled for weekly delivery','success')}>Schedule</Btn>
        </div>
      </Card>

      <Card headerLeft="Recent Reports">
        <DataTable
          columns={[
            { key:'name', label:'Report Name', render: v => <strong>{v}</strong> },
            { key:'type', label:'Type',         render: v => <Badge type={typeColor[v]||'gray'}>{v}</Badge> },
            { key:'date', label:'Generated' },
            { key:'size', label:'Size' },
            { key:'name', label:'Action', render: () => <Btn size="sm" onClick={()=>toast?.('Downloading...','success')}>Download</Btn> },
          ]}
          rows={recent}
        />
      </Card>
    </div>
  );
}

// ── INTEGRATIONS ──────────────────────────────────────────────────────
export function Integrations({ toast }) {
  const [syncing, setSyncing] = useState({});
  const cards = [
    { name:'salesforce', label:'Salesforce CRM',  icon:'☁', bg:'#E8F2FD', connected:true,  desc:'Bidirectional sync of contacts, deals, invoices across all modules.',       syncLabel:'Live' },
    { name:'quickbooks', label:'QuickBooks',       icon:'📊', bg:'#FEF3C7', connected:true,  desc:'Sync invoices, expenses, payroll and chart of accounts with Finance.',      syncLabel:'15min' },
    { name:'shopify',    label:'Shopify',          icon:'📦', bg:'#ECFDF5', connected:true,  desc:'Pull e-commerce orders into Sales CRM and auto-update Inventory.',          syncLabel:'Real-time' },
    { name:'slack',      label:'Slack',            icon:'💬', bg:'#EDE9FE', connected:true,  desc:'Receive alerts, KPI digests and inventory warnings in Slack channels.',     syncLabel:'Alerts live' },
    { name:'microsoft',  label:'Microsoft 365',    icon:'📧', bg:'#F0F9FF', connected:false, desc:'Sync calendar, email threading and send automated reports via Outlook.',    syncLabel:null },
    { name:'stripe',     label:'Stripe',           icon:'🏦', bg:'#FFF7ED', connected:false, desc:'Reconcile payments, refunds and subscription billing in Finance.',          syncLabel:null },
  ];

  const handleSync = async (name) => {
    setSyncing(prev => ({...prev,[name]:true}));
    try {
      await syncIntegration(name);
      toast?.(`${name} synced successfully`,'success');
    } catch { toast?.(`${name} sync failed — running in demo mode`,'warning'); } 
    finally { setSyncing(prev => ({...prev,[name]:false})); }
  };

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        <KPICard label="Active Integrations" value="4"      change="All systems live" changeType="up"      color="green"  />
        <KPICard label="Records Synced"      value="5,406"  change="▲ Today"          changeType="up"      color="blue"   />
        <KPICard label="API Uptime"          value="99.7%"  change="▲ 30-day avg"     changeType="up"      color="teal"   />
        <KPICard label="Pending Setup"       value="2"      change="Needs config"      changeType="neutral" color="amber"  />
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
        {cards.map(c => (
          <div key={c.name} style={{ background:c.connected?'linear-gradient(to bottom right,#F0FDF4,#fff)':'#fff', border:`1px solid ${c.connected?'#BBF7D0':'#E2E8F0'}`, borderRadius:14, padding:18, boxShadow:'0 1px 3px rgba(0,0,0,0.08)', transition:'all 0.18s', cursor:'default' }}
            onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 4px 12px rgba(0,0,0,0.10)'}}
            onMouseLeave={e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='0 1px 3px rgba(0,0,0,0.08)'}}>
            <div style={{ width:44, height:44, borderRadius:8, background:c.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, marginBottom:12 }}>{c.icon}</div>
            <div style={{ fontSize:14, fontWeight:600, color:'#0F172A', marginBottom:4 }}>{c.label}</div>
            <div style={{ fontSize:12, color:'#94A3B8', lineHeight:1.4, marginBottom:14 }}>{c.desc}</div>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ fontSize:11, fontWeight:600, display:'flex', alignItems:'center', gap:5, color: c.connected?'#1E7D4E':'#94A3B8' }}>
                <span style={{ width:6, height:6, borderRadius:'50%', background:'currentColor', display:'inline-block' }}/>
                {c.connected ? `Connected · ${c.syncLabel}` : 'Not connected'}
              </div>
              {c.connected
                ? <Btn size="sm" style={{ borderColor:'#1E7D4E', color:'#1E7D4E' }} onClick={()=>handleSync(c.name)} disabled={syncing[c.name]}>{syncing[c.name]?'Syncing...':'Sync now'}</Btn>
                : <Btn size="sm" onClick={()=>toast?.(`${c.label} setup started`,'success')}>Connect</Btn>
              }
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SETTINGS ──────────────────────────────────────────────────────────
export function Settings({ toast }) {
  const [tab, setTab] = useState('General');
  const [toggles, setToggles] = useState({ inventory:true, dealClose:true, weeklyDigest:true, invoiceOverdue:true, aiForecasts:false });
  const tabs = ['General','Notifications','Security','Access Control','Billing'];

  const Toggle = ({ name }) => (
    <div onClick={() => setToggles(p=>({...p,[name]:!p[name]}))}
      style={{ width:40, height:22, borderRadius:11, position:'relative', cursor:'pointer', background:toggles[name]?'#1A6FD4':'#CBD5E1', transition:'background 0.2s', flexShrink:0 }}>
      <div style={{ position:'absolute', width:16, height:16, borderRadius:'50%', background:'#fff', top:3, left: toggles[name]?21:3, transition:'left 0.2s', boxShadow:'0 1px 3px rgba(0,0,0,0.15)' }} />
    </div>
  );

  return (
    <div style={{ display:'grid', gridTemplateColumns:'200px 1fr', gap:20 }}>
      <div style={{ background:'#fff', border:'1px solid #E2E8F0', borderRadius:14, padding:10, alignSelf:'start' }}>
        {tabs.map(t => (
          <div key={t} onClick={()=>setTab(t)} style={{ padding:'9px 14px', borderRadius:6, fontSize:13, cursor:'pointer', fontWeight: tab===t?600:400, color: tab===t?'#1A6FD4':'#475569', background: tab===t?'#E8F2FD':'transparent', marginBottom:2, transition:'all 0.15s' }}>{t}</div>
        ))}
      </div>
      <div>
        {tab === 'General' && (
          <div style={{ background:'#fff', border:'1px solid #E2E8F0', borderRadius:14, padding:20, boxShadow:'0 1px 3px rgba(0,0,0,0.06)' }}>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>Organisation Profile</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              {[['Company Name','BizCore Technologies Ltd.','text'],['Industry','Technology','select'],['Base Currency','USD — US Dollar','select'],['Timezone','UTC+5:30 — IST','select']].map(([label,val,type])=>(
                <div key={label}>
                  <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:5 }}>{label}</label>
                  <input defaultValue={val} type={type==='select'?'text':type} style={{ width:'100%', padding:'9px 12px', border:'1px solid #E2E8F0', borderRadius:6, fontFamily:'inherit', fontSize:13, outline:'none', boxSizing:'border-box' }} />
                </div>
              ))}
              <div style={{ gridColumn:'1/-1' }}>
                <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:5 }}>Address</label>
                <input defaultValue="Sector 17, Chandigarh, IN 160017" style={{ width:'100%', padding:'9px 12px', border:'1px solid #E2E8F0', borderRadius:6, fontFamily:'inherit', fontSize:13, outline:'none', boxSizing:'border-box' }} />
              </div>
            </div>
            <div style={{ marginTop:16 }}><Btn variant="primary" onClick={()=>toast?.('Settings saved successfully','success')}>Save Changes</Btn></div>
          </div>
        )}
        {tab === 'Notifications' && (
          <div style={{ background:'#fff', border:'1px solid #E2E8F0', borderRadius:14, padding:20 }}>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>Notification Preferences</div>
            {[
              { key:'inventory',     name:'Inventory low-stock alerts',   desc:'Notify when items fall below reorder threshold' },
              { key:'dealClose',     name:'Deal close notifications',      desc:'Alert when a Salesforce deal is won or lost' },
              { key:'weeklyDigest',  name:'Weekly KPI digest',             desc:'Email summary every Monday 8:00 AM' },
              { key:'invoiceOverdue',name:'Invoice overdue alerts',        desc:'Escalation email after 7 days past due' },
              { key:'aiForecasts',   name:'AI forecast updates',           desc:'Push AI insight notifications daily' },
            ].map((item,i,arr) => (
              <div key={item.key} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 0', borderBottom: i<arr.length-1?'1px solid #E2E8F0':'none' }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:500, color:'#0F172A' }}>{item.name}</div>
                  <div style={{ fontSize:12, color:'#94A3B8', marginTop:2 }}>{item.desc}</div>
                </div>
                <Toggle name={item.key} />
              </div>
            ))}
          </div>
        )}
        {!['General','Notifications'].includes(tab) && (
          <div style={{ background:'#fff', border:'1px solid #E2E8F0', borderRadius:14, padding:40, textAlign:'center' }}>
            <div style={{ fontSize:32, marginBottom:12 }}>🔒</div>
            <div style={{ fontSize:15, fontWeight:600, marginBottom:6 }}>{tab}</div>
            <div style={{ fontSize:13, color:'#94A3B8' }}>This section is available in the full production build.</div>
          </div>
        )}
      </div>
    </div>
  );
}
