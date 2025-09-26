import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import { useNavigate } from 'react-router-dom';
import { iconAwesome, mostrarExito, encrypt, mostrarError, bottomType, createTableComplete, preguntaConFuncion } from './tools/FunctionAlert';

const user = JSON.parse(localStorage.getItem('user'));

function Finalizarsol() {
  const [ordenCompra, setOrdenCompra] = useState([]);
  const navigate = useNavigate();

  const fetchOrdenCompra = async () => {
    try {
      const usernameEncrypt = encrypt(user);
      const responseDataUser = await axios.post('http://localhost:3001/api/dataUser', { usernameEncrypt });
      const idEmp = responseDataUser.data[0][0];

      const response = await axios.post('http://localhost:3001/api/obtenerOrdenesCompra', { idEmp });

      const mappedData = response.data.map(item => ({
        id: item[0],
        noSolc: item[1],
        nombreEmp: item[2],
        nombreEssol: item[3],
        idProv: item[4],
        nombreProv: item[5],
        fechaSolc: item[6],
        idAux: item[7],
        nombreAuxiliar: item[8]
      }));

      setOrdenCompra(mappedData);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchOrdenCompra();
  }, []);

  const columns = [
    {
      name: 'No Solicitud',
      selector: row => row.noSolc,
      sortable: true
    },
    {
      name: 'Solicitante',
      selector: row => row.nombreEmp,
      sortable: true
    },
    {
      name: 'Estatus',
      selector: row => row.nombreEssol,
      sortable: true
    },
    {
      name: 'Proveedor',
      selector: row => row.nombreProv,
      sortable: true
    },
    {
      name: 'Fecha Solicito',
      selector: row => row.fechaSolc,
      sortable: true
    },
    {
      name: 'Descargar Orden Compra',
      cell: row => (
        bottomType(descargarCotizacion, row, 'white', 'faFilePdf', 'column')
      )
    },
    {
      name: 'Finalizar',
      cell: row => (
        <button onClick={() => { finalizar(row) }} className="bottonColumn" style={{ color: 'green' }}>
          {iconAwesome('faShoppingCart')}
        </button>
      )
    }
  ];

  const descargarCotizacion = async (row) =>{
    const id = row.id;
    const idProv = row.idProv;
    const noSolc = row.noSolc;

    try {
      const fecha = new Date();
      const opciones = { day: '2-digit', month: 'short', year: 'numeric' };
      const fechaFormateada = fecha.toLocaleDateString('es-ES', opciones);

      const response = await axios.post(
        'http://localhost:3001/api/generarPdfOrdenCompra', { id, idProv }, { responseType: 'blob' }
      );
  
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'OC Solicitud No.'+noSolc+' en Fecha '+fechaFormateada+'.pdf');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
  
      mostrarExito('Exitoso!!', 'PDF generado y descargado exitosamente.');
    } catch (error) {
      mostrarError('Error!!', 'Comuniquese con el administrador.');
    }
  }

  const finalizar = async (row) => {
    const id = row.id;
    const noSolc = row.noSolc;
    const idProv = row.idProv;
    const nombreEssol = row.nombreEssol;
    const idAux = row.idAux;
    const nombreAuxiliar = row.nombreAuxiliar;

    const ejecutarOrdenCompra = async () => {
      try {

        const fecha = new Date();
        const opciones = { day: '2-digit', month: 'short', year: 'numeric' };
        const fechaFormateada = fecha.toLocaleDateString('es-ES', opciones);

        const response = await axios.post('http://localhost:3001/api/finalizarOrdenCompra', { id, idProv, nombreEssol, idAux, nombreAuxiliar }, { responseType: 'blob' });
  
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'Factura en fecha '+fechaFormateada+'.pdf');
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);

        mostrarExito('Exitoso!!', 'Orden de Compra Finalizada.');
        navigate("/proceso");

      } catch (err) {
        console.error('Fallo en el servicio.');
      }

    };
    preguntaConFuncion('Alerta!!', '¿Desea dar por finalizado la Solicitud No.'+noSolc+'?', ejecutarOrdenCompra);

  }

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Ordenes de Compra</h1>
          </div><br></br>
          {createTableComplete('', columns, ordenCompra)}
        </div>
      </div>

    </div>
  );
  
}

export default Finalizarsol;