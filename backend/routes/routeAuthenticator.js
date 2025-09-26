const express = require('express');
const router = express.Router();
const authService = require('../services/authService');

//Ruta para validar las credenciales del usuario
router.post('/login', async (req, res) => {
    const { usernameEncrypt, passwordEncrypt } = req.body;
    const user = await authService.authenticateUser(usernameEncrypt, passwordEncrypt);
    
    user ? res.json(user) : res.status(401).send('Invalid Credentials');
});

module.exports = router;