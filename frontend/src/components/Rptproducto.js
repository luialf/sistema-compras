import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import { iconAwesome, mostrarError, mostrarExito } from './tools/FunctionAlert';

function Rptproducto() {
  const [selectedRow, setSelectedRow] = useState([]);
  const [selectedProductoRow, setSelectedProductoRow] = useState([]);
  const [selectedProveedorRow, setSelectedProveedorRow] = useState([]);
  const [isPdfSelected, setIsPdfSelected] = useState(false);
  const [isExcelSelected, setIsExcelSelected] = useState(false);

  const fetchRptEmpleado = async () => {
    try {
      const selectArea = await axios.post('http://localhost:3001/api/area');
      const selectProducto = await axios.post('http://localhost:3001/api/producto');
      const selectProveedor = await axios.post('http://localhost:3001/api/proveedor');

      setSelectedRow(selectArea.data);
      setSelectedProductoRow(selectProducto.data);
      setSelectedProveedorRow(selectProveedor.data);
      
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchRptEmpleado();
  }, []);

  const generarReporte = async () => {
    const proveedor = document.getElementById('proveedor').value;
    const producto = document.getElementById('producto').value;
    const area = document.getElementById('area').value;
    let formatoSeleccionado;
    if (isPdfSelected) {
      formatoSeleccionado = 'PDF';
    } else if (isExcelSelected) {
      formatoSeleccionado = 'Excel';
    }

    if( proveedor === "null" ){
      mostrarError('Error!!', 'Debe seleccionar un Proveedor.');
    }else if( producto === "null" ){
      mostrarError('Error!!', 'Debe seleccionar un Producto.');
    }else if( area === "null" ){
      mostrarError('Error!!', 'Debe seleccionar un Area.');
    }else if( !isPdfSelected && !isExcelSelected ){
      mostrarError('Error!!', 'Debe seleccionar al menos un formato de reporte (PDF o Excel).');
    }else{
      const fecha = new Date();
      const opciones = { day: '2-digit', month: 'short', year: 'numeric' };
      const fechaFormateada = fecha.toLocaleDateString('es-ES', opciones);

      const response = await axios.post(

        'http://localhost:3001/api/generarReporteProducto', { proveedor, producto, area, formatoSeleccionado }, { responseType: 'blob' }
      );
  
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      if( formatoSeleccionado === "PDF" ){
        link.setAttribute('download', 'Rpt Producto '+fechaFormateada+'.pdf');
      }else{
        link.setAttribute('download', 'Rpt Producto '+fechaFormateada+'.xlsx');
      }
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

      mostrarExito('Exitoso', 'Reporte de productos generado exitosamente.');
    }

  }

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Reporte de Productos por filtros</h1>
          </div>
        </div><br></br>

        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-4 col-lg-offset-1">
              <div className="unitComplete">
                <p><strong>Proveedor</strong></p>
                <select className="form-control" id="proveedor">
                  <option value="null">Seleccione un proveedor...</option>
                  <option value="0">TODOS</option>
                  {selectedProveedorRow.map(option => (
                    <option key={option[0]} value={option[0]}>
                      {option[1]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="unitComplete">
                <p><strong>Producto</strong></p>
                <select className="form-control" id="producto">
                  <option value="null">Seleccione un producto...</option>
                  <option value="0">TODOS</option>
                  {selectedProductoRow.map(option => (
                    <option key={option[0]} value={option[0]}>
                      {option[5]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="unitComplete">
                <p><strong>Area</strong></p>
                <select className="form-control" id="area">
                  <option value="null">Seleccione un area...</option>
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

export default Rptproducto;