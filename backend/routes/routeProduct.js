const express = require('express');
const router = express.Router();
const producto = require('../services/producto');

//Ruta para obtener los valores de la tabla producto
router.post('/producto', async (req, res) => {
    const filter = await producto.consultProducto();
    
    filter ? res.json(filter) : res.status(401).send('Product did not find data');
});

//Ruta para guardar el producto
router.post('/guardarProducto', async (req, res) => {
    const { proveedor, area, nombreEncrypt, descripcionEncrypt, cantidad } = req.body;
    const result = await producto.saveProducto(proveedor, area, nombreEncrypt, descripcionEncrypt, cantidad);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para editar el producto
router.post('/editarProducto', async (req, res) => {
    const { id, proveedor, area, nombreEncrypt, descripcionEncrypt, cantidad } = req.body;
    const result = await producto.editProducto(id, proveedor, area, nombreEncrypt, descripcionEncrypt, cantidad);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para eliminar el producto
router.post('/eliminarProducto', async (req, res) => {
    const { id } = req.body;
    const result = await producto.deleteProducto(id);
    
    result ? res.json(true) : res.status(500).json(false);
});

module.exports = router;