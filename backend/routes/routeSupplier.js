const express = require('express');
const router = express.Router();
const proveedor = require('../services/proveedor');

//Ruta para obtener los valores de la tabla proveedor
router.post('/proveedor', async (req, res) => {
    const filter = await proveedor.consultProveedor();
    
    filter ? res.json(filter) : res.status(401).send('Supplier did not find data');
});

//Ruta para guardar el proveedor
router.post('/guardarProveedor', async (req, res) => {
    const { proveedorEncrypt, direccionEncrypt, nit, telefono, correoEncrypt  } = req.body;
    const result = await proveedor.saveProveedor(proveedorEncrypt, direccionEncrypt, nit, telefono, correoEncrypt);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para editar el proveedor
router.post('/editarProveedor', async (req, res) => {
    const { id, proveedorEncrypt, direccionEncrypt, nit, telefono, correoEncrypt } = req.body;
    const result = await proveedor.editProveedor(id, proveedorEncrypt, direccionEncrypt, nit, telefono, correoEncrypt);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para eliminar el proveedor
router.post('/eliminarProveedor', async (req, res) => {
    const { id } = req.body;
    const result = await proveedor.deleteProveedor(id);
    
    result ? res.json(true) : res.status(500).json(false);
});

module.exports = router;