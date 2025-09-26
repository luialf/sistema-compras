const express = require('express');
const router = express.Router();
const permiso = require('../services/permiso');

//Ruta para obtener los valores de la tabla permiso
router.post('/permiso', async (req, res) => {
    const filter = await permiso.consultArea();
    
    filter ? res.json(filter) : res.status(401).send('Permission did not find data');
});

//Ruta para obtener los valores para el modal de permiso
router.post('/permisoModal', async (req, res) => {
    const { id } = req.body;
    const filter = await permiso.consultModal(id);
    
    filter ? res.json(filter) : res.status(401).send('Load Modal Permission');
});

//Ruta para obtener el select para el modal permiso
router.post('/permisoSelect', async (req, res) => {
    const { id } = req.body;
    const filter = await permiso.consultSelect(id);
    
    filter ? res.json(filter) : res.status(401).send('Load select permission');
});

//Ruta para eliminar el permiso
router.post('/eliminarPermiso', async (req, res) => {
    const { idArea, idOpcion } = req.body;
    const result = await permiso.deletePermiso(idArea, idOpcion);
    
    result ? res.json(true) : res.status(500).json(false);
});

//Ruta para guardar el permiso
router.post('/guardarPermiso', async (req, res) => {
    const { idArea, idOpcion } = req.body;
    const result = await permiso.savePermiso(idArea, idOpcion);
    
    result ? res.json(true) : res.status(500).json(false);
});

module.exports = router;