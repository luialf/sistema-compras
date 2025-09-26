const express = require('express');
const router = express.Router();
const generadorPdf = require('../services/generadorPdf');
const ordenCompraPdf = require('../services/ordenCompraPdf');
const empleadoReporteria = require('../services/empleadoReporteria');
const usuarioReporteria = require('../services/usuarioReporteria');
const areaReporteria = require('../services/areaReporteria');
const productoReporteria = require('../services/productoReporteria');
const proveedorReporteria = require('../services/proveedorReporteria');
const solicitudCompraReporteria = require('../services/solicitudCompraReporteria');
const topProveedoresReporteria = require('../services/topProveedoresReporteria');
const maestroReporteria = require('../services/maestroReporteria');

router.post('/generarPdfCotizacion', async (req, res) => {
    const { id } = req.body;
    const result = await generadorPdf.generarCotizacionPdf(id, res);

    if (!result) { res.status(500).json(false); }
});

router.post('/generarPdfOrdenCompra', async (req, res) => {
    const { id, idProv } = req.body;
    const result = await ordenCompraPdf.generarOcPdf(id, idProv, res);

    if (!result) { res.status(500).json(false); }
});

router.post('/generarReporteEmpleado', async (req, res) => {
    const { estatus, puesto, formatoSeleccionado } = req.body;

    let result;
    if( formatoSeleccionado == "PDF" ){
        result = await empleadoReporteria.reporteEmpleadoPdf(estatus, puesto, res);
    }else{
        result = await empleadoReporteria.reporteEmpleadoExcel(estatus, puesto, res);
    }

    if (!result) { res.status(500).json(false); }
});

router.post('/generarReporteUsuario', async (req, res) => {
    const { estatus, formatoSeleccionado } = req.body;

    let result;
    if( formatoSeleccionado == "PDF" ){
        result = await usuarioReporteria.reporteUsuarioPdf(estatus, res);
    }else{
        result = await usuarioReporteria.reporteUsuarioExcel(estatus, res);
    }

    if (!result) { res.status(500).json(false); }
});

router.post('/generarReporteArea', async (req, res) => {
    const { area, formatoSeleccionado } = req.body;

    let result;
    if( formatoSeleccionado == "PDF" ){
        result = await areaReporteria.reporteAreaPdf(area, res);
    }else{
        result = await areaReporteria.reporteAreaExcel(area, res);
    }

    if (!result) { res.status(500).json(false); }
});

router.post('/generarReporteProducto', async (req, res) => {
    const { proveedor, producto, area, formatoSeleccionado } = req.body;

    let result;
    if( formatoSeleccionado == "PDF" ){
        result = await productoReporteria.reporteProductoPdf(proveedor, producto, area, res);
    }else{
        result = await productoReporteria.reporteProductoExcel(proveedor, producto, area, res);
    }

    if (!result) { res.status(500).json(false); }
});

router.post('/generarReporteProveedor', async (req, res) => {
    const { estatus, formatoSeleccionado } = req.body;

    let result;
    if( formatoSeleccionado == "PDF" ){
        result = await proveedorReporteria.reporteProveedorPdf(estatus, res);
    }else{
        result = await proveedorReporteria.reporteProveedorExcel(estatus, res);
    }

    if (!result) { res.status(500).json(false); }
});

router.post('/selectSolicitante', async (req, res) => {

    const filter = await solicitudCompraReporteria.consultSelect();
    
    filter ? res.json(filter) : res.status(401).send('Without Access to User Data');
});

router.post('/generarReporteSolicitudComp', async (req, res) => {
    const { fechaInicial, fechaFinal, solicitante, formatoSeleccionado } = req.body;

    let result;
    if( formatoSeleccionado == "PDF" ){
        result = await solicitudCompraReporteria.reporteSolicitudCompPdf(fechaInicial, fechaFinal, solicitante, res);
    }else{
        result = await solicitudCompraReporteria.reporteSolicitudCompExcel(fechaInicial, fechaFinal, solicitante, res);
    }

    if (!result) { res.status(500).json(false); }
});

router.post('/generarReporteTopProveedores', async (req, res) => {
    const { fechaInicial, fechaFinal, formatoSeleccionado } = req.body;

    let result;
    if( formatoSeleccionado == "PDF" ){
        result = await topProveedoresReporteria.reporteTopProveedoresPdf(fechaInicial, fechaFinal, res);
    }else{
        result = await topProveedoresReporteria.reporteTopProveedoresExcel(fechaInicial, fechaFinal, res);
    }

    if (!result) { res.status(500).json(false); }
});

router.post('/generarReporteMaestro', async (req, res) => {
    const { fechaInicial, fechaFinal } = req.body;

    let result = await maestroReporteria.reporteMaestroExcel(fechaInicial, fechaFinal, res);

    if (!result) { res.status(500).json(false); }
});

module.exports = router;