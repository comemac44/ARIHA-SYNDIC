import React, { useState, useMemo } from 'react';
import Icon from '../components/Icon';
import { Badge, Modal, Confirm, Btn, TI, SI, StatCard } from '../components/UI';

export default function Cotisations({ copros, cotisations, paiements, year, setYear, onInsertCot, onInsertPmt, onDeletePmt }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [conf, setConf] = useState(null);
  const [saving, setSaving] = useState(false);

  const ff = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const close = () => { setModal(null); setForm({}); };

  const years = [...new Set([...cotisations.map(c => c.annee), new Date().getFullYear()])].sort((a, b) => b - a);
  const cot = cotisations.find(c => c.annee === year);

  const getPaid = (id) => cot ? paiements.filter(p => p.cotisation_id === cot.id && p.copropietaire_id === id).reduce((a, p) => a + Number(p.montant), 0) : 0;
  const getStatus = (id) => {
    if (!cot) return 'impayé';
    const p = getPaid(id);
    return p >= Number(cot.montant_total) ? 'payé' : p > 0 ? 'partiel' : 'impayé';
  };

  const stats = useMemo(() => {
    if (!cot) return { enc: 0 };
    let enc = 0;
    copros.forEach(cp => { enc += getPaid(cp.id); });
    return { enc, att: copros.length * Number(cot.montant_total), reste: copros.length * Number(cot.montant_total) - enc };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cot, copros, paiements]);

  const yearPmts = paiements.filter(p => cot && p.cotisation_id === cot.id);

  const saveCot = async () => {
    const a = parseInt(form.annee), m = parseFloat(form.montant_total);
    if (!a || !m) { alert('Année et montant requis.'); return; }
    if (cotisations.find(c => c.annee === a)) { alert(`Cotisation ${a} existe déjà.`); return; }
    setSaving(true);
    await onInsertCot({ annee: a, montant_total: m });
    setYear(a);
    setSaving(false);
    close();
  };

  const savePmt = async () => {
    if (!cot) { alert('Aucune cotisation pour cette année.'); return; }
    if (!form.copropietaire_id || !form.montant || !form.date) { alert('Tous les champs requis.'); return; }
    const m = parseFloat(form.montant);
    if (isNaN(m) || m <= 0) { alert('Montant invalide.'); return; }
    setSaving(true);
    await onInsertPmt({ cotisation_id: cot.id, copropietaire_id: form.copropietaire_id, montant: m, date: form.date, type_paiement: form.type_paiement || 'partiel' });
    setSaving(false);
    close();
  };

  const exportCSV = () => {
    const headers = ['Apt', 'Propriétaire', 'Payé', 'Reste', 'Statut'];
    const rows = copros.map(cp => { const p = getPaid(cp.id); return [cp.numero_appartement, cp.nom_proprietaire, p, cot ? Number(cot.montant_total) - p : 0, getStatus(cp.id)]; });
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(csv); a.download = `cotisations_${year}.csv`; a.click();
  };

  const card = { background: '#fff', borderRadius: 16, padding: 18, boxShadow: '0 1px 4px rgba(0,0,0,0.07)' };
  const th = { padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', borderBottom: '2px solid #f1f5f9', whiteSpace: 'nowrap' };
  const td = { padding: '12px 12px', borderBottom: '1px solid #f8fafc', fontSize: 14, color: '#374151' };

  const selCopro = form.copropietaire_id ? copros.find(c => c.id === form.copropietaire_id) : null;
  const selPaid = selCopro ? getPaid(selCopro.id) : 0;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 10, flexWrap: 'wrap' }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>Cotisations</h1>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select value={year} onChange={e => setYear(parseInt(e.target.value))} style={{ padding: '8px 12px', border: '2px solid #e2e8f0', borderRadius: 10, fontSize: 13, fontWeight: 700, background: '#f8fafc', cursor: 'pointer', color: '#0f172a', fontFamily: 'inherit' }}>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <Btn sm onClick={() => setModal('cot')}><Icon name="plus" size={14} /> Année</Btn>
          {cot && <Btn sm variant="outline" onClick={() => setModal('pmt')}><Icon name="plus" size={14} /> Paiement</Btn>}
          <button onClick={exportCSV} style={{ background: '#f1f5f9', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontWeight: 700, fontSize: 13, color: '#374151', touchAction: 'manipulation', fontFamily: 'inherit' }}>
            <Icon name="download" size={14} /> Export
          </button>
        </div>
      </div>

      {!cot ? (
        <div style={{ ...card, textAlign: 'center', padding: 48 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
          <p style={{ color: '#64748b' }}>Aucune cotisation pour {year}.<br />Créez-en une avec "+ Année".</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
            <StatCard label="Montant/apt." value={Number(cot.montant_total).toLocaleString() + ' MAD'} color="#2563eb" unit="" />
            <StatCard label="Total attendu" value={(copros.length * Number(cot.montant_total)).toLocaleString() + ' MAD'} color="#7c3aed" unit="" />
            <StatCard label="Encaissé" value={stats.enc || 0} color="#10b981" />
            <StatCard label="Reste" value={stats.reste || 0} color="#f59e0b" />
          </div>

          <div style={{ ...card, marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 14 }}>État par copropriétaire</div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={th}>Apt.</th><th style={th}>Propriétaire</th><th style={th}>Payé</th><th style={th}>Reste</th><th style={th}>Statut</th></tr></thead>
                <tbody>
                  {copros.map(cp => {
                    const paid = getPaid(cp.id);
                    const reste = Number(cot.montant_total) - paid;
                    return (
                      <tr key={cp.id}>
                        <td style={td}><span style={{ background: '#eff6ff', color: '#2563eb', padding: '3px 8px', borderRadius: 6, fontWeight: 800, fontSize: 12 }}>{cp.numero_appartement}</span></td>
                        <td style={{ ...td, fontWeight: 600 }}>{cp.nom_proprietaire}</td>
                        <td style={{ ...td, fontWeight: 800, color: '#10b981' }}>{paid.toLocaleString()}</td>
                        <td style={{ ...td, fontWeight: 800, color: reste > 0 ? '#ef4444' : '#10b981' }}>{reste.toLocaleString()}</td>
                        <td style={td}><Badge status={getStatus(cp.id)} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div style={card}>
            <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 14 }}>Historique des paiements</div>
            {yearPmts.length === 0 ? <p style={{ color: '#94a3b8', fontSize: 14 }}>Aucun paiement enregistré.</p> : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr><th style={th}>Date</th><th style={th}>Copropriétaire</th><th style={th}>Montant</th><th style={th}>Type</th><th style={th}></th></tr></thead>
                  <tbody>
                    {[...yearPmts].sort((a, b) => b.date?.localeCompare(a.date)).map(p => {
                      const cp = copros.find(c => c.id === p.copropietaire_id);
                      return (
                        <tr key={p.id}>
                          <td style={{ ...td, whiteSpace: 'nowrap' }}>{new Date(p.date + 'T12:00').toLocaleDateString('fr-FR')}</td>
                          <td style={td}>{cp ? <span><span style={{ background: '#eff6ff', color: '#2563eb', padding: '2px 6px', borderRadius: 5, fontWeight: 800, fontSize: 11, marginRight: 5 }}>{cp.numero_appartement}</span>{cp.nom_proprietaire}</span> : '—'}</td>
                          <td style={{ ...td, fontWeight: 800 }}>{Number(p.montant).toLocaleString()} MAD</td>
                          <td style={td}><span style={{ background: '#f0fdf4', color: '#16a34a', padding: '3px 9px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{p.type_paiement}</span></td>
                          <td style={td}><button onClick={() => setConf({ msg: 'Supprimer ce paiement ?', fn: async () => { await onDeletePmt(p.id); setConf(null); } })} style={{ background: '#fff1f2', border: 'none', borderRadius: 8, padding: '7px 9px', cursor: 'pointer', color: '#ef4444', display: 'flex', touchAction: 'manipulation' }}><Icon name="trash" size={14} /></button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {modal === 'cot' && (
        <Modal title="Nouvelle cotisation annuelle" onClose={close}>
          <TI label="Année *" type="number" placeholder="2026" value={form.annee || ''} onChange={e => ff('annee', e.target.value)} />
          <TI label="Montant par appartement (MAD) *" type="number" placeholder="2000" value={form.montant_total || ''} onChange={e => ff('montant_total', e.target.value)} />
          {form.montant_total > 0 && <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, padding: '12px 16px', marginBottom: 16, fontSize: 13, color: '#1d4ed8', fontWeight: 600 }}>💡 Total attendu : <strong>{(copros.length * (parseFloat(form.montant_total) || 0)).toLocaleString()} MAD</strong></div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Btn variant="ghost" full onClick={close}>Annuler</Btn>
            <Btn full onClick={saveCot} disabled={saving}>{saving ? '...' : <><Icon name="check" size={15} /> Créer</>}</Btn>
          </div>
        </Modal>
      )}

      {modal === 'pmt' && (
        <Modal title="Enregistrer un paiement" onClose={close}>
          <SI label="Copropriétaire *"
            options={[{ value: '', label: '— Sélectionner —' }, ...copros.map(c => ({ value: c.id, label: `${c.numero_appartement} — ${c.nom_proprietaire}` }))]}
            value={form.copropietaire_id || ''} onChange={e => ff('copropietaire_id', e.target.value)} />
          {selCopro && cot && <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: '10px 14px', marginBottom: 14, fontSize: 13, color: '#15803d', fontWeight: 600 }}>Déjà payé : <strong>{selPaid.toLocaleString()} MAD</strong> — Reste : <strong>{(Number(cot.montant_total) - selPaid).toLocaleString()} MAD</strong></div>}
          <TI label="Montant (MAD) *" type="number" placeholder="ex: 1000" value={form.montant || ''} onChange={e => ff('montant', e.target.value)} />
          <TI label="Date *" type="date" value={form.date || new Date().toISOString().split('T')[0]} onChange={e => ff('date', e.target.value)} />
          <SI label="Type de paiement"
            options={[{ value: 'avance', label: 'Avance' }, { value: 'partiel', label: 'Partiel' }, { value: 'complet', label: 'Complet' }]}
            value={form.type_paiement || 'partiel'} onChange={e => ff('type_paiement', e.target.value)} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Btn variant="ghost" full onClick={close}>Annuler</Btn>
            <Btn full onClick={savePmt} disabled={saving}>{saving ? '...' : <><Icon name="check" size={15} /> Enregistrer</>}</Btn>
          </div>
        </Modal>
      )}

      {conf && <Confirm msg={conf.msg} onOk={conf.fn} onCancel={() => setConf(null)} />}
    </div>
  );
}
