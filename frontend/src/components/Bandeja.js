import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { encrypt, iconAwesome, createTableComplete, bottomType, preguntaConFuncion } from './tools/FunctionAlert';
import Menu from './tools/Menu';

const user = JSON.parse(localStorage.getItem('user'));

function Bandeja() {
  const [bandeja, setBandeja] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const usernameEncrypt = encrypt(user);
        const responseDataUser = await axios.post('http://localhost:3001/api/dataUser', { usernameEncrypt });
        const idEmp = responseDataUser.data[0][0];
        const idPue = responseDataUser.data[0][1];
        const idAre = responseDataUser.data[0][8];

        if( idPue === 2 ){//JEFE INMEDIATO
          const response = await axios.post('http://localhost:3001/api/bandejaJefeInmediato', { idEmp, idPue });

          const mappedData = response.data.map(item => ({
            idSolc: item[0],
            personaUno: item[1],
            personaDos: item[2],
            estatus: item[3],
            noSolc: item[4],
            fechaSolc: item[5]
          }));
  
          setBandeja(mappedData);
        }else if( idAre === 2){//AUXILIAR DE COMPRAS Y GENERACION DE ORDEN DE COMPRA 3, 5
          const response = await axios.post('http://localhost:3001/api/bandejaAuxiliar', { idEmp, idPue });

          const mappedData = response.data.map(item => ({
            idSolc: item[0],
            personaUno: item[1],
            personaDos: item[2],
            estatus: item[3],
            noSolc: item[4],
            fechaSolc: item[5]
          }));
  
          setBandeja(mappedData);
        }else if( idAre === 4){//GERENTE FINANCIERO 4
          const response = await axios.post('http://localhost:3001/api/bandejaGerente', { idEmp, idPue });

          const mappedData = response.data.map(item => ({
            idSolc: item[0],
            personaUno: item[1],
            personaDos: item[2],
            estatus: item[3],
            noSolc: item[4],
            fechaSolc: item[5]
          }));
  
          setBandeja(mappedData);
        }
      } catch (err) {
        console.error('Sin Acceso');
      }
    };
    fetchSlides();
  }, []);

  const columns = [
    {
      name: 'Solicitud',
      selector: row => row.noSolc,
      sortable: true
    },
    {
      name: 'Solicitante',
      selector: row => row.personaUno,
      sortable: true
    },
    {
      name: 'Persona a Cargo',
      selector: row => row.personaDos,
      sortable: true
    },
    {
      name: 'Estatus',
      selector: row => row.estatus,
      sortable: true
    },
    {
      name: 'Fecha Solicito',
      selector: row => row.fechaSolc,
      sortable: true
    },
    {
      name: '',
      cell: row => (
        bottomType(actionBandeja, row, 'white', 'faFileAlt', 'column')
      )
    }
  ];

  function actionBandeja(row) {
    const id = row.idSolc;
    const estatus = row.estatus;
    const noSolc = row.noSolc;

    const ejecutarDecision = async () => {
      if( estatus === "PENDIENTE" ){//JEFE INMEDIATO
        navigate(`/aprobarsol/${id}`);
      }else if( estatus === "AUTORIZACION INMEDIATA" ){//AUXILIAR DE COMPRAS
        navigate(`/cotizacion/${id}`);
      }else if( estatus === "COTIZACION" ){//GERENTE FINANCIERO
        navigate(`/aprobarger/${id}`);
      }else if( estatus === "AUTORIZACION FINANCIERA" ){//AUXILIAR DE COMPRAS
        navigate(`/ordencompra/${id}`);
      }
    };
    preguntaConFuncion('Alerta!!', '¿Desea visualizar la Solicitud No. '+noSolc+'?', ejecutarDecision);

  };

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