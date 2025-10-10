// backend/routes/routeSendRequest.js
const express = require('express');
const router = express.Router();
const enviarSolicitud = require('../services/enviarSolicitud');

// -----------------------------------------------------------------------------
// Crear / enviar solicitud
// -----------------------------------------------------------------------------
router.post('/enviarSolicitud', async (req, res) => {
  try {
    const { comentarioEncrypt, data, dataUser, jefeInmediato } = req.body;
    const result = await enviarSolicitud.solicitudCompra(
      comentarioEncrypt,
      data,
      dataUser,
      jefeInmediato
    );
    return result ? res.json(result) : res.status(500).json(false);
  } catch (e) {
    console.error('POST /enviarSolicitud =>', e.message);
    return res.status(500).json(false);
  }
});

// -----------------------------------------------------------------------------
// Datos principales de una solicitud
// -----------------------------------------------------------------------------
router.post('/datosSolicitud', async (req, res) => {
  try {
    const { id } = req.body;
    const filter = await enviarSolicitud.datoPrincipal(id);
    return filter ? res.json(filter) : res.status(401).send('No access, error');
  } catch (e) {
    console.error('POST /datosSolicitud =>', e.message);
    return res.status(500).json(false);
  }
});

// -----------------------------------------------------------------------------
// Detalle de una solicitud
// -----------------------------------------------------------------------------
router.post('/datosDetalleSolicitud', async (req, res) => {
  try {
    const { id } = req.body;
    const filter = await enviarSolicitud.datoDetalle(id);
    return filter ? res.json(filter) : res.status(401).send('No access, error');
  } catch (e) {
    console.error('POST /datosDetalleSolicitud =>', e.message);
    return res.status(500).json(false);
  }
});

// -----------------------------------------------------------------------------
// Rechazar solicitud
// -----------------------------------------------------------------------------
router.post('/rechazarSolicitud', async (req, res) => {
  try {
    const { id, comentarioEncrypt, jefeInmediato, estatus } = req.body;
    const result = await enviarSolicitud.rechazarSolicitud(
      id,
      comentarioEncrypt,
      jefeInmediato,
      estatus
    );
    return result ? res.json(result) : res.status(500).json(false);
  } catch (e) {
    console.error('POST /rechazarSolicitud =>', e.message);
    return res.status(500).json(false);
  }
});

// -----------------------------------------------------------------------------
// Autorizar solicitud (jefe inmediato)
// -----------------------------------------------------------------------------
router.post('/autorizarSolicitud', async (req, res) => {
  try {
    const { id, comentarioEncrypt, jefeInmediato, estatus, detalleSolcitud, auxiliar } = req.body;
    const result = await enviarSolicitud.autorizarSolicitud(
      id,
      comentarioEncrypt,
      jefeInmediato,
      estatus,
      detalleSolcitud,
      auxiliar
    );
    return result ? res.json(result) : res.status(500).json(false);
  } catch (e) {
    console.error('POST /autorizarSolicitud =>', e.message);
    return res.status(500).json(false);
  }
});

// -----------------------------------------------------------------------------
// Auxiliares de compras (para combos)
// -----------------------------------------------------------------------------
router.post('/selectAuxiliar', async (_req, res) => {
  try {
    const rows = await enviarSolicitud.consultAuxiliar();
    return rows ? res.json(rows) : res.status(401).send('Load select assistant');
  } catch (e) {
    console.error('POST /selectAuxiliar =>', e.message);
    return res.status(500).json(false);
  }
});

// -----------------------------------------------------------------------------
// Bandeja clásica del GERENTE (compatibilidad)
// -----------------------------------------------------------------------------
router.post('/bandejaGerente', async (req, res) => {
  try {
    const { idEmp } = req.body;
    console.log('[POST /bandejaGerente] body =>', req.body);
    const data = await enviarSolicitud.bandejaGerente(Number(idEmp));
    console.log('[POST /bandejaGerente] rows =>', (data || []).length);
    return res.json(data || []);
  } catch (e) {
    console.error('POST /bandejaGerente =>', e.message);
    return res.status(500).json([]);
  }
});

// -----------------------------------------------------------------------------
// Bandeja combinada por responsable (JEFE: CREADA / GERENTE: EN_COTIZACION)
// -----------------------------------------------------------------------------
router.post('/bandejaResponsable', async (req, res) => {
  try {
    const idEmpRaw = req.body?.idEmp ?? req.body?.ID_EMP ?? req.body?.id;
    const idEmp = Number(idEmpRaw);
    console.log('[POST /bandejaResponsable] body =>', req.body, ' | idEmp ->', idEmp);

    if (!Number.isFinite(idEmp)) {
      console.warn('[POST /bandejaResponsable] idEmp inválido. Body recibido:', req.body);
      return res.json([]); // devolvemos vacío para no romper el front
    }

    const data = await enviarSolicitud.bandejaPorResponsable(idEmp);
    console.log('[POST /bandejaResponsable] rows =>', (data || []).length);
    return res.json(data || []);
  } catch (e) {
    console.error('POST /bandejaResponsable =>', e.message);
    return res.status(500).json([]);
  }
});

// -----------------------------------------------------------------------------
// ✅ Alias: /bandeja -> usa la lógica combinada (es la que necesita Alfredo)
// -----------------------------------------------------------------------------
router.post('/bandeja', async (req, res) => {
  try {
    const idEmpRaw = req.body?.idEmp ?? req.body?.ID_EMP ?? req.body?.id;
    const idEmp = Number(idEmpRaw);
    console.log('[POST /bandeja] body =>', req.body, ' | idEmp ->', idEmp);

    if (!Number.isFinite(idEmp)) {
      console.warn('[POST /bandeja] idEmp inválido. Body recibido:', req.body);
      return res.json([]);
    }

    const data = await enviarSolicitud.bandejaPorResponsable(idEmp);
    console.log('[POST /bandeja] rows =>', (data || []).length);
    return res.json(data || []);
  } catch (e) {
    console.error('POST /bandeja =>', e.message);
    return res.status(500).json([]);
  }
});

// -----------------------------------------------------------------------------
// Proveedores activos (para combos)
// -----------------------------------------------------------------------------
router.get('/proveedores', async (_req, res) => {
  try {
    const rows = await enviarSolicitud.listarProveedores();
    const data = (rows || []).map(r => ({ id: r[0], nombre: r[1] }));
    console.log('[GET /proveedores] ->', data.length, 'items');
    return res.json(data);
  } catch (e) {
    console.error('[GET /proveedores] =>', e.message);
    return res.json([]);
  }
});

// -----------------------------------------------------------------------------
// Seleccionar proveedor y avanzar estatus a APROBADA_GERENCIA
// -----------------------------------------------------------------------------
router.post('/enviarProveedor', async (req, res) => {
  try {
    const { id, idProv } = req.body; // id = ID_SOLC, idProv = ID_PROV
    const result = await enviarSolicitud.seleccionarProveedor(id, idProv);
    return result ? res.json(1) : res.status(500).json(false);
  } catch (e) {
    console.error('POST /enviarProveedor =>', e.message);
    return res.status(500).json(false);
  }
});

module.exports = router;
