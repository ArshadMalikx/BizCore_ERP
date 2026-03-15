import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useToast } from './hooks/useToast';
import Sidebar       from './components/Sidebar';
import Topbar        from './components/Topbar';
import NotifPanel    from './components/NotifPanel';
import AddRecordModal from './components/AddRecordModal';
import { ToastContainer } from './components/UI';
import Login         from './pages/Login';
import Dashboard     from './pages/Dashboard';
import Finance       from './pages/Finance';
import { HR, Inventory, Sales, Reports, Integrations, Settings } from './pages/OtherPages';

function ProtectedLayout() {
  const { user, loading } = useAuth();
  const { toasts, toast, removeToast } = useToast();
  const [notifOpen,  setNotifOpen]  = useState(false);
  const [addOpen,    setAddOpen]    = useState(false);
  const [unreadCount,setUnreadCount]= useState(3);

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'DM Sans',sans-serif", color:'#94A3B8', fontSize:14 }}>
      Loading BizCore ERP...
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;

  const handleMarkAll = () => { setUnreadCount(0); toast('All notifications marked as read','success'); };

  return (
    <div style={{ display:'flex', minHeight:'100vh', fontFamily:"'DM Sans',sans-serif", background:'#F4F6FA' }}>
      <Sidebar />
      <div style={{ marginLeft:230, flex:1, display:'flex', flexDirection:'column', minHeight:'100vh' }}>
        <Topbar
          onNotifClick={() => setNotifOpen(o => !o)}
          unreadCount={unreadCount}
          onExport={() => toast('Preparing export...','success')}
          onAddRecord={() => setAddOpen(true)}
          onDateChange={v => toast(`Date range: ${v}`)}
        />
        <main style={{ flex:1, padding:'24px 28px' }}>
          <Routes>
            <Route path="/"             element={<Dashboard />} />
            <Route path="/finance"      element={<Finance toast={toast} />} />
            <Route path="/hr"           element={<HR toast={toast} />} />
            <Route path="/inventory"    element={<Inventory toast={toast} />} />
            <Route path="/sales"        element={<Sales toast={toast} />} />
            <Route path="/reports"      element={<Reports toast={toast} />} />
            <Route path="/integrations" element={<Integrations toast={toast} />} />
            <Route path="/settings"     element={<Settings toast={toast} />} />
            <Route path="*"             element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <NotifPanel open={notifOpen} onClose={() => setNotifOpen(false)} onMarkAll={handleMarkAll} />
      <AddRecordModal open={addOpen} onClose={() => setAddOpen(false)} toast={toast} onSuccess={() => toast('Record saved','success')} />
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'DM Sans', sans-serif; }
        @keyframes toastIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes modalIn { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }
        @keyframes livepulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        ::-webkit-scrollbar { width:5px; height:5px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:#CBD5E1; border-radius:3px; }
        a { text-decoration: none; }
      `}</style>
    </div>
  );
}

export default function App() {
  const { toasts, toast, removeToast } = useToast();
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<><Login toast={toast} /><ToastContainer toasts={toasts} onRemove={removeToast} /></>} />
          <Route path="/*"     element={<ProtectedLayout />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
