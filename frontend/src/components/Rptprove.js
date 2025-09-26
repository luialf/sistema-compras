import React, { useState } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import { iconAwesome, mostrarError, mostrarExito } from './tools/FunctionAlert';

const Activo = [
  { id: 'SI',
    Nombre: 'ACTIVO' },
  { id: 'NO',
    Nombre: 'INACTIVO' },
];

function Rptprove() {
  const [isPdfSelected, setIsPdfSelected] = useState(false);
  const [isExcelSelected, setIsExcelSelected] = useState(false);

  const generarReporte = async () => {
    const estatus = document.getElementById('estatus').value;
    let formatoSeleccionado;
    if (isPdfSelected) {
      formatoSeleccionado = 'PDF';
    } else if (isExcelSelected) {
      formatoSeleccionado = 'Excel';
    }

    if( estatus === "null" ){
      mostrarError('Error!!', 'Debe seleccionar un tipo de estatus');
    }else if( !isPdfSelected && !isExcelSelected ){
      mostrarError('Error!!', 'Debe seleccionar al menos un formato de reporte (PDF o Excel).');
    }else{
      const fecha = new Date();
      const opciones = { day: '2-digit', month: 'short', year: 'numeric' };
      const fechaFormateada = fecha.toLocaleDateString('es-ES', opciones);

      const response = await axios.post(
        'http://localhost:3001/api/generarReporteProveedor', { estatus, formatoSeleccionado }, { responseType: 'blob' }
      );
  
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      if( formatoSeleccionado === "PDF" ){
        link.setAttribute('download', 'Rpt Proveedor '+fechaFormateada+'.pdf');
      }else{
        link.setAttribute('download', 'Rpt Proveedor '+fechaFormateada+'.xlsx');
      }
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

      mostrarExito('Exitoso', 'Reporte de proveedores generado exitosamente.');
    }

  }

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Reporte de Proveedores Activos</h1>
          </div>
        </div><br></br>

        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-4 col-lg-offset-4">
              <div className="unitComplete">
                <p><strong>Estatus</strong></p>
                <select className="form-control" id="estatus">
                  <option value="null">Seleccione un Estatus...</option>
                  <option value="0">TODOS</option>
                  {Activo.map(option => (
                    <option key={option['id']} value={option['id']}>
                      {option['Nombre']}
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

export default Rptprove;