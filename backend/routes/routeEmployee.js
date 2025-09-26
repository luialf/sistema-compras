const express = require('express');
const router = express.Router();
const empleado = require('../services/empleado');

//Ruta para obtener los valores de la tabla empleado
router.post('/empleado', async (req, res) => {
    const filter = await empleado.consultEmpleado();
    
    filter ? res.json(filter) : res.status(401).send('Employee did not find data');
});

//Ruta para obtener los valores del select de la tabla puesto
router.post('/puestoSelect', async (req, res) => {
    const filter = await empleado.consultPuestoSelect();
    
    filter ? res.json(filter) : res.status(401).send('Load select position');
});

//Ruta para guardar el empleado
router.post('/guardarEmpleado', async (req, res) => {
    const { puesto, empleadoEncrypt, telefono, direccionEncrypt, jefeInmediato, email } = req.body;
    const result = await empleado.saveEmpleado(puesto, empleadoEncrypt, telefono, direccionEncrypt, jefeInmediato, email);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para editar el empleado
router.post('/editarEmpleado', async (req, res) => {
    const { id, puesto, empleadoEncrypt, telefono, direccionEncrypt, jefeInmediato, email } = req.body;
    const result = await empleado.editEmpleado(id, puesto, empleadoEncrypt, telefono, direccionEncrypt, jefeInmediato, email);
    
    result ? res.json(result) : res.status(500).json(false);
});

//Ruta para eliminar el empleado
router.post('/eliminarEmpleado', async (req, res) => {
    const { id } = req.body;
    const result = await empleado.deleteEmpleado(id);
    
    result ? res.json(true) : res.status(500).json(false);
});

module.exports = router;