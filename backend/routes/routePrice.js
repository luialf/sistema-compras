const express = require('express');
const router = express.Router();
const cotizacion = require('../services/cotizacion');

//Ruta para obtener el select con todos los gerentes existentes
router.post('/selectGerente', async (req, res) => {
    const filter = await cotizacion.consultGerente();
    
    filter ? res.json(filter) : res.status(401).send('No access, error');
});

//Ruta para realizar una cotizacion
router.post('/realizarCotizacion', async (req, res) => {
    const { id, proveedores, detalleSolcitud } = req.body;
    const result = await cotizacion.realizarCotizacion(id, proveedores, detalleSolcitud);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para validar si la cotizacion ya se realizo
router.post('/validarExisteCotizacion', async (req, res) => {
    const { id } = req.body;
    const result = await cotizacion.validarExistenciaCotizacion(id);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para enviar y guardar un log de la cotizacion
router.post('/enviarCotizacion', async (req, res) => {
    const { id, comentarioEncrypt, gerenteFinanciero, estatus, auxiliarCompra } = req.body;
    const result = await cotizacion.enviarCotizacion(id, comentarioEncrypt, gerenteFinanciero, estatus, auxiliarCompra);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para obtener los proveedores por cotizacion
router.post('/proveedorPorCotizacion', async (req, res) => {
    const { id } = req.body;
    const filter = await cotizacion.selectProvCotizacion(id);
    
    filter ? res.json(filter) : res.status(401).send('No access, error');
});

//Ruta para obtener el detalle de la cotizacion realizada
router.post('/datosCotizacionDetalle', async (req, res) => {
    const { id, proveedor } = req.body;
    const filter = await cotizacion.datoCotizacionDetalle(id, proveedor);
    
    filter ? res.json(filter) : res.status(401).send('No access, error');
});

//Ruta para enviar la cotizacion hecha al proveedor
router.post('/enviarProveedor', async (req, res) => {
    const { id, idProv, estatus, gerente } = req.body;
    const result = await cotizacion.enviarProveedor(id, idProv, estatus, gerente);
    
    result ? res.json(result) : res.status(500).json(false);
});

module.exports = router;