// backend/routes/routeMyRequests.js
const express = require('express');
const router = express.Router();
const { misSolicitudes, timelineSolicitud } = require('../services/misSolicitudes');
const { getPool } = require('../config/dbConfig');

/**
 * Resuelve ID_USR:
 * - Si viene idUsr, lo usa
 * - Si viene usuario, busca ID_USR por USUARIO_USR (case-insensitive)
 */
async function resolveIdUsr(idUsrRaw, usuarioRaw) {
  if (Number.isFinite(Number(idUsrRaw))) return Number(idUsrRaw);

  const usuario = (usuarioRaw || '').trim();
  if (!usuario) return null;

  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();
    const r = await cn.execute(
      `SELECT ID_USR FROM USUARIO WHERE UPPER(USUARIO_USR) = UPPER(:u)`,
      { u: usuario }
    );
    return r.rows?.[0]?.[0] ?? null;
  } finally {
    if (cn) await cn.close();
  }
}

/**
 * GET /api/mis-solicitudes?idUsr=#&usuario=xxx&estado=&desde=YYYY-MM-DD&hasta=YYYY-MM-DD
 */
router.get('/mis-solicitudes', async (req, res) => {
  try {
    const { idUsr: idUsrRaw, usuario, estado, desde, hasta } = req.query;
    const idUsr = await resolveIdUsr(idUsrRaw, usuario);

    if (!Number.isFinite(Number(idUsr))) {
      return res
        .status(400)
        .json({ ok: false, error: 'idUsr/usuario no válido: no se pudo resolver ID_USR' });
    }

    const data = await misSolicitudes(Number(idUsr), { estado, desde, hasta });
    res.json({ ok: true, data });
  } catch (e) {
    console.error('[GET /mis-solicitudes]', e);
    res.status(500).json({ ok: false, error: String(e.message || e) });
  }
});

/** GET /api/mis-solicitudes/:id/timeline */
router.get('/mis-solicitudes/:id/timeline', async (req, res) => {
  try {
    const data = await timelineSolicitud(req.params.id);
    res.json({ ok: true, data });
  } catch (e) {
    console.error('[GET /mis-solicitudes/:id/timeline]', e);
    res.status(500).json({ ok: false, error: String(e.message || e) });
  }
});

module.exports = router;
