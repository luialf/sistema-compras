const express = require('express');
const router = express.Router();
const dataUser = require('../services/dataUser');
const usuario = require('../services/usuario');

//Ruta para validar los datos del usuario logueado
router.post('/dataUser', async (req, res) => {
    const { usernameEncrypt } = req.body;
    const filter = await dataUser.consultDataUser(usernameEncrypt);
    
    filter ? res.json(filter) : res.status(401).send('Without Access to User Data');
});

//Ruta para obtener los valores de la tabla usuario
router.post('/usuario', async (req, res) => {
    const filter = await usuario.consultUsuario();
    
    filter ? res.json(filter) : res.status(401).send('User did not find data');
});

//Ruta para obtener los valores del select de la tabla empleado
router.post('/empleadoSelect', async (req, res) => {
    const filter = await usuario.consultEmpleadoSelect();
    
    filter ? res.json(filter) : res.status(401).send('Load select employee');
});

//Ruta para guardar el usuario
router.post('/guardarUsuario', async (req, res) => {
    const { empleado, usuarioEncrypt, contraseniaEncrypt } = req.body;
    const result = await usuario.saveUsuario(empleado, usuarioEncrypt, contraseniaEncrypt);
    
    result ? res.json(true) : res.status(500).json(false);
});

//Ruta para eliminar el usuario
router.post('/eliminarUsuario', async (req, res) => {
    const { id } = req.body;
    const result = await usuario.deleteUsuario(id);
    
    result ? res.json(true) : res.status(500).json(false);
});

//Ruta para resetear la contraseña del usuario
router.post('/resetUsuario', async (req, res) => {
    const { id, userEncrypt } = req.body;
    const result = await usuario.resetUsuario(id, userEncrypt);
    
    result ? res.json(true) : res.status(500).json(false);
});

module.exports = router;