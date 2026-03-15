import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login({ toast }) {
  const [email,    setEmail]    = useState('admin@bizcore.com');
  const [password, setPassword] = useState('password123');
  const [loading,  setLoading]  = useState(false);
  const { login, demoLogin } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast?.('Welcome back!', 'success');
      navigate('/', { replace: true });
    } catch {
      // Demo mode: continue without backend so user can see the app
      demoLogin(email);
      toast?.('Logged in (demo mode)', 'success');
      navigate('/', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { width:'100%', padding:'11px 14px', border:'1px solid #E2E8F0', borderRadius:8, fontFamily:'inherit', fontSize:14, color:'#0F172A', outline:'none', boxSizing:'border-box', transition:'border-color 0.18s' };

  return (
    <div style={{ minHeight:'100vh', background:'#F4F6FA', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'DM Sans', sans-serif" }}>
      <div style={{ width:420, background:'#fff', borderRadius:16, border:'1px solid #E2E8F0', boxShadow:'0 8px 32px rgba(0,0,0,0.10)', padding:'40px 36px' }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ width:52, height:52, borderRadius:12, background:'#1A6FD4', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px', fontSize:24 }}>⬛</div>
          <div style={{ fontSize:22, fontWeight:700, color:'#0F172A', letterSpacing:'-0.4px' }}>BizCore ERP</div>
          <div style={{ fontSize:13, color:'#94A3B8', marginTop:4 }}>Sign in to your management suite</div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom:14 }}>
            <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:6 }}>Email address</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} style={inputStyle}
              onFocus={e=>e.target.style.borderColor='#1A6FD4'} onBlur={e=>e.target.style.borderColor='#E2E8F0'} />
          </div>
          <div style={{ marginBottom:24 }}>
            <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:6 }}>Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} style={inputStyle}
              onFocus={e=>e.target.style.borderColor='#1A6FD4'} onBlur={e=>e.target.style.borderColor='#E2E8F0'} />
          </div>
          <button type="submit" disabled={loading}
            style={{ width:'100%', padding:'12px', background:'#1A6FD4', color:'#fff', border:'none', borderRadius:8, fontFamily:'inherit', fontSize:14, fontWeight:600, cursor:loading?'wait':'pointer', transition:'background 0.18s', opacity:loading?0.8:1 }}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div style={{ marginTop:20, padding:'14px', background:'#F8FAFC', borderRadius:8, fontSize:12, color:'#475569' }}>
          <strong>Demo credentials</strong><br/>
          Email: admin@bizcore.com · Password: password123<br/>
          <span style={{ color:'#94A3B8' }}>Or use any credentials — demo mode allows all logins.</span>
        </div>
      </div>
    </div>
  );
}
