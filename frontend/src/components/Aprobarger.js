// frontend/src/components/Aprobarger.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Modal from "./tools/Modal";
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import Menu from './tools/Menu';
import { iconAwesome, mostrarExito, mostrarError, createTableComplete } from './tools/FunctionAlert';

function Aprobarger() {
  const [detalleSolcitud, setDetalleSolcitud] = useState([]);
  const [cotizacionDetalle, setCotizacionDetalle] = useState([]);
  const { id } = useParams();
  const [solicitante, setSolicitante] = useState([]);
  const [jefeInmediato, setJefeInmediato] = useState([]);
  const [estatus, setEstatus] = useState([]);
  const [noSolc, setNoSolc] = useState([]);
  const [fechaSolc, setFechaSolc] = useState([]);
  const [auxiliarCompra, setAuxiliarCompra] = useState([]);
  const [gerente, setGerente] = useState([]);

  // >>> Cambia el tipo: ahora guardaremos objetos {id, nombre}
  const [selectedProveedor, setSelectedProveedor] = useState([]);

  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);
  const [isModalOpenDe, setModalOpenDe] = useState(false);
  const closeModalDe = () => setModalOpenDe(false);
  const navigate = useNavigate();

  const fetchDatosSolicitud = async () => {
    try {
      // Datos generales de la solicitud
      const response = await axios.post('http://localhost:3001/api/datosSolicitud', { id });
      const responseDetalle = await axios.post('http://localhost:3001/api/datosDetalleSolicitud', { id });

      // *** NUEVO: obtener todos los proveedores activos ***
      const { data: proveedoresActivos } = await axios.get('http://localhost:3001/api/proveedores');
      // proveedoresActivos = [{id, nombre}, ...]
      console.log('[Aprobarger] proveedores activos:', proveedoresActivos);

      const mappedData = responseDetalle.data.map(item => ({
        id: item[0],
        nombre: item[1],
        cantidad: item[2],
      }));

      setSolicitante(response.data[0][0]);
      setJefeInmediato(response.data[0][1]);
      setEstatus(response.data[0][2]);
      setNoSolc(response.data[0][3]);
      setFechaSolc(response.data[0][4]);
      setAuxiliarCompra(response.data[0][6]);
      setGerente(response.data[0][7]);

      // Guardamos los proveedores activos
      setSelectedProveedor(Array.isArray(proveedoresActivos) ? proveedoresActivos : []);
      setDetalleSolcitud(mappedData);
    } catch (err) {
      console.error('Sin Acceso', err?.message || err);
    }
  };

  useEffect(() => {
    fetchDatosSolicitud();
  }, []);

  const columns = [
    { name: 'Producto', selector: row => row.nombre, sortable: true },
    { name: 'Cantidad', selector: row => row.cantidad, sortable: true },
  ];

  const descargarCotizacion = async () => {
    try {
      const fecha = new Date();
      const opciones = { day: '2-digit', month: 'short', year: 'numeric' };
      const fechaFormateada = fecha.toLocaleDateString('es-ES', opciones);

      const response = await axios.post(
        'http://localhost:3001/api/generarPdfCotizacion',
        { id },
        { responseType: 'blob' }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'cotizaciones ' + fechaFormateada + '.pdf');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

      mostrarExito('Exitoso!!', 'PDF generado y descargado exitosamente.');
    } catch (error) {
      mostrarError('Error!!', 'Comuniquese con el administrador.');
    }
  };

  const seleccionarProveedor = async () => {
    const proveedor = document.getElementById('proveedor');
    const idProv = proveedor.value; // ahora value ya es el ID (string/number)

    if (idProv === "null") {
      mostrarError('Error!!', 'Debe seleccionar un proveedor.');
      return;
    }

    try {
      const response = await axios.post('http://localhost:3001/api/enviarProveedor', {
        id,
        idProv,
        estatus,
        gerente,
      });

      if (response.data === 1) {
        mostrarExito('Exitoso!!', 'Se seleccionó un proveedor para la cotización.');
        navigate("/bandeja");
      } else {
        mostrarError('Error!!', 'Comuniquese con el administrador.');
      }
    } catch (e) {
      mostrarError('Error!!', 'Comuniquese con el administrador.');
    }
  };

  const columnsCotizacion = [
    { name: 'Producto', selector: row => row.nombre, sortable: true },
    { name: 'Precio', selector: row => row.precio, sortable: true },
    { name: 'Cantidad', selector: row => row.cantidad, sortable: true },
    { name: 'Total', selector: row => row.total, sortable: true },
  ];

  const verDetalleCotizacionProveedor = async () => {
    const proveedor = document.getElementById('proveedor').value;

    if (proveedor === "null") {
      mostrarError('Error!!', 'Debe seleccionar un proveedor si desea visualizar su cotización enviada.');
      return;
    }

    try {
      const respondeCotizacion = await axios.post('http://localhost:3001/api/datosCotizacionDetalle', {
        id,
        proveedor,
      });
      const mappedData = respondeCotizacion.data.map(item => ({
        nombre: item[0],
        precio: item[1],
        cantidad: item[2],
        total: item[3],
      }));

      setCotizacionDetalle(mappedData);
      setModalOpenDe(true);
    } catch (e) {
      mostrarError('Error!!', 'Comuniquese con el administrador.');
    }
  };

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Solicitud no. {noSolc} - en estatus {estatus}</h1>
          </div>
        </div><br />

        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-3 col-lg-offset-1">
              <div className="unitComplete">
                <p><strong>Solicitante</strong></p>
                <input type="text" className="form-control" value={solicitante} disabled />
              </div>
            </div>
            <div className="col-lg-4">
              <div className="unitComplete">
                <p><strong>Jefe Inmediato</strong></p>
                <input type="text" className="form-control" value={jefeInmediato} disabled />
              </div>
            </div>
            <div className="col-lg-3">
              <div className="unitComplete">
                <p><strong>Auxiliar Asignado</strong></p>
                <input type="text" className="form-control" value={auxiliarCompra} disabled />
              </div>
            </div>
          </div>
        </div>

        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-3 col-lg-offset-3">
              <div className="unitComplete">
                <p><strong>Gerente Financiero</strong></p>
                <input type="text" className="form-control" value={gerente} disabled />
              </div>
            </div>
            <div className="col-lg-3">
              <div className="unitComplete">
                <p><strong>Fecha de Solicitud</strong></p>
                <input type="text" className="form-control" value={fechaSolc} disabled />
              </div>
            </div>
          </div>
        </div>

        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-10 col-lg-offset-1">
              <h2>Opciones adicionales</h2>
            </div>
          </div>
        </div>

        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-2 col-lg-offset-4">
              <div className="unitComplete">
                <p><strong>Descargar</strong></p>
                <button onClick={descargarCotizacion} className="bottonSave">
                  Archivo Cotizaciones {iconAwesome('faFilePdf')}
                </button>
              </div>
            </div>
            <div className="col-lg-2">
              <div className="unitComplete">
                <p><strong>Ver Detalle</strong></p>
                <button onClick={() => setModalOpen(true)} className="bottonSave">
                  Productos Solicitados {iconAwesome('faWindowMaximize')}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-10 col-lg-offset-1">
              <h2>Elegir Proveedor para Solicitud</h2>
            </div>
          </div>
        </div>

        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-4 col-lg-offset-3">
              <div className="unitComplete">
                <p><strong>Proveedores</strong></p>
                <select className="form-control" id="proveedor">
                  <option value="null">Seleccione un proveedor...</option>
                  {selectedProveedor.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="col-lg-1">
              <div className="unitComplete">
                <p><strong>Cotizacion</strong></p>
                <button onClick={verDetalleCotizacionProveedor} className="bottonSave">
                  Ver {iconAwesome('faEye')}
                </button>
              </div>
            </div>
            <div className="col-lg-1">
              <div className="unitComplete">
                <p><strong>Autorizar</strong></p>
                <button onClick={seleccionarProveedor} className="bottonSave">
                  {iconAwesome('faPaperPlane')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <div>{createTableComplete('Productos Solicitados', columns, detalleSolcitud)}</div>
      </Modal>

      <Modal isOpen={isModalOpenDe} onClose={closeModalDe}>
        <div>{createTableComplete('Cotizacion Proveedor Seleccionado', columnsCotizacion, cotizacionDetalle)}</div>
      </Modal>
    </div>
  );
}

export default Aprobarger;
