import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Modal from "./tools/Modal";
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import Menu from './tools/Menu';
import { iconAwesome, mostrarExito, encrypt, mostrarError, bottomType, createTableComplete } from './tools/FunctionAlert';

function Aprobarsol() {
  const [detalleSolcitud, setDetalleSolcitud] = useState([]);
  const { id } = useParams();
  const [solicitante, setSolicitante] = useState([]);
  const [jefeInmediato, setJefeInmediato] = useState([]);
  const [estatus, setEstatus] = useState([]);
  const [noSolc, setNoSolc] = useState([]);
  const [fechaSolc, setFechaSolc] = useState([]);
  const [auxiliarCompra, setAuxiliarCompra] = useState([]);
  const [selectedProveedor, setSelectedProveedor] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);
  const [selectedGerente, setSelectedGerente] = useState([]);
  const navigate = useNavigate();

  const fetchDatosSolicitud = async () => {
    try {
      const response = await axios.post('http://localhost:3001/api/datosSolicitud', { id });
      const responseDetalle = await axios.post('http://localhost:3001/api/datosDetalleSolicitud', { id });
      const selectProveedor = await axios.post('http://localhost:3001/api/proveedor');
      const selectGerente = await axios.post('http://localhost:3001/api/selectGerente');

      const mappedData = responseDetalle.data.map(item => ({
        id: item[0],
        nombre: item[1],
        cantidad: item[2]
      }));

      setSolicitante(response.data[0][0]);
      setJefeInmediato(response.data[0][1]);
      setEstatus(response.data[0][2]);
      setNoSolc(response.data[0][3]);
      setFechaSolc(response.data[0][4]);
      setAuxiliarCompra(response.data[0][6]);
      setSelectedGerente(selectGerente.data);
      setSelectedProveedor(selectProveedor.data);
      setDetalleSolcitud(mappedData);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchDatosSolicitud();
  }, []);

  const columns = [
    {
      name: 'Producto',
      selector: row => row.nombre,
      sortable: true
    },
    {
      name: 'Cantidad',
      selector: row => row.cantidad,
      sortable: true
    }
  ];

  const solicitarCotizacion = async () => {
    const proveedorUno = document.getElementById('proveedorUno').value;
    const proveedorDos = document.getElementById('proveedorDos').value;
    const proveedorTres = document.getElementById('proveedorTres').value;

    if( proveedorUno === "null" ){
      mostrarError('Error!!', 'Debe seleccionar el proveedor uno.');
    }else if( proveedorDos === "null" ){
      mostrarError('Error!!', 'Debe seleccionar el proveedor dos.');
    }else if( proveedorTres === "null" ){
      mostrarError('Error!!', 'Debe seleccionar el proveedor tres.');
    }else if (proveedorUno === proveedorDos || proveedorUno === proveedorTres || proveedorDos === proveedorTres) {
      mostrarError('Error!!', 'Los proveedores seleccionados deben ser distintos.');
    }else{
      const proveedores = [{id: proveedorUno},{id: proveedorDos},{id: proveedorTres}];
      const response = await axios.post('http://localhost:3001/api/realizarCotizacion', { id, proveedores, detalleSolcitud });

      if (response.data === 1) {
        mostrarExito('Exitoso!!', 'Cotizaciones hechas correctamente, puede descargarlas para visualizarlas.');
      }else if(response.data === 2){
        mostrarError('Error!!', 'La Solicitud ya posee cotizaciones hechas, puede descargarlas para visualizarlas.');
      } else {
        mostrarError('Error!!', 'Comuniquese con el administrador.');
      }
    }

  }

  const descargarCotizacion = async () => {
    const response = await axios.post('http://localhost:3001/api/validarExisteCotizacion', { id });

    if(response.data === 1){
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
    } else {
      mostrarError('Error!!', 'Aun no se ha realizado la cotizacion, no hay archivos para descargar.');
    }
    
  }

  const enviarCotizacion = async () => {

    const gerenteFinanciero = document.getElementById('gerenteFinanciero').value;
    const comentario = document.getElementById('comentario').value;

    if( gerenteFinanciero === "null" ){
      mostrarError('Error!!', 'Debe seleccionar un gerente financiero para asignarle el caso.');
    }else if( comentario === "" ){
      mostrarError('Error!!', 'Debe Ingresar un comentario.');
    }else{
      const response = await axios.post('http://localhost:3001/api/validarExisteCotizacion', { id });

      if(response.data === 1){
        const comentarioEncrypt = encrypt(comentario);
        const response = await axios.post('http://localhost:3001/api/enviarCotizacion', { id, comentarioEncrypt, gerenteFinanciero, estatus, auxiliarCompra });

        if (response.data === 1) {
          closeModal();
          mostrarExito('Exitoso!!', 'Cotizacion enviada con exito.');
          navigate("/bandeja");
        }else {
          mostrarError('Error!!', 'Comuniquese con el administrador.');
        }
      } else {
        mostrarError('Error!!', 'Aun no se ha realizado la cotizacion, aun no puede enviarla a revision.');
      }
    }
    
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
            <div className="col-lg-3">
              <div className="unitComplete">
                <p><strong>Jefe Inmediato</strong></p>
                <input type="text" className="form-control" value={jefeInmediato} disabled></input>
              </div>
            </div>
            <div className="col-lg-2">
              <div className="unitComplete">
                <p><strong>Auxiliar Asignado</strong></p>
                <input type="text" className="form-control" value={auxiliarCompra} disabled></input>
              </div>
            </div>
            <div className="col-lg-2">
              <div className="unitComplete">
                <p><strong>Fecha Solicito</strong></p>
                <input type="text" className="form-control" value={fechaSolc} disabled></input>
              </div>
            </div>
          </div>
        </div>
        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-10 col-lg-offset-1">
              {createTableComplete('Productos Solicitados', columns, detalleSolcitud)}
            </div>
          </div>
        </div><br></br>
        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-10 col-lg-offset-1">
              <h2>Proveedores para Cotización</h2>
            </div>
          </div>
        </div>
        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-3 col-lg-offset-1">
              <div className="unitComplete">
                <p><strong>Proveedor 1</strong></p>
                <select className="form-control" id="proveedorUno">
                  <option value="null">Seleccione un proveedor...</option>
                  {selectedProveedor.map(option => (
                  <option key={option[0]} value={option[0]}>
                    {option[1]}
                  </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="unitComplete">
                <p><strong>Proveedor 2</strong></p>
                <select className="form-control" id="proveedorDos">
                  <option value="null">Seleccione un proveedor...</option>
                  {selectedProveedor.map(option => (
                  <option key={option[0]} value={option[0]}>
                  {option[1]}
                  </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="unitComplete">
                <p><strong>Proveedor 3</strong></p>
                <select className="form-control" id="proveedorTres">
                  <option value="null">Seleccione un proveedor...</option>
                  {selectedProveedor.map(option => (
                  <option key={option[0]} value={option[0]}>
                  {option[1]}
                  </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="col-lg-1">
              <div className="unitComplete">
                <p><strong>Cotizar</strong></p>
                <button onClick={() => solicitarCotizacion()} className="bottonSave">
                  {iconAwesome('faFileSignature')}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-2 col-lg-offset-4">
              <div className="unitComplete">
                <button onClick={() => descargarCotizacion()} className="bottonSave">
                  Bajar Cotizaciones {iconAwesome('faFilePdf')}
                </button>
              </div>
            </div>
            <div className="col-lg-2">
              <div className="unitComplete">
                <button onClick={() => setModalOpen(true)} className="bottonSave">
                  Mandar Cotizaciones {iconAwesome('faPaperPlane')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <div>
          <h2>Enviar Cotizacion a Revisiòn</h2>
          <div className='row'>
            <p><strong>Gerente Financiero</strong></p>
            <select className="form-control" id="gerenteFinanciero">
              <option value="null">Seleccione un gerente...</option>
              {selectedGerente.map(option => (
              <option key={option[0]} value={option[0]}>
                {option[1]}
              </option>
              ))}
            </select>
          </div>
          <div className='row'>
            <p><strong>Comentario</strong></p>
            <textarea className="form-control" id="comentario" placeholder='Debe ingresar un comentario para mandar la cotizacion a revision'></textarea>
          </div><br></br>
          {bottomType(enviarCotizacion, '', '', 'faSave', 'modal')}
        </div>
      </Modal>

    </div>
  );
  
}

export default Aprobarsol;