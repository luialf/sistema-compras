const express = require('express');
const router = express.Router();
const enviarSolicitud = require('../services/enviarSolicitud');

//Ruta para enviar y guardar una solicitud
router.post('/enviarSolicitud', async (req, res) => {
    const { comentarioEncrypt, data, dataUser, jefeInmediato } = req.body;
    const result = await enviarSolicitud.solicitudCompra(comentarioEncrypt, data, dataUser, jefeInmediato);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para obtener los datos de la solicitud realizada
router.post('/datosSolicitud', async (req, res) => {
    const { id } = req.body;
    const filter = await enviarSolicitud.datoPrincipal(id);
    
    filter ? res.json(filter) : res.status(401).send('No access, error');
});

//Ruta para obtener el detalle de los datos de la solicitud
router.post('/datosDetalleSolicitud', async (req, res) => {
    const { id } = req.body;
    const filter = await enviarSolicitud.datoDetalle(id);
    
    filter ? res.json(filter) : res.status(401).send('No access, error');
});

//Ruta para rechazar la solicitud realizada
router.post('/rechazarSolicitud', async (req, res) => {
    const { id, comentarioEncrypt, jefeInmediato, estatus } = req.body;
    const result = await enviarSolicitud.rechazarSolicitud(id, comentarioEncrypt, jefeInmediato, estatus);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para autorizar la solicitud realizada
router.post('/autorizarSolicitud', async (req, res) => {
    const { id, comentarioEncrypt, jefeInmediato, estatus, detalleSolcitud, auxiliar } = req.body;
    const result = await enviarSolicitud.autorizarSolicitud(id, comentarioEncrypt, jefeInmediato, estatus, detalleSolcitud, auxiliar);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para obtener el select de los auxiliares disponibles
router.post('/selectAuxiliar', async (req, res) => {
    const filter = await enviarSolicitud.consultAuxiliar();
    
    filter ? res.json(filter) : res.status(401).send('Load select assistant');
});

module.exports = router;