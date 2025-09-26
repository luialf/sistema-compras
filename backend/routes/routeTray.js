const express = require('express');
const router = express.Router();
const bandeja = require('../services/bandeja');

//Ruta para validar los sms del rol Jefe Inmediato
router.post('/smsBandejaJefeInmediato', async (req, res) => {
    const { idEmp, idPue } = req.body;
    const filter = await bandeja.consultSmsBandejaJefeInmediato(idEmp, idPue);
    
    filter ? res.json(filter) : res.status(401).send('Without access to SMS from Immediate Boss');
});

//Ruta para validar los sms del rol Auxiliar
router.post('/smsBandejaAuxiliar', async (req, res) => {
    const { idEmp, idPue } = req.body;
    const filter = await bandeja.consultSmsBandejaAuxiliar(idEmp, idPue);
    
    filter ? res.json(filter) : res.status(401).send('No access to Auxiliary SMS');
});

//Ruta para validar los sms de rol Gerente
router.post('/smsBandejaGerente', async (req, res) => {
    const { idEmp, idPue } = req.body;
    const filter = await bandeja.consultSmsBandejaGerente(idEmp, idPue);
    
    filter ? res.json(filter) : res.status(401).send('No access to Manager SMS');
});

//Ruta para validar los mensajes de la bandeja del rol Jefe Inmediato
router.post('/bandejaJefeInmediato', async (req, res) => {
    const { idEmp, idPue } = req.body;
    const filter = await bandeja.consultBandejaJefeInmediato(idEmp, idPue);
    
    filter ? res.json(filter) : res.status(401).send('Without access to Immediate Boss tray');
});

//Ruta para validar los mensajes de la bandeja del rol Auxiliar
router.post('/bandejaAuxiliar', async (req, res) => {
    const { idEmp, idPue } = req.body;
    const filter = await bandeja.consultBandejaAuxiliar(idEmp, idPue);
    
    filter ? res.json(filter) : res.status(401).send('No access to Auxiliary tray');
});

//Ruta para validar los mensajes de la bandeja del rol Gerente
router.post('/bandejaGerente', async (req, res) => {
    const { idEmp, idPue } = req.body;
    const filter = await bandeja.consultBandejaGerente(idEmp, idPue);
    
    filter ? res.json(filter) : res.status(401).send('No access to Manager tray');
});

module.exports = router;