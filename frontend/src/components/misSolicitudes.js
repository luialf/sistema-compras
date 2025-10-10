// frontend/src/components/misSolicitudes.js
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const colorByEstado = {
  CREADA: '#6b7280',
  EN_REVISION_JEFE: '#0ea5e9',
  APROBADA_JEFE: '#22c55e',
  EN_COTIZACION: '#f59e0b',
  APROBADA_GERENCIA: '#16a34a',
  ORDEN_EMITIDA: '#8b5cf6',
  FINALIZADA: '#10b981',
  RECHAZADA: '#ef4444',
};

export default function MisSolicitudes() {
  // por defecto SIN filtros para que muestre todo
  const [filtros, setFiltros] = useState({ estado: '', desde: '', hasta: '' });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [timeline, setTimeline] = useState({ open: false, data: [], nro: '' });

  const estados = useMemo(() => Object.keys(colorByEstado), []);

  // lee usuario/ID_USR desde localStorage
  const getUserInfo = () => {
    try {
      const raw = localStorage.getItem('user');
      if (!raw) return { idUsr: null, usuario: null };

      // si es string JSON lo parsea; si no, lo usa tal cual como username
      let parsed;
      try { parsed = JSON.parse(raw); } catch { parsed = raw; }

      const idUsr =
        parsed?.ID_USR ??
        parsed?.idUsr ??
        parsed?.id ??
        null;

      const usuario =
        parsed?.USUARIO_USR ??
        parsed?.usuario ??
        parsed?.username ??
        (typeof parsed === 'string' ? parsed : null);

      return { idUsr, usuario };
    } catch {
      return { idUsr: null, usuario: null };
    }
  };

  const load = async () => {
    setLoading(true);
    try {
      const { idUsr, usuario } = getUserInfo();

      const params = {};
      if (idUsr) params.idUsr = idUsr;
      if (usuario) params.usuario = usuario;
      if (filtros.estado) params.estado = filtros.estado;
      if (filtros.desde) params.desde = filtros.desde;   // YYYY-MM-DD del input date
      if (filtros.hasta) params.hasta = filtros.hasta;   // YYYY-MM-DD del input date

      const { data } = await axios.get('http://localhost:3001/api/mis-solicitudes', { params });
      setRows(data?.data || []);
    } catch (err) {
      console.error(err);
      alert('ERROR\n' + (err?.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const verSeguimiento = async (id, no) => {
    try {
      const { data } = await axios.get(`http://localhost:3001/api/mis-solicitudes/${id}/timeline`);
      setTimeline({ open: true, data: data?.data || [], nro: no });
    } catch (err) {
      console.error(err);
      alert('ERROR cargando timeline');
    }
  };

  // estilos muy básicos por si no tienes Tailwind
  const th = { padding: '8px', textAlign: 'left', borderBottom: '1px solid #ddd' };
  const td = { padding: '8px', borderBottom: '1px solid #eee' };
  const table = { width: '100%', borderCollapse: 'collapse' };
  const badge = (estado) => ({
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '6px',
    color: '#fff',
    background: colorByEstado[estado] || '#64748b',
    fontSize: 12,
  });

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 16 }}>Mis Solicitudes</h1>

      <div style={{ display: 'flex', gap: 12, alignItems: 'end', marginBottom: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12 }}>Estado</label>
          <select
            value={filtros.estado}
            onChange={(e) => setFiltros(v => ({ ...v, estado: e.target.value }))}
          >
            <option value="">(Todos)</option>
            {estados.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12 }}>Desde</label>
          <input
            type="date"
            value={filtros.desde}
            onChange={(e) => setFiltros(v => ({ ...v, desde: e.target.value }))}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12 }}>Hasta</label>
          <input
            type="date"
            value={filtros.hasta}
            onChange={(e) => setFiltros(v => ({ ...v, hasta: e.target.value }))}
          />
        </div>

        <button
          onClick={load}
          disabled={loading}
          style={{
            background: '#2563eb', color: 'white', padding: '8px 12px',
            borderRadius: 8, border: 'none', cursor: 'pointer'
          }}
        >
          {loading ? 'Cargando…' : 'Buscar'}
        </button>
      </div>

      <div style={{ overflowX: 'auto', border: '1px solid #eee', borderRadius: 8 }}>
        <table style={table}>
          <thead style={{ background: '#f8fafc' }}>
            <tr>
              <th style={th}>Solicitud</th>
              <th style={th}>Fecha</th>
              <th style={th}>Estado</th>
              <th style={th}>Proveedor</th>
              <th style={th}>Últ. movimiento</th>
              <th style={th}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td style={td}>{r.no}</td>
                <td style={td}>{r.fecha || '-'}</td>
                <td style={td}><span style={badge(r.estado)}>{r.estado}</span></td>
                <td style={td}>{r.proveedor || '-'}</td>
                <td style={td}>{r.ultima || '-'}</td>
                <td style={td}>
                  <button
                    onClick={() => verSeguimiento(r.id, r.no)}
                    style={{ background: 'transparent', color: '#2563eb', border: 'none', cursor: 'pointer' }}
                  >
                    Ver seguimiento
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td style={{ padding: 16, color: '#6b7280', textAlign: 'center' }} colSpan={6}>
                  Sin resultados
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal simple de timeline */}
      {timeline.open && (
        <div
          onClick={() => setTimeline({ open: false, data: [], nro: '' })}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: 'white', borderRadius: 12, padding: 16, width: 600, maxHeight: '80vh', overflow: 'auto' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Seguimiento — {timeline.nro}</h2>
              <button onClick={() => setTimeline({ open: false, data: [], nro: '' })}>✖</button>
            </div>
            <ol style={{ borderLeft: '3px solid #e5e7eb', paddingLeft: 12 }}>
              {timeline.data.map((t, i) => (
                <li key={i} style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>{t.fecha}</div>
                  <div style={{ fontWeight: 600 }}>{t.comentario}</div>
                </li>
              ))}
              {timeline.data.length === 0 && <div style={{ color: '#6b7280' }}>Sin eventos</div>}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
