// backend/routes/routeTray.js
const express = require('express');
const router = express.Router();
const bandejaSvc = require('../services/bandeja');

// Bandeja combinada (JEFE: CREADA / GERENTE: EN_COTIZACION)
router.post('/bandeja', async (req, res) => {
  try {
    const { idEmp } = req.body; // ID_EMP del usuario logueado (Alfredo = 1)
    console.log('[POST /bandeja] body =>', req.body, '| idEmp ->', idEmp);
    const data = await bandejaSvc.bandejaPorResponsable(Number(idEmp));
    return res.json(data || []);
  } catch (e) {
    console.error('POST /bandeja =>', e.message);
    return res.status(500).json([]);
  }
});

// (Opcional) Bandeja clásica solo de gerente
router.post('/bandejaGerente', async (req, res) => {
  try {
    const { idEmp } = req.body;
    const data = await bandejaSvc.bandejaGerente(Number(idEmp));
    return res.json(data || []);
  } catch (e) {
    console.error('POST /bandejaGerente =>', e.message);
    return res.status(500).json([]);
  }
});

module.exports = router;
