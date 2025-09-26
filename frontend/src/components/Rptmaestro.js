import React from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import { iconAwesome, mostrarError, mostrarExito } from './tools/FunctionAlert';

function Rpttopprov() {

  const generarReporte = async () => {
    const fechaInicial = document.getElementById('fechaInicial').value;
    const fechaFinal = document.getElementById('fechaFinal').value;
    const fechaInicialDate = new Date(fechaInicial);
    const fechaFinalDate = new Date(fechaFinal);

    if( fechaInicial === "" ){
      mostrarError('Error!!', 'Debe ingresar una fecha inicial.');
    }else if( fechaFinal === ""){
      mostrarError('Error!!', 'Debe ingresar una fecha final.');
    }else if ( fechaInicialDate > fechaFinalDate ) {
      mostrarError('Error!!', 'La fecha inicial no puede ser mayor que la fecha final.');
    }else{
      const fecha = new Date();
      const opciones = { day: '2-digit', month: 'short', year: 'numeric' };
      const fechaFormateada = fecha.toLocaleDateString('es-ES', opciones);

      const response = await axios.post(
        'http://localhost:3001/api/generarReporteMaestro', { fechaInicial, fechaFinal }, { responseType: 'blob' }
      );
  
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      link.setAttribute('download', 'Rpt Maestro Detalle '+fechaFormateada+'.xlsx');

      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

      mostrarExito('Exitoso', 'Reporte Maestro, generado exitosamente.');
    }

  }

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Reporte Maestro Detalle Solicitud</h1>
          </div>
        </div><br></br>

        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-4 col-lg-offset-2">
              <div className="unitComplete">
                <p><strong>Fecha Inicio</strong></p>
                <input type="date" className="form-control" id="fechaInicial"></input>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="unitComplete">
                <p><strong>Fecha Fin</strong></p>
                <input type="date" className="form-control" id="fechaFinal"></input>
              </div>
            </div>
          </div>
        </div><br></br>

        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-2 col-lg-offset-5">
              <div className="unitComplete">
                <button onClick={generarReporte} className="bottonSave">
                 Descargar Reporte {iconAwesome('faDownload')}
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
  
}

export default Rpttopprov;