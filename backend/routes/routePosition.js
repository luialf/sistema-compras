const express = require('express');
const router = express.Router();
const puesto = require('../services/puesto');

//Ruta para obtener los valores de la tabla puesto
router.post('/puesto', async (req, res) => {
    const filter = await puesto.consultPuesto();
    
    filter ? res.json(filter) : res.status(401).send('Position did not find data');
});

//Ruta para obtener los valores del select de la tabla area
router.post('/areaSelect', async (req, res) => {
    const filter = await puesto.consultAreaSelect();
    
    filter ? res.json(filter) : res.status(401).send('Load select area');
});

//Ruta para guardar el puesto
router.post('/guardarPuesto', async (req, res) => {
    const { area, puestoEncrypt } = req.body;
    const result = await puesto.savePuesto(area, puestoEncrypt);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para editar el puesto
router.post('/editarPuesto', async (req, res) => {
    const { id, area, puestoEncrypt } = req.body;
    const result = await puesto.editPuesto(id, area, puestoEncrypt);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para eliminar el puesto
router.post('/eliminarPuesto', async (req, res) => {
    const { id } = req.body;
    const result = await puesto.deletePuesto(id);
    
    result ? res.json(true) : res.status(500).json(false);
});

module.exports = router;