const express = require('express');
const router = express.Router();
const ordenCompra = require('../services/ordenCompra');
const historico = require('../services/historico');

//Ruta para camibar el estatus de la Orden de Compra
router.post('/cambiarEstatusOC', async (req, res) => {
    const { id } = req.body;
    const result = await ordenCompra.cambiarEstatusOC(id);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para obtener los datos de la orden de compra
router.post('/obtenerOrdenesCompra', async (req, res) => {
    const { idEmp } = req.body;
    const filter = await ordenCompra.obtenerOrdenesCompra(idEmp);
    
    filter ? res.json(filter) : res.status(401).send('No access, error');
});

//Ruta para guardar y dar por finalizada la orden de compra
router.post('/finalizarOrdenCompra', async (req, res) => {
    const { id, idProv, nombreEssol, idAux, nombreAuxiliar } = req.body;
    const result = await ordenCompra.finalizarOrdenCompra(id, idProv, nombreEssol, idAux, nombreAuxiliar, res);
    
    if (!result) { res.status(500).json(false); }
});

//Ruta para obtener las solicitudes de cada usuario
router.post('/obtenerMisSolicitudes', async (req, res) => {
    const { idEmp } = req.body;
    const filter = await historico.obtenerMisSolicitudes(idEmp);
    
    filter ? res.json(filter) : res.status(401).send('No access, error');
});

//Ruta para obtener los comentarios de cada solicitud
router.post('/comentariosPorSolicitud', async (req, res) => {
    const { idSolc } = req.body;
    const filter = await historico.comentariosPorSolicitud(idSolc);
    
    filter ? res.json(filter) : res.status(401).send('No access, error');
});

//Ruta para obtener las solicitudes finalizadas y Aceptadas de cada Jefe Inmediato
router.post('/obtenerSolicitudesJefeIn', async (req, res) => {
    const { idEmp } = req.body;
    const filter = await historico.obtenerSolicitudesJefeIn(idEmp);
    
    filter ? res.json(filter) : res.status(401).send('No access, error');
});

//Ruta para descargar la factura
router.post('/descargarFactura', async (req, res) => {
    const { id, idProv } = req.body;
    const result = await ordenCompra.descargarFactura(id, idProv, res);
    
    if (!result) { res.status(500).json(false); }
});

module.exports = router;