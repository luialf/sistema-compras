import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import Modal from "./tools/Modal";
import { esCorreo, esNit, limpiarTildesYN, esNumeroDecimal, esNumero, limpiarCaracteresEspeciales, iconAwesome, preguntaConFuncion, mostrarExito, encrypt, esTelefono, mostrarError, inputOption, inputOptionDisabled, bottomEdit, bottomType, createTableComplete } from './tools/FunctionAlert';

function Proveedor() {
  const [proveedor, setProveedor] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const fetchProveedor = async () => {
    try {
      const response = await axios.post('http://localhost:3001/api/proveedor');

      const mappedData = response.data.map(item => ({
        id: item[0],
        Nombre: item[1],
        Direccion: item[2],
        Nit: item[3],
        Phone: item[4],
        Email: item[5]
      }));

      setProveedor(mappedData);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchProveedor();
  }, []);

  const columns = [
    {
      name: 'Proveedor',
      selector: row => row.Nombre,
      sortable: true
    },
    {
      name: 'Dirección',
      selector: row => row.Direccion,
      sortable: true
    },
    {
      name: 'Nit',
      selector: row => row.Nit,
      sortable: true
    },
    {
      name: 'Telefono',
      selector: row => row.Phone,
      sortable: true
    },
    {
      name: 'Email',
      selector: row => row.Email,
      sortable: true
    },
    {
      name: 'Editar',
      cell: row => (
        bottomEdit(setSelectedRow, row, setModalOpen, 'edit')
      )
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
    const Nombre = row.Nombre;

    const ejecutarEliminacion = async () => {
      try {
        const response = await axios.post('http://localhost:3001/api/eliminarProveedor', { id });
  
        if (response.data === true) {
          mostrarExito('Exitoso!!', 'Se Elimino el Proveedor Correctamente.');
          fetchProveedor();
        } else {
          mostrarError('Error!!', 'Comuniquese con el administrador.');
        }
      } catch (err) {
        console.error('Fallo en el servicio.');
      }
    };
    preguntaConFuncion('Alerta!!', '¿Desea eliminar el Proveedor: '+Nombre+'?', ejecutarEliminacion);
  }

  const guardarDato = async () => {
    const id = document.getElementById('id').value;
    const proveedor = limpiarCaracteresEspeciales(document.getElementById('proveedor').value);
    const direccion = limpiarCaracteresEspeciales(document.getElementById('direccion').value);
    const nit = document.getElementById('nit').value;
    const telefono = document.getElementById('telefono').value;
    const correo = limpiarTildesYN(document.getElementById('correo').value);

    if( proveedor === "" ){
      mostrarError('Error!!', 'Debe Ingresar un Proveedor.');
    }else if( esNumero(proveedor) || esNumeroDecimal(proveedor) ){
      mostrarError('Error!!', 'Debe ingresar un dato de tipo Texto para Proveedor.');
    }else if( direccion === "" ){
      mostrarError('Error!!', 'Debe Ingresar una Dirección.');
    }else if( nit === "" ){
      mostrarError('Error!!', 'Debe Igresar un numero de Nit.');
    }else if( !esNit(nit) ){
      mostrarError('Error!!', 'El dato Ingresado no es un Nit Valido.');
    }else if( telefono === "" ){
      mostrarError('Error!!', 'Debe Ingresar un numero de Telefono.');
    }else if( !esTelefono(telefono) ){
      mostrarError('Error!!', 'El dato Ingresado no es un numero de Telefono.');
    }else if( correo === "" ){
      mostrarError('Error!!', 'Debe Ingresar un Correo.');
    }else if( !esCorreo(correo) ){
      mostrarError('Error!!', 'Debe Ingresar una dirección de Correo valida.');
    }else{
      try {
        const proveedorEncrypt = encrypt(proveedor);
        const direccionEncrypt = encrypt(direccion);
        const correoEncrypt = encrypt(correo);

        if ( id === "null" ){
          const response = await axios.post('http://localhost:3001/api/guardarProveedor', { proveedorEncrypt, direccionEncrypt, nit, telefono, correoEncrypt });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Guardo el Dato Correctamente.');
            fetchProveedor();
          }else if(response.data === 2){
            mostrarError('Error!!', 'El Proveedor que intenta registrar ya existe en el sistema.');
          } else {
            mostrarError('Error!!', 'Comuniquese con el administrador.');
          }
        }else{
          const response = await axios.post('http://localhost:3001/api/editarProveedor', { id, proveedorEncrypt, direccionEncrypt, nit, telefono, correoEncrypt });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Edito el Dato Correctamente.');
            fetchProveedor();
          }else {
            mostrarError('Error!!', 'Comuniquese con el administrador.');
          }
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
            <h1>Creacion de Proveedores</h1>
          </div>
          <div className="row" style={{justifyContent: 'end'}}>
            <button onClick={() => { setSelectedRow(); setModalOpen(true); }} class="bottonSave">
              {iconAwesome('faPlus')}
            </button>
          </div>
          {createTableComplete('Proveedores', columns, proveedor)}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        {selectedRow ? (
          <div>
            <h2>Crear Proveedor</h2>
            <input value={selectedRow.id} id="id" hidden readOnly></input>
            {inputOptionDisabled('Proveedor:', 'proveedor', 'text', 'Proveedor...', selectedRow.Nombre)}
            {inputOptionDisabled('Dirección:', 'direccion', 'text', 'Direccion...', selectedRow.Direccion)}
            {inputOptionDisabled('Nit:', 'nit', 'text', 'Nit...', selectedRow.Nit)}
            {inputOptionDisabled('Telefono:', 'telefono', 'text', 'Telefono...', selectedRow.Phone)}
            {inputOptionDisabled('Correo:', 'correo', 'text', 'Correo...', selectedRow.Email)}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        ) : (
          <div>
            <h2>Crear Proveedor</h2>
            <input value="null" id="id" hidden readOnly></input>
            {inputOption('Proveedor:', 'proveedor', 'text', 'Proveedor...')}
            {inputOption('Dirección:', 'direccion', 'text', 'Direccion...')}
            {inputOption('Nit:', 'nit', 'text', 'Dirección...')}
            {inputOption('Telefono:', 'telefono', 'text', 'Telefono...')}
            {inputOption('Correo:', 'correo', 'text', 'Correo...')}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        )}
      </Modal>

    </div>
  );
  
}

export default Proveedor;