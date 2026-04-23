import React, { useState, useEffect } from 'react';
import Icon from './components/Icon';
import { LoadingScreen } from './components/UI';
import Dashboard from './pages/Dashboard';
import Copropietaires from './pages/Copropietaires';
import Cotisations from './pages/Cotisations';
import Depenses from './pages/Depenses';
import { useCopros, useCotisations, usePaiements, useDepenses } from './hooks/useData';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'copros', label: 'Copropriétaires', icon: 'users' },
  { id: 'cotisations', label: 'Cotisations', icon: 'coins' },
  { id: 'depenses', label: 'Dépenses', icon: 'wallet' },
];

export default function App() {
  const [mobile, setMobile] = useState(window.innerWidth < 768);
  const [page, setPage] = useState('dashboard');
  const [year, setYear] = useState(new Date().getFullYear());

  const { data: copros, loading: l1, insert: insCopro, update: updCopro, remove: delCopro } = useCopros();
  const { data: cotisations, loading: l2, insert: insCot } = useCotisations();
  const { data: paiements, loading: l3, insert: insPmt, remove: delPmt } = usePaiements();
  const { data: depenses, loading: l4, insert: insDep, update: updDep, remove: delDep } = useDepenses();

  const loading = l1 || l2 || l3 || l4;

  useEffect(() => {
    const fn = () => setMobile(window.innerWidth < 768);
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);

  // Set default year to most recent cotisation
  useEffect(() => {
    if (cotisations.length > 0) {
      const maxYear = Math.max(...cotisations.map(c => c.annee));
      setYear(maxYear);
    }
  }, [cotisations]);

  if (loading) return <LoadingScreen />;

  const go = (p) => setPage(p);

  return (
    <div style={{ fontFamily: "'Outfit', system-ui, sans-serif", background: '#f0f4f8', minHeight: '100vh', color: '#0f172a' }}>

      {/* DESKTOP SIDEBAR */}
      {!mobile && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: 232, height: '100vh', background: 'linear-gradient(180deg,#0f172a,#1e293b)', zIndex: 100, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '24px 20px 18px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="building" size={20} />
              </div>
              <div>
                <div style={{ color: '#fff', fontWeight: 900, fontSize: 14 }}>Syndic</div>
                <div style={{ color: '#60a5fa', fontSize: 12, fontWeight: 600 }}>Résidence ARIHA</div>
              </div>
            </div>
          </div>
          <nav style={{ flex: 1, padding: '14px 12px' }}>
            {NAV.map(n => (
              <div key={n.id} onClick={() => go(n.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 13px', borderRadius: 11, cursor: 'pointer', marginBottom: 3, color: page === n.id ? '#fff' : '#94a3b8', background: page === n.id ? 'rgba(37,99,235,0.85)' : 'transparent', fontWeight: page === n.id ? 700 : 500, fontSize: 14, transition: 'all 0.15s' }}>
                <Icon name={n.icon} size={18} />{n.label}
              </div>
            ))}
          </nav>
          <div style={{ padding: '0 16px 24px' }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: '12px 14px' }}>
              <div style={{ fontSize: 10, color: '#475569', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase' }}>Exercice</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#fff' }}>{year}</div>
              <div style={{ fontSize: 11, color: '#60a5fa', marginTop: 2 }}>{copros.length} copropriétaires</div>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE TOP BAR */}
      {mobile && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 56, background: '#fff', zIndex: 200, display: 'flex', alignItems: 'center', padding: '0 16px', gap: 10, borderBottom: '1px solid #e2e8f0' }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="building" size={16} />
          </div>
          <span style={{ fontWeight: 900, fontSize: 15, flex: 1 }}>Résidence ARIHA</span>
          <span style={{ fontSize: 12, color: '#60a5fa', fontWeight: 700 }}>{year}</span>
        </div>
      )}

      {/* CONTENT */}
      <div style={{ marginLeft: mobile ? 0 : 232, padding: mobile ? '68px 14px 90px' : '28px' }}>
        {page === 'dashboard' && (
          <Dashboard copros={copros} cotisations={cotisations} paiements={paiements} depenses={depenses} year={year} setYear={setYear} mobile={mobile} />
        )}
        {page === 'copros' && (
          <Copropietaires copros={copros} cotisations={cotisations} paiements={paiements} year={year} onInsert={insCopro} onUpdate={updCopro} onDelete={delCopro} />
        )}
        {page === 'cotisations' && (
          <Cotisations copros={copros} cotisations={cotisations} paiements={paiements} year={year} setYear={setYear} onInsertCot={insCot} onInsertPmt={insPmt} onDeletePmt={delPmt} />
        )}
        {page === 'depenses' && (
          <Depenses depenses={depenses} year={year} setYear={setYear} onInsert={insDep} onUpdate={updDep} onDelete={delDep} />
        )}
      </div>

      {/* MOBILE BOTTOM NAV */}
      {mobile && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, height: 66, background: '#fff', borderTop: '1px solid #e2e8f0', display: 'flex', zIndex: 200, boxShadow: '0 -2px 20px rgba(0,0,0,0.08)' }}>
          {NAV.map(n => (
            <button key={n.id} onClick={() => go(n.id)}
              style={{ flex: 1, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, color: page === n.id ? '#2563eb' : '#94a3b8', touchAction: 'manipulation', padding: '6px 4px', fontFamily: 'inherit' }}>
              <Icon name={n.icon} size={22} />
              <span style={{ fontSize: 10, fontWeight: page === n.id ? 800 : 500 }}>{n.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
