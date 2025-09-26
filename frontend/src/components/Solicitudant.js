import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import Modal from "./tools/Modal";
import { encrypt, bottomType, createTableComplete, mostrarExito, mostrarError } from './tools/FunctionAlert';

const user = JSON.parse(localStorage.getItem('user'));

function Opcion() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [comentarios, setComentarios] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);

  const fetchOpcion = async () => {
    try {
      const usernameEncrypt = encrypt(user);
      const responseDataUser = await axios.post('http://localhost:3001/api/dataUser', { usernameEncrypt });
      const idEmp = responseDataUser.data[0][0];

      const response = await axios.post('http://localhost:3001/api/obtenerSolicitudesJefeIn', { idEmp });

      const mappedData = response.data.map(item => ({
        id: item[0],
        noSolc: item[1],
        solicitante: item[2],
        fechaSolc: item[3],
        idProv: item[4]
      }));

      setSolicitudes(mappedData);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchOpcion();
  }, []);

  const columns = [
    {
      name: 'No Solicitud',
      selector: row => row.noSolc,
      sortable: true
    },
    {
      name: 'Solicitante',
      selector: row => row.solicitante,
      sortable: true
    },
    {
      name: 'Fecha Solicitud',
      selector: row => row.fechaSolc,
      sortable: true
    },
    {
      name: 'Ver Comentarios',
      cell: row => (
        bottomType(verComentarios, row, 'white', 'faFileAlt', 'column')
      )
    },
    {
      name: 'Descargar Cotizaciones',
      cell: row => (
        bottomType(descargarCotizacion, row, 'white', 'faDownload', 'column')
      )
    },
    {
      name: 'Descargar Orden Compra',
      cell: row => (
        bottomType(descargarOrdenCompra, row, 'white', 'faDownload', 'column')
      )
    },
    {
      name: 'Descargar Factura',
      cell: row => (
        bottomType(descargarFactura, row, 'white', 'faDownload', 'column')
      )
    }
  ];

  const descargarFactura = async (row) => {
    const id = row.id;
    const idProv = row.idProv;

    try {

      const fecha = new Date();
      const opciones = { day: '2-digit', month: 'short', year: 'numeric' };
      const fechaFormateada = fecha.toLocaleDateString('es-ES', opciones);

      const response = await axios.post('http://localhost:3001/api/descargarFactura', { id, idProv }, { responseType: 'blob' });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Factura en fecha '+fechaFormateada+'.pdf');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

      mostrarExito('Exitoso!!', 'PDF generado y descargado exitosamente.');

    } catch (err) {
      console.error('Fallo en el servicio.');
    }

  }

  const descargarOrdenCompra = async (row) => {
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

  const descargarCotizacion = async (row) => {
    const id = row.id;

    try {
      const fecha = new Date();
      const opciones = { day: '2-digit', month: 'short', year: 'numeric' };
      const fechaFormateada = fecha.toLocaleDateString('es-ES', opciones);

      const response = await axios.post(
        'http://localhost:3001/api/generarPdfCotizacion', { id }, { responseType: 'blob' }
      );
  
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'cotizaciones '+fechaFormateada+'.pdf');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
  
      mostrarExito('Exitoso!!', 'PDF generado y descargado exitosamente.');
    } catch (error) {
      mostrarError('Error!!', 'Comuniquese con el administrador.');
    }
    
  }

  const verComentarios = async (row) =>{
    const idSolc = row.id;

    const response = await axios.post('http://localhost:3001/api/comentariosPorSolicitud', { idSolc });

      const mappedData = response.data.map(item => ({
        personAcciono: item[0],
        estatusUltimo: item[1],
        estatusActual: item[2],
        motivo: item[3]
      }));

      setComentarios(mappedData);
      setModalOpen(true);
  }

  const columnComentarios = [
    {
      name: 'Responsable',
      selector: row => row.personAcciono,
      sortable: true
    },
    {
      name: 'Estatus Anterios',
      selector: row => row.estatusUltimo,
      sortable: true
    },
    {
      name: 'Estatus Actual',
      selector: row => row.estatusActual,
      sortable: true
    },
    {
      name: 'Comentario',
      selector: row => row.motivo,
      sortable: true
    }
  ];

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Solicitudes Finalizadas</h1>
          </div>
          {createTableComplete('', columns, solicitudes)}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <div>
          <h2>Comentarios Adicionales</h2>
          {createTableComplete('', columnComentarios, comentarios)}
        </div>
      </Modal>

    </div>
  );
  
}

export default Opcion;