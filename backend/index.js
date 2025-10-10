const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const routeAuthenticator = require('./routes/routeAuthenticator');
const routeConfiguration = require('./routes/routeConfiguration');
const routeArea = require('./routes/routeArea');
const routeEmployee = require('./routes/routeEmployee');
const routeOption = require('./routes/routeOption');
const routePermission = require('./routes/routePermission');
const routePosition = require('./routes/routePosition');
const routePrice = require('./routes/routePrice');
const routeProduct = require('./routes/routeProduct');
const routePurchaseOrder = require('./routes/routePurchaseOrder');
const routeReport = require('./routes/routeReport');
const routeSendRequest = require('./routes/routeSendRequest');
const routeSupplier = require('./routes/routeSupplier');
const routeTray = require('./routes/routeTray');
const routeUser = require('./routes/routeUser');
const routeMyRequests = require('./routes/routeMyRequests');

const app = express();
const port = 3001;

app.use(cors());
app.use(bodyParser.json());

//Metodos de validacion de Autenticacion
app.use('/api', routeAuthenticator);
//Metodos para ceder y quitar permiso a roles
app.use('/api', routePermission);
//Metodos de permiso a bandeja segun roles
app.use('/api', routeTray);
//Metodos de Configuracion
app.use('/api', routeConfiguration);
//Metodos de Usuario (CRUD - Read, Create, Update, Delete)
app.use('/api', routeUser);
//Metodos de Empleado (CRUD - Read, Create, Update, Delete)
app.use('/api', routeEmployee);
//Metodos de Area (CRUD - Read, Create, Update, Delete)
app.use('/api', routeArea);
//Metodos de Puesto (CRUD - Read, Create, Update, Delete)
app.use('/api', routePosition);
//Metodos de Opcion (CRUD - Read, Create, Update, Delete)
app.use('/api', routeOption);
//Metodos de Producto (CRUD - Read, Create, Update, Delete)
app.use('/api', routeProduct);
//Metodos de Proveedor (CRUD - Read, Create, Update, Delete)
app.use('/api', routeSupplier);

//Metodos para realizar una solicitud de compra
app.use('/api', routeSendRequest);
//Metodos para realizar la cotizacion de la solicitud de compra
app.use('/api', routePrice);
//Metodos para relizar la orden de compra de la solicitud de compra
app.use('/api', routePurchaseOrder);
app.use('/api', routeMyRequests);

//Metodos de reporteria
app.use('/api', routeReport);
app.use('/api', require('./routes/routeTray'));

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});