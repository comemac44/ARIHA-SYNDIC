import React, { useMemo } from 'react';
import Icon from '../components/Icon';
import { Badge, StatCard } from '../components/UI';
import { BarChart, DonutChart } from '../components/Charts';

const CAT_COLORS = { Eau: '#0ea5e9', Électricité: '#f59e0b', 'Femme de ménage': '#8b5cf6', 'Produits de nettoyage': '#10b981', Réparation: '#ef4444', Autres: '#6b7280' };
const CATS = Object.keys(CAT_COLORS);

export default function Dashboard({ copros, cotisations, paiements, depenses, year, setYear, mobile }) {
  const years = [...new Set([...cotisations.map(c => c.annee), new Date().getFullYear()])].sort((a, b) => b - a);

  const stats = useMemo(() => {
    const cot = cotisations.find(c => c.annee === year);
    if (!cot) return { att: 0, enc: 0, reste: 0, charges: 0, retards: [] };
    let enc = 0;
    const retards = [];
    copros.forEach(cp => {
      const paid = paiements.filter(p => p.cotisation_id === cot.id && p.copropietaire_id === cp.id).reduce((a, p) => a + Number(p.montant), 0);
      enc += paid;
      if (paid < Number(cot.montant_total)) retards.push({ ...cp, paid, reste: Number(cot.montant_total) - paid, status: paid === 0 ? 'impayé' : 'partiel' });
    });
    const yd = depenses.filter(d => d.date?.startsWith(String(year)));
    return { att: copros.length * Number(cot.montant_total), enc, reste: copros.length * Number(cot.montant_total) - enc, charges: yd.reduce((a, d) => a + Number(d.montant), 0), retards };
  }, [copros, cotisations, paiements, depenses, year]);

  const catStats = useMemo(() => {
    const yd = depenses.filter(d => d.date?.startsWith(String(year)));
    return CATS.map(c => ({ label: c, value: yd.filter(d => d.categorie === c).reduce((a, d) => a + Number(d.montant), 0), color: CAT_COLORS[c] })).filter(c => c.value > 0);
  }, [depenses, year]);

  const card = { background: '#fff', borderRadius: 16, padding: 18, boxShadow: '0 1px 4px rgba(0,0,0,0.07), 0 4px 16px rgba(0,0,0,0.04)' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, gap: 10, flexWrap: 'wrap' }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>Dashboard</h1>
        <select value={year} onChange={e => setYear(parseInt(e.target.value))}
          style={{ padding: '8px 12px', border: '2px solid #e2e8f0', borderRadius: 10, fontSize: 14, fontWeight: 700, background: '#f8fafc', cursor: 'pointer', color: '#0f172a', fontFamily: 'inherit' }}>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
        <StatCard label="Total attendu" value={stats.att} color="#2563eb" />
        <StatCard label="Encaissé" value={stats.enc} color="#10b981" />
        <StatCard label="Reste" value={stats.reste} color="#f59e0b" />
        <StatCard label="Charges" value={stats.charges} color="#8b5cf6" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 14, marginBottom: 14 }}>
        <div style={card}>
          <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 14 }}>Cotisations {year}</div>
          <BarChart data={[
            { label: 'Attendu', value: stats.att, color: '#bfdbfe' },
            { label: 'Encaissé', value: stats.enc, color: '#2563eb' },
            { label: 'Reste', value: stats.reste, color: '#fca5a5' },
          ]} height={130} />
        </div>
        <div style={card}>
          <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 14 }}>Dépenses par catégorie</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <DonutChart data={catStats} size={110} />
            <div style={{ flex: 1, overflow: 'hidden' }}>
              {catStats.length === 0 ? <p style={{ fontSize: 12, color: '#94a3b8' }}>Aucune dépense</p> :
                catStats.map((c, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6, gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: c.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.label}</span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 800, flexShrink: 0 }}>{c.value.toLocaleString()}</span>
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      </div>

      {stats.retards.length > 0 && (
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <div style={{ background: '#fef2f2', borderRadius: 8, padding: 6, color: '#ef4444', display: 'flex' }}><Icon name="alert" size={16} /></div>
            <div style={{ fontSize: 14, fontWeight: 800 }}>Retardataires ({stats.retards.length})</div>
          </div>
          {stats.retards.map(r => (
            <div key={r.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ background: '#eff6ff', color: '#2563eb', padding: '3px 8px', borderRadius: 6, fontWeight: 800, fontSize: 12 }}>{r.numero_appartement}</span>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{r.nom_proprietaire}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, color: '#ef4444', fontWeight: 700 }}>{r.reste.toLocaleString()} MAD</span>
                <Badge status={r.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
