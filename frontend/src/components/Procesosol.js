import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import Modal from "./tools/Modal";
import { encrypt, bottomType, createTableComplete } from './tools/FunctionAlert';

const user = JSON.parse(localStorage.getItem('user'));

function Procesosol() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [comentarios, setComentarios] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);

  const fetchOpcion = async () => {
    try {
      const usernameEncrypt = encrypt(user);
      const responseDataUser = await axios.post('http://localhost:3001/api/dataUser', { usernameEncrypt });
      const idEmp = responseDataUser.data[0][0];

      const response = await axios.post('http://localhost:3001/api/obtenerMisSolicitudes', { idEmp });

      const mappedData = response.data.map(item => ({
        id: item[0],
        noSolc: item[1],
        solicitante: item[2],
        jefeInmediato: item[3],
        estatus: item[4],
        fechaSolc: item[5]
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
      name: 'Jefe Inmediato',
      selector: row => row.jefeInmediato,
      sortable: true
    },
    {
      name: 'Estatus',
      selector: row => row.estatus,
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
    }
  ];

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
            <h1>Mis Solicitudes</h1>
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

export default Procesosol;