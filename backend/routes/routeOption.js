const express = require('express');
const router = express.Router();
const opcion = require('../services/opcion');

//Ruta para obtener los valores de la tabla opcion
router.post('/opcion', async (req, res) => {
    const filter = await opcion.consultOpcion();
    
    filter ? res.json(filter) : res.status(401).send('Option did not find data');
});

//Ruta para guardar la opcion
router.post('/guardarOpcion', async (req, res) => {
    const { modulo, opcionEncrypt, rutaEncrypt, descripcionEncrypt } = req.body;
    const result = await opcion.saveOpcion(modulo, opcionEncrypt, rutaEncrypt, descripcionEncrypt);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para editar la opcion
router.post('/editarOpcion', async (req, res) => {
    const { id, modulo, opcionEncrypt, rutaEncrypt, descripcionEncrypt } = req.body;
    const result = await opcion.editOpcion(id, modulo, opcionEncrypt, rutaEncrypt, descripcionEncrypt);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para eliminar la opcion
router.post('/eliminarOpcion', async (req, res) => {
    const { id } = req.body;
    const result = await opcion.deleteOpcion(id);
    
    result ? res.json(true) : res.status(500).json(false);
});

module.exports = router;