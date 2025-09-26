import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import { iconAwesome, mostrarError, mostrarExito } from './tools/FunctionAlert';

function Rptsolcomp() {
  const [selectedRow, setSelectedRow] = useState([]);
  const [isPdfSelected, setIsPdfSelected] = useState(false);
  const [isExcelSelected, setIsExcelSelected] = useState(false);

  const fetchRptEmpleado = async () => {
    try {
      const selectSolicitante = await axios.post('http://localhost:3001/api/selectSolicitante');

      setSelectedRow(selectSolicitante.data);
      
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchRptEmpleado();
  }, []);

  const generarReporte = async () => {
    const fechaInicial = document.getElementById('fechaInicial').value;
    const fechaFinal = document.getElementById('fechaFinal').value;
    const fechaInicialDate = new Date(fechaInicial);
    const fechaFinalDate = new Date(fechaFinal);
    const solicitante = document.getElementById('solicitante').value;
    let formatoSeleccionado;
    if (isPdfSelected) {
      formatoSeleccionado = 'PDF';
    } else if (isExcelSelected) {
      formatoSeleccionado = 'Excel';
    }

    if( fechaInicial === "" ){
      mostrarError('Error!!', 'Debe ingresar una fecha inicial.');
    }else if( fechaFinal === ""){
      mostrarError('Error!!', 'Debe ingresar una fecha final.');
    }else if ( fechaInicialDate > fechaFinalDate ) {
      mostrarError('Error!!', 'La fecha inicial no puede ser mayor que la fecha final.');
    }else if( solicitante === "null" ){
      mostrarError('Error!!', 'Debe seleccionar un tipo de Solicitante.');
    }else if( !isPdfSelected && !isExcelSelected ){
      mostrarError('Error!!', 'Debe seleccionar al menos un formato de reporte (PDF o Excel).');
    }else{
      const fecha = new Date();
      const opciones = { day: '2-digit', month: 'short', year: 'numeric' };
      const fechaFormateada = fecha.toLocaleDateString('es-ES', opciones);

      const response = await axios.post(
        'http://localhost:3001/api/generarReporteSolicitudComp', { fechaInicial, fechaFinal, solicitante, formatoSeleccionado }, { responseType: 'blob' }
      );
  
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      if( formatoSeleccionado === "PDF" ){
        link.setAttribute('download', 'Rpt Solicitud Compra '+fechaFormateada+'.pdf');
      }else{
        link.setAttribute('download', 'Rpt Solicitud Compra '+fechaFormateada+'.xlsx');
      }
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

      mostrarExito('Exitoso', 'Reporte de Solicitud de compras, generado exitosamente.');
    }

  }

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Reporte de Solicitud de Compras</h1>
          </div>
        </div><br></br>

        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-3 col-lg-offset-1">
              <div className="unitComplete">
                <p><strong>Fecha Inicio</strong></p>
                <input type="date" className="form-control" id="fechaInicial"></input>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="unitComplete">
                <p><strong>Fecha Fin</strong></p>
                <input type="date" className="form-control" id="fechaFinal"></input>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="unitComplete">
                <p><strong>Solicitante</strong></p>
                <select className="form-control" id="solicitante">
                  <option value="null">Seleccione un Solicitante...</option>
                  <option value="0">TODOS</option>
                  {selectedRow.map(option => (
                    <option key={option[0]} value={option[0]}>
                      {option[1]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div><br></br>

        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-1 col-lg-offset-5">
              <div className="unitComplete">
                <label className="checkbox3d">
                  <input type="checkbox" checked={isPdfSelected} onChange={() => setIsPdfSelected(!isPdfSelected)} disabled={isExcelSelected}/>
                  <span className="checkmark"></span>
                  {iconAwesome('faFilePdf')} PDF
                </label>
              </div>
            </div>
            <div className="col-lg-1">
              <div className="unitComplete">
                <label className="checkbox3d">
                  <input type="checkbox" checked={isExcelSelected} onChange={() => setIsExcelSelected(!isExcelSelected)} disabled={isPdfSelected}/>
                  <span className="checkmark"></span>
                  {iconAwesome('faFileExcel')} Excel
                </label>
              </div>
            </div>
          </div>
        </div>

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

export default Rptsolcomp;