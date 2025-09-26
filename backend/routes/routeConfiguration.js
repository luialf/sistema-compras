const express = require('express');
const router = express.Router();
const slideConfiguracion = require('../services/slideConfiguracion');

//Ruta para validar los accesos de las pantallas de los usuarios
router.post('/slide', async (req, res) => {
    const { usernameEncrypt, moduleEncrypt } = req.body;
    const filter = await slideConfiguracion.consultSlide(usernameEncrypt, moduleEncrypt);
    
    filter ? res.json(filter) : res.status(401).send('No Screen Access');
});

module.exports = router;