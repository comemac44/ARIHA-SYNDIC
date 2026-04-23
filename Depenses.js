import React, { useState } from 'react';
import Icon from '../components/Icon';
import { Badge, Modal, Confirm, Btn, TI } from '../components/UI';

export default function Copropietaires({ copros, cotisations, paiements, year, onInsert, onUpdate, onDelete }) {
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({});
  const [conf, setConf] = useState(null);
  const [saving, setSaving] = useState(false);

  const ff = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const open = (item = null) => { setEditItem(item); setForm(item ? { ...item } : {}); setModal(true); };
  const close = () => { setModal(false); setEditItem(null); setForm({}); };

  const cot = cotisations.find(c => c.annee === year);
  const getPaid = (id) => cot ? paiements.filter(p => p.cotisation_id === cot.id && p.copropietaire_id === id).reduce((a, p) => a + Number(p.montant), 0) : 0;
  const getStatus = (id) => {
    if (!cot) return 'impayé';
    const p = getPaid(id);
    return p >= Number(cot.montant_total) ? 'payé' : p > 0 ? 'partiel' : 'impayé';
  };

  const save = async () => {
    if (!form.numero_appartement?.trim() || !form.nom_proprietaire?.trim()) { alert('Appartement et nom requis.'); return; }
    setSaving(true);
    const data = { numero_appartement: form.numero_appartement.trim(), nom_proprietaire: form.nom_proprietaire.trim(), telephone: form.telephone || null, email: form.email || null };
    if (editItem) await onUpdate(editItem.id, data);
    else await onInsert(data);
    setSaving(false);
    close();
  };

  const list = copros.filter(c => !search || c.nom_proprietaire?.toLowerCase().includes(search.toLowerCase()) || c.numero_appartement?.toLowerCase().includes(search.toLowerCase()));
  const card = { background: '#fff', borderRadius: 16, padding: 18, boxShadow: '0 1px 4px rgba(0,0,0,0.07)' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>Copropriétaires</h1>
        <Btn onClick={() => open()}><Icon name="plus" size={16} /> Ajouter</Btn>
      </div>

      <div style={{ ...card, marginBottom: 14, padding: '10px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name="search" size={16} />
          <input placeholder="Rechercher…" value={search} onChange={e => setSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', flex: 1, fontSize: 15, background: 'transparent', fontFamily: 'inherit' }} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 12 }}>
        {list.map(cp => {
          const paid = getPaid(cp.id);
          const st = getStatus(cp.id);
          const pct = cot ? Math.min(100, (paid / Number(cot.montant_total)) * 100) : 0;
          const initials = cp.nom_proprietaire?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '??';
          return (
            <div key={cp.id} style={card}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: 16, flexShrink: 0 }}>{initials}</div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>{cp.nom_proprietaire}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>Apt. {cp.numero_appartement}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => open(cp)} style={{ background: '#eff6ff', border: 'none', borderRadius: 9, padding: '8px 10px', cursor: 'pointer', color: '#2563eb', display: 'flex', alignItems: 'center', touchAction: 'manipulation' }}><Icon name="edit" size={15} /></button>
                  <button onClick={() => setConf({ msg: 'Supprimer ce copropriétaire ?', fn: async () => { await onDelete(cp.id); setConf(null); } })} style={{ background: '#fff1f2', border: 'none', borderRadius: 9, padding: '8px 10px', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', touchAction: 'manipulation' }}><Icon name="trash" size={15} /></button>
                </div>
              </div>
              {cp.telephone && <div style={{ fontSize: 12, color: '#64748b', marginBottom: 3 }}>📞 {cp.telephone}</div>}
              {cp.email && <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>✉️ {cp.email}</div>}
              <div style={{ paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                  <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Cotisation {year}</span>
                  <Badge status={st} />
                </div>
                <div style={{ background: '#f1f5f9', borderRadius: 6, height: 7, overflow: 'hidden' }}>
                  <div style={{ background: st === 'payé' ? '#10b981' : st === 'partiel' ? '#f59e0b' : '#e2e8f0', width: `${pct}%`, height: '100%', borderRadius: 6 }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#10b981' }}>{paid.toLocaleString()} MAD payé</span>
                  {cot && <span style={{ fontSize: 12, color: '#94a3b8' }}>/ {Number(cot.montant_total).toLocaleString()}</span>}
                </div>
              </div>
            </div>
          );
        })}
        {list.length === 0 && <p style={{ color: '#94a3b8', gridColumn: '1/-1', textAlign: 'center', padding: 32 }}>Aucun résultat</p>}
      </div>

      {modal && (
        <Modal title={editItem ? 'Modifier copropriétaire' : 'Nouveau copropriétaire'} onClose={close}>
          <TI label="Numéro d'appartement *" placeholder="ex: A01" value={form.numero_appartement || ''} onChange={e => ff('numero_appartement', e.target.value)} />
          <TI label="Nom du propriétaire *" placeholder="ex: Ahmed Benali" value={form.nom_proprietaire || ''} onChange={e => ff('nom_proprietaire', e.target.value)} />
          <TI label="Téléphone" placeholder="ex: 0661234567" type="tel" value={form.telephone || ''} onChange={e => ff('telephone', e.target.value)} />
          <TI label="Email" placeholder="email@exemple.com" type="email" value={form.email || ''} onChange={e => ff('email', e.target.value)} />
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
