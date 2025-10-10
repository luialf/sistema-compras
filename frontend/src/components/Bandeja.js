// frontend/src/components/Bandeja.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  encrypt,
  iconAwesome,
  createTableComplete,
  bottomType,
  preguntaConFuncion,
} from './tools/FunctionAlert';
import Menu from './tools/Menu';

const user = JSON.parse(localStorage.getItem('user'));

function Bandeja() {
  const [bandeja, setBandeja] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBandeja = async () => {
      try {
        // 1) obtenemos idEmp desde el backend (como ya lo hacías)
        const usernameEncrypt = encrypt(user);
        const respUser = await axios.post(
          'http://localhost:3001/api/dataUser',
          { usernameEncrypt }
        );

        const idEmp = Number(respUser.data?.[0]?.[0]) || 0; // Alfredo = 1
        console.log('[Bandeja] idEmp =>', idEmp);

        // 2) llamada ÚNICA a la bandeja combinada del backend
        const resp = await axios.post('http://localhost:3001/api/bandeja', { idEmp });

        // 3) normalizamos filas -> [idSolc, solicitante, personaCargo, estatus, noSolc, fechaSolc]
        if (resp && Array.isArray(resp.data)) {
          const mapped = resp.data.map((row) => ({
            idSolc:     row?.[0],
            personaUno: row?.[1], // solicitante
            personaDos: row?.[2], // persona a cargo (jefe/gerente)
            estatus:    row?.[3],
            noSolc:     row?.[4],
            fechaSolc:  row?.[5],
          }));
          setBandeja(mapped);
        } else {
          setBandeja([]);
        }
      } catch (err) {
        console.error('[Bandeja] error:', err?.message || err);
        setBandeja([]);
      }
    };

    fetchBandeja();
  }, []);

  const columns = [
    { name: 'Solicitud',       selector: (row) => row.noSolc,     sortable: true },
    { name: 'Solicitante',     selector: (row) => row.personaUno, sortable: true },
    { name: 'Persona a Cargo', selector: (row) => row.personaDos, sortable: true },
    { name: 'Estatus',         selector: (row) => row.estatus,    sortable: true },
    { name: 'Fecha Solicito',  selector: (row) => row.fechaSolc,  sortable: true },
    {
      name: '',
      cell: (row) => bottomType(actionBandeja, row, 'white', 'faFileAlt', 'column'),
    },
  ];

  function actionBandeja(row) {
    const id = row.idSolc;
    const estatus = (row.estatus || '').toUpperCase();
    const noSolc = row.noSolc;

    const ejecutarDecision = async () => {
      if (estatus === 'PENDIENTE') {
        navigate(`/aprobarsol/${id}`);
      } else if (estatus === 'AUTORIZACION INMEDIATA') {
        navigate(`/cotizacion/${id}`);
      } else if (
        estatus === 'COTIZACION' ||
        estatus === 'EN_COTIZACION' ||
        estatus === 'EN COTIZACION' ||
        estatus === 'CREADA'
      ) {
        navigate(`/aprobarger/${id}`);
      } else if (estatus === 'AUTORIZACION FINANCIERA') {
        navigate(`/ordencompra/${id}`);
      } else {
        navigate(`/aprobarger/${id}`); // fallback
      }
    };

    preguntaConFuncion('Alerta!!', `¿Desea visualizar la Solicitud No. ${noSolc}?`, ejecutarDecision);
  }

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Bandeja de Mensajes {iconAwesome('faInbox')}</h1>
          </div>
          {createTableComplete('Bandeja', columns, bandeja)}
        </div>
      </div>
    </div>
  );
}

export default Bandeja;
