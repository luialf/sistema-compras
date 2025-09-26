import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Modal from "./tools/Modal";
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import Menu from './tools/Menu';
import { iconAwesome, preguntaConFuncion, mostrarExito, encrypt, mostrarError, bottomType, createTableComplete } from './tools/FunctionAlert';

function Aprobarsol() {
  const [detalleSolcitud, setDetalleSolcitud] = useState([]);
  const { id } = useParams();
  const [solicitante, setSolicitante] = useState([]);
  const [jefeInmediato, setJefeInmediato] = useState([]);
  const [estatus, setEstatus] = useState([]);
  const [noSolc, setNoSolc] = useState([]);
  const [fechaSolc, setFechaSolc] = useState([]);
  const [descripcionSolc, setDescripcionSolc] = useState([]);
  const [selectedOption, setSelectedOption] = useState([]);
  const [selectedAuxiliar, setSelectedAuxiliar] = useState([]);
  const [isModalOpenAut, setModalOpenAut] = useState(false);
  const closeModalAut = () => setModalOpenAut(false);
  const [isModalOpenRec, setModalOpenRec] = useState(false);
  const closeModalRec = () => setModalOpenRec(false);
  const navigate = useNavigate();

  const fetchDatosSolicitud = async () => {
    try {
      const response = await axios.post('http://localhost:3001/api/datosSolicitud', { id });
      const responseDetalle = await axios.post('http://localhost:3001/api/datosDetalleSolicitud', { id });
      const selectProducto = await axios.post('http://localhost:3001/api/producto');
      const selectAuxiliar = await axios.post('http://localhost:3001/api/selectAuxiliar');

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
      setDescripcionSolc(response.data[0][5]);
      setSelectedAuxiliar(selectAuxiliar.data);
      setSelectedOption(selectProducto.data);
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
    },
    {
      name: 'Eliminar',
      cell: row => (
        bottomType(eliminarDato, row, 'red', 'faTrash', 'column')
      )
    }
  ];

  function eliminarDato(row){
    const id = row.id;

    const nuevaData = detalleSolcitud.filter(producto => producto.id !== id);

    setDetalleSolcitud(nuevaData);

  }

  const agregarTable = async () => {
    const productoSelect = document.getElementById('producto');
    const producto = productoSelect.value;
    const nombreProducto = productoSelect.options[productoSelect.selectedIndex].text;
    const cantidadProd = document.getElementById('cantidad').value;

    if( producto === "null" ){
      mostrarError('Error!!', 'Debe seleccionar un producto.');
    }else if( cantidadProd === "" ){
      mostrarError('Error!!', 'Debe Ingresar una cantidad de productos a escoger.');
    }else if( cantidadProd <= 0 ){
      mostrarError('Error!!', 'La cantidad ingresada debe ser mayor a 0.');
    }else{

      const existeProducto = detalleSolcitud.some(item => item.id === producto);

      if (existeProducto) {
        mostrarError('Error!!', 'El producto que intenta agregar ya existe en sus productos a solicitar.');
      } else {

        const nuevoProducto = {
          id: producto,
          nombre: nombreProducto,
          cantidad: parseInt(cantidadProd, 10)
        };

        setDetalleSolcitud([...detalleSolcitud, nuevoProducto]);
      }
      
    }

  }

  const autorizarDato = async () => {
    const comentario = document.getElementById('comentarioAut').value;
    const auxiliar = document.getElementById('auxiliar').value;

    if( comentario === "" ){
      mostrarError('Error!!', 'Debe escribir un motivo para su autorización.');
    }else if( detalleSolcitud.length === 0 ){
      mostrarError('Error!!', 'La tabla de productos se encuentra vacia.');
    }else if( auxiliar === "null" ){
      mostrarError('Error!!', 'Debe seleccionar un auxiliar a quien desee asignarle el caso.');
    }else{
      const comentarioEncrypt = encrypt(comentario);
      const response = await axios.post('http://localhost:3001/api/autorizarSolicitud', { id, comentarioEncrypt, jefeInmediato, estatus, detalleSolcitud, auxiliar });

      if (response.data === 1) {
        closeModalAut();
        mostrarExito('Exitoso!!', 'Solicitud autorizada con exito.');
        navigate("/bandeja");
      }else {
        mostrarError('Error!!', 'Comuniquese con el administrador.');
      }
    }

  }

  const rechazarDato = async () => {
    const comentario = document.getElementById('comentarioRec').value;

    if( comentario === "" ){
      mostrarError('Error!!', 'Debe escribir el motivo de su rechazo de la solicitud.');
    }else{
      const ejecutarRechazo = async () => {

          const comentarioEncrypt = encrypt(comentario);
          const response = await axios.post('http://localhost:3001/api/rechazarSolicitud', { id, comentarioEncrypt, jefeInmediato, estatus });

          if (response.data === 1) {
            closeModalRec();
            mostrarExito('Exitoso!!', 'Solicitud rechazada con exito.');
            navigate("/bandeja");
          }else {
            mostrarError('Error!!', 'Comuniquese con el administrador.');
          }
        
      };
      preguntaConFuncion('Alerta!!', '¿Desea rechazar la solicitud?', ejecutarRechazo);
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
                <p><strong>Fecha de Solicitud</strong></p>
                <input type="text" className="form-control" value={fechaSolc} disabled></input>
              </div>
            </div>
            <div className="col-lg-2">
              <div className="unitComplete">
                <p><strong>Auxiliar de Compras</strong></p>
                <select className="form-control" id="auxiliar">
                  <option value="null">Seleccione un auxiliar...</option>
                  {selectedAuxiliar.map(option => (
                    <option key={option[0]} value={option[0]}>
                      {option[1]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-5 col-lg-offset-1">
              <div className="unitComplete">
                <p><strong>Producto</strong></p>
                <select className="form-control" id="producto">
                  <option value="null">Seleccione una opción...</option>
                  {selectedOption.map(option => (
                    <option key={option[0]} value={option[0]}>
                      {option[5]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="unitComplete">
                <p><strong>Cantidad</strong></p>
                <input type="number" className="form-control" id="cantidad" placeholder='cantidad de productos'></input>
              </div>
            </div>
            <div className="col-lg-2">
              <div className="unitComplete">
                <p><strong>Agregar</strong></p>
                <button onClick={agregarTable} className="bottonSave">
                  {iconAwesome('faCartPlus')}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-10 col-lg-offset-1">
              {createTableComplete('Productos a solicitar', columns, detalleSolcitud)}
            </div>
          </div>
        </div>
        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-10 col-lg-offset-1">
              <div className="unitComplete">
                <p><strong>Descripción</strong></p>
                <textarea className="form-control" value={descripcionSolc} disabled></textarea>
              </div>
            </div>
          </div>
        </div><br></br>
        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-2 col-lg-offset-4">
              <div className="unitComplete">
                <button onClick={() => { setModalOpenAut(true); }} className="bottonSave">
                  Autorizar Solicitud {iconAwesome('faPaperPlane')}
                </button>
              </div>
            </div>
            <div className="col-lg-2">
              <div className="unitComplete">
                <button onClick={() => { setModalOpenRec(true); }} className="bottonDecline">
                  Rechazar Solicitud {iconAwesome('faBan')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpenAut} onClose={closeModalAut}>
          <div>
            <h2>Autorizar Solicitud</h2>
            <div className="containerBs">
              <div className="rowBs">
                <div className="col-lg-10">
                  <div className="unitComplete">
                    <p><strong>Comentario</strong></p>
                    <textarea className="form-control" id="comentarioAut" placeholder='Añada un comentario adicional si modifico o desea autorizar'></textarea>
                  </div>
                </div>
              </div>
            </div><br></br>
            {bottomType(autorizarDato, '', '', 'faSave', 'modal')}
          </div>
      </Modal>

      <Modal isOpen={isModalOpenRec} onClose={closeModalRec}>
          <div>
            <h2>Rechazar Solicitud</h2>
            <div className="containerBs">
              <div className="rowBs">
                <div className="col-lg-10">
                  <div className="unitComplete">
                    <p><strong>Comentario</strong></p>
                    <textarea className="form-control" id="comentarioRec" placeholder='Añada un comentario del motivo de su rechazo'></textarea>
                  </div>
                </div>
              </div>
            </div><br></br>
            {bottomType(rechazarDato, '', '', 'faSave', 'modal')}
          </div>
      </Modal>

    </div>
  );
  
}

export default Aprobarsol;