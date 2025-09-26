import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import Modal from "./tools/Modal";
import { iconAwesome, mostrarExito, encrypt, mostrarError, bottomType, createTableComplete } from './tools/FunctionAlert';

const user = JSON.parse(localStorage.getItem('user'));

function Solicitud() {
  const [data, setData] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [dataUser, setDataUser] = useState([]);
  const [jefeInmediato, setJefeInmediato] = useState([]);
  const closeModal = () => setModalOpen(false);
  const [selectedRow, setSelectedRow] = useState([]);

  const fetchProveedor = async () => {
    try {
      const selectProducto = await axios.post('http://localhost:3001/api/producto');
      const usernameEncrypt = encrypt(user);
      const response = await axios.post('http://localhost:3001/api/dataUser', { usernameEncrypt });

      setDataUser(response.data[0][0]);
      setJefeInmediato(response.data[0][6]);
      setSelectedRow(selectProducto.data);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchProveedor();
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

    const nuevaData = data.filter(producto => producto.id !== id);

    setData(nuevaData);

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

      const existeProducto = data.some(item => item.id === producto);

      if (existeProducto) {
        mostrarError('Error!!', 'El producto que intenta agregar ya existe en sus productos a solicitar.');
      } else {

        const nuevoProducto = {
          id: producto,
          nombre: nombreProducto,
          cantidad: parseInt(cantidadProd, 10)
        };

        setData([...data, nuevoProducto]);
      }
      
    }

  }

  const guardarDato = async () => {
    const comentario = document.getElementById('comentario').value;

    if( comentario === "" ){
      mostrarError('Error!!', 'Debe Ingresar un motivo de su solicitud.');
    }else if( data.length === 0 ){
      mostrarError('Error!!', 'La tabla de productos a solicitar se encuentra vacia.');
    }else{

      try {
        const comentarioEncrypt = encrypt(comentario);

        const response = await axios.post('http://localhost:3001/api/enviarSolicitud', { comentarioEncrypt, data, dataUser, jefeInmediato });

        if (response.data === 1) {
          closeModal();
          mostrarExito('Exitoso!!', 'Solicitud enviada con exito.');
        }else {
          mostrarError('Error!!', 'Comuniquese con el administrador.');
        }
      } catch (err) {
        console.error('Fallo en el servicio.');
      }

    }

  }

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Formulario de Solicitud de Compra</h1>
          </div>
        </div><br></br>
        <div className="containerBs">
          <div className="rowBs">
            <div className="col-lg-5 col-lg-offset-1">
              <div className="unitComplete">
                <p><strong>Producto</strong></p>
                <select className="form-control" id="producto">
                  <option value="null">Seleccione una opción...</option>
                  {selectedRow.map(option => (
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
            {createTableComplete('Productos a solicitar', columns, data)}
          </div>
        </div><br></br>
        <div className='containerBs'>
          <div className='rowBs'>
            <div className="col-lg-2 col-lg-offset-5">
              <div className="unitComplete">
                <button onClick={() => { setModalOpen(true); }} className="bottonSave">
                  Enviar Solicitud Compra {iconAwesome('faPaperPlane')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
          <div>
            <h2>Enviar Solicitud</h2>
            <div className="containerBs">
              <div className="rowBs">
                <div className="col-lg-10">
                  <div className="unitComplete">
                    <p><strong>Comentario</strong></p>
                    <textarea className="form-control" id="comentario" placeholder='Añada un comentario para su solicitud'></textarea>
                  </div>
                </div>
              </div>
            </div><br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
      </Modal>

    </div>
  );
  
}

export default Solicitud;