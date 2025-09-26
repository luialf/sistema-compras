import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import Menu from './tools/Menu';
import { iconAwesome, mostrarExito, mostrarError, preguntaConFuncion } from './tools/FunctionAlert';

function Ordencompra() {
  const { id } = useParams();
  const [solicitante, setSolicitante] = useState([]);
  const [jefeInmediato, setJefeInmediato] = useState([]);
  const [estatus, setEstatus] = useState([]);
  const [noSolc, setNoSolc] = useState([]);
  const [fechaSolc, setFechaSolc] = useState([]);
  const [auxiliarCompra, setAuxiliarCompra] = useState([]);
  const [gerente, setGerente] = useState([]);
  const [idProv, setIdProv] = useState([]);
  const [nomProv, setNomProv] = useState([]);
  const navigate = useNavigate();

  const fetchDatosSolicitud = async () => {
    try {
      const response = await axios.post('http://localhost:3001/api/datosSolicitud', { id });

      setSolicitante(response.data[0][0]);
      setJefeInmediato(response.data[0][1]);
      setEstatus(response.data[0][2]);
      setNoSolc(response.data[0][3]);
      setFechaSolc(response.data[0][4]);
      setAuxiliarCompra(response.data[0][6]);
      setGerente(response.data[0][7]);
      setIdProv(response.data[0][8]);
      setNomProv(response.data[0][9]);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchDatosSolicitud();
  }, []);

  const descargarCotizacion = async () => {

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

  const enviarOrdenCompra = async () => {
    const ejecutarOrdenCompra = async () => {
      try {
        const response = await axios.post('http://localhost:3001/api/cambiarEstatusOC', { id });
  
        if (response.data === 1) {
          mostrarExito('Exitoso!!', 'Se Envio la Orden de compra, dirijase a la pantalla Ordenes de Compra en la pestaña Procesos para dar por finalizado el pedido.');
          navigate("/bandeja");
        } else {
          mostrarError('Error!!', 'Comuniquese con el administrador.');
        }
      } catch (err) {
        console.error('Fallo en el servicio.');
      }
    };
    preguntaConFuncion('Alerta!!', '¿Desea enviar la orden de compra de la solicitud no.'+noSolc+'?', ejecutarOrdenCompra);
  }

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Solicitud no. {noSolc} - en estatus {estatus}</h1>
          </div>
        </div><br></br>
        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-3 col-lg-offset-1">
              <div className="unitComplete">
                <p><strong>Solicitante</strong></p>
                <input type="text" className="form-control" value={solicitante} disabled></input>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="unitComplete">
                <p><strong>Jefe Inmediato</strong></p>
                <input type="text" className="form-control" value={jefeInmediato} disabled></input>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="unitComplete">
                <p><strong>Auxiliar Asignado</strong></p>
                <input type="text" className="form-control" value={auxiliarCompra} disabled></input>
              </div>
            </div>
          </div>
        </div>
        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-3 col-lg-offset-1">
              <div className="unitComplete">
                <p><strong>Gerente Financiero</strong></p>
                <input type="text" className="form-control" value={gerente} disabled></input>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="unitComplete">
                <p><strong>Proveedor Seleccionado</strong></p>
                <input type="text" className="form-control" value={nomProv} disabled></input>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="unitComplete">
                <p><strong>Fecha de Solicitud</strong></p>
                <input type="text" className="form-control" value={fechaSolc} disabled></input>
              </div>
            </div>
          </div>
        </div>

        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-10 col-lg-offset-1">
              <h2>Informacion de Orden de Compra</h2>
            </div>
          </div>
        </div>
        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-2 col-lg-offset-4">
              <div className="unitComplete">
                <p><strong>Documento a Enviar</strong></p>
                <button onClick={() => descargarCotizacion()} className="bottonSave">
                  Descargar Pdf {iconAwesome('faFilePdf')}
                </button>
              </div>
            </div>
            <div className="col-lg-2">
              <div className="unitComplete">
                <p><strong>Generar Orden Compra</strong></p>
                <button onClick={() => enviarOrdenCompra()} className="bottonSave">
                  Generar {iconAwesome('faShoppingCart')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
  
}

export default Ordencompra;