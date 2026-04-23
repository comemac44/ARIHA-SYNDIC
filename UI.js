import React, { useState } from 'react';
import Icon from '../components/Icon';
import { Badge, Modal, Confirm, Btn, TI, SI, StatCard } from '../components/UI';

const CAT_COLORS = { Eau: '#0ea5e9', Électricité: '#f59e0b', 'Femme de ménage': '#8b5cf6', 'Produits de nettoyage': '#10b981', Réparation: '#ef4444', Autres: '#6b7280' };
const CATS = Object.keys(CAT_COLORS);

export default function Depenses({ depenses, year, setYear, onInsert, onUpdate, onDelete }) {
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({});
  const [conf, setConf] = useState(null);
  const [saving, setSaving] = useState(false);

  const ff = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const open = (item = null) => { setEditItem(item); setForm(item ? { ...item } : { statut: 'payé' }); setModal(true); };
  const close = () => { setModal(false); setEditItem(null); setForm({}); };

  const years = [...new Set([...depenses.map(d => new Date(d.date).getFullYear()), new Date().getFullYear()])].sort((a, b) => b - a);
  const yd = depenses.filter(d => d.date?.startsWith(String(year))).sort((a, b) => b.date?.localeCompare(a.date));
  const total = yd.reduce((a, d) => a + Number(d.montant), 0);
  const payees = yd.filter(d => d.statut === 'payé').reduce((a, d) => a + Number(d.montant), 0);

  const save = async () => {
    if (!form.date || !form.categorie || !form.montant) { alert('Date, catégorie et montant requis.'); return; }
    const m = parseFloat(form.montant);
    if (isNaN(m) || m <= 0) { alert('Montant invalide.'); return; }
    const data = { date: form.date, categorie: form.categorie, montant: m, description: form.description || '', statut: form.statut || 'payé' };
    setSaving(true);
    if (editItem) await onUpdate(editItem.id, data);
    else await onInsert(data);
    setSaving(false);
    close();
  };

  const exportCSV = () => {
    const headers = ['Date', 'Catégorie', 'Montant', 'Description', 'Statut'];
    const rows = yd.map(d => [d.date, d.categorie, d.montant, d.description, d.statut]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(csv); a.download = `depenses_${year}.csv`; a.click();
  };

  const card = { background: '#fff', borderRadius: 16, padding: 18, boxShadow: '0 1px 4px rgba(0,0,0,0.07)' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 10, flexWrap: 'wrap' }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>Dépenses {year}</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <select value={year} onChange={e => setYear(parseInt(e.target.value))} style={{ padding: '8px 12px', border: '2px solid #e2e8f0', borderRadius: 10, fontSize: 13, fontWeight: 700, background: '#f8fafc', cursor: 'pointer', color: '#0f172a', fontFamily: 'inherit' }}>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <Btn sm onClick={() => open()}><Icon name="plus" size={14} /> Ajouter</Btn>
          <button onClick={exportCSV} style={{ background: '#f1f5f9', border: 'none', borderRadius: 10, padding: '8px 10px', cursor: 'pointer', display: 'flex', touchAction: 'manipulation', color: '#374151' }}>
            <Icon name="download" size={16} />
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 14 }}>
        <StatCard label="Total" value={total} color="#8b5cf6" />
        <StatCard label="Payées" value={payees} color="#10b981" />
        <StatCard label="Non payées" value={total - payees} color="#ef4444" />
      </div>

      <div style={card}>
        {yd.length === 0 ? <p style={{ color: '#94a3b8', textAlign: 'center', padding: 32 }}>Aucune dépense pour {year}.</p> : (
          yd.map(d => (
            <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', borderBottom: '1px solid #f8fafc' }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: (CAT_COLORS[d.categorie] || '#6b7280') + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: CAT_COLORS[d.categorie] || '#6b7280' }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{d.categorie}</div>
                {d.description && <div style={{ fontSize: 12, color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.description}</div>}
                <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 1 }}>{new Date(d.date + 'T12:00').toLocaleDateString('fr-FR')}</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 900 }}>{Number(d.montant).toLocaleString()}<span style={{ fontSize: 11, color: '#94a3b8' }}> MAD</span></div>
                <Badge status={d.statut} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
                <button onClick={() => open(d)} style={{ background: '#eff6ff', border: 'none', borderRadius: 8, padding: '7px 9px', cursor: 'pointer', color: '#2563eb', display: 'flex', touchAction: 'manipulation' }}><Icon name="edit" size={14} /></button>
                <button onClick={() => setConf({ msg: 'Supprimer cette dépense ?', fn: async () => { await onDelete(d.id); setConf(null); } })} style={{ background: '#fff1f2', border: 'none', borderRadius: 8, padding: '7px 9px', cursor: 'pointer', color: '#ef4444', display: 'flex', touchAction: 'manipulation' }}><Icon name="trash" size={14} /></button>
              </div>
            </div>
          ))
        )}
      </div>

      {modal && (
        <Modal title={editItem ? 'Modifier dépense' : 'Nouvelle dépense'} onClose={close}>
          <TI label="Date *" type="date" value={form.date || new Date().toISOString().split('T')[0]} onChange={e => ff('date', e.target.value)} />
          <SI label="Catégorie *"
            options={[{ value: '', label: '— Sélectionner —' }, ...CATS.map(c => ({ value: c, label: c }))]}
            value={form.categorie || ''} onChange={e => ff('categorie', e.target.value)} />
          <TI label="Montant (MAD) *" type="number" placeholder="ex: 450" value={form.montant || ''} onChange={e => ff('montant', e.target.value)} />
          <TI label="Description" placeholder="ex: Facture LYDEC Janvier" value={form.description || ''} onChange={e => ff('description', e.target.value)} />
          <SI label="Statut"
            options={[{ value: 'payé', label: '✅ Payé' }, { value: 'non payé', label: '⏳ Non payé (crédit)' }]}
            value={form.statut || 'payé'} onChange={e => ff('statut', e.target.value)} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 4 }}>
            <Btn variant="ghost" full onClick={close}>Annuler</Btn>
            <Btn full onClick={save} disabled={saving}>{saving ? '...' : <><Icon name="check" size={15} /> {editItem ? 'Modifier' : 'Ajouter'}</>}</Btn>
          </div>
        </Modal>
      )}
      {conf && <Confirm msg={conf.msg} onOk={conf.fn} onCancel={() => setConf(null)} />}
    </div>
  );
}
