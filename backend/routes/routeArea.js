const express = require('express');
const router = express.Router();
const area = require('../services/area');

//Ruta para obtener los valores de la tabla area
router.post('/area', async (req, res) => {
    const filter = await area.consultArea();
    
    filter ? res.json(filter) : res.status(401).send('Area did not find data');
});

//Ruta para guardar el area
router.post('/guardarArea', async (req, res) => {
    const { areaEncrypt } = req.body;
    const result = await area.saveArea(areaEncrypt);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para editar el area
router.post('/editarArea', async (req, res) => {
    const { id, areaEncrypt } = req.body;
    const result = await area.editArea(id, areaEncrypt);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para eliminar el area
router.post('/eliminarArea', async (req, res) => {
    const { id } = req.body;
    const result = await area.deleteArea(id);
    
    result ? res.json(true) : res.status(500).json(false);
});

module.exports = router;