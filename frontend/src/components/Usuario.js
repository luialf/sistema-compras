import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import Modal from "./tools/Modal";
import { limpiarTexto, esNumeroDecimal, esNumero, bottomType, inputOption, selectOption, preguntaConFuncion, validateFormatPassword, createTableComplete, mostrarError, encrypt, mostrarExito } from './tools/FunctionAlert';

function Usuario() {
  const [usuario, setUsuario] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);
  const [selectedOption, setSelectedOption] = useState([]);

  const fetchUsuario = async () => {
    try {
      const response = await axios.post('http://localhost:3001/api/usuario');
      const responseSelect = await axios.post('http://localhost:3001/api/empleadoSelect');

      const mappedData = response.data.map(item => ({
        id: item[0],
        Nombre: item[1],
        Usuario: item[2]
      }));

      setSelectedOption(responseSelect.data);
      setUsuario(mappedData);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchUsuario();
  }, []);

  const columns = [
    {
      name: 'Nombre',
      selector: row => row.Nombre,
      sortable: true
    },
    {
      name: 'Usuario',
      selector: row => row.Usuario,
      sortable: true
    },
    {
      name: 'Resetear Contraseña',
      cell: row => (
        bottomType(resetDato, row, 'green', 'faKey', 'column')
      )
    },
    {
      name: 'Eliminar',
      cell: row => (
        bottomType(eliminarDato, row, 'red', 'faTrash', 'column')
      )
    }
  ];

  function resetDato(row){
    const id = row.id;
    const Usuario = row.Usuario;

    const ejecutarReset = async () => {

      const userEncrypt = encrypt(Usuario);
      const response = await axios.post('http://localhost:3001/api/resetUsuario', { id, userEncrypt });
  
      if (response.data === true) {
        closeModal();
        mostrarExito('Exitoso!!', 'Se Reseteo la contraseña del Usuario '+Usuario+' Correctamente.');
        fetchUsuario();
      } else {
        mostrarError('Error!!', 'Comuniquese con el administrador.');
      }

    };
    preguntaConFuncion('Alerta!!', '¿Desea resetear la contraseña del usuario '+Usuario+'?', ejecutarReset);
  }

  function eliminarDato(row){
    const id = row.id;
    const Nombre = row.Nombre;
    const Usuario = row.Usuario;

    const ejecutarEliminacion = async () => {
      try {
        const response = await axios.post('http://localhost:3001/api/eliminarUsuario', { id });
  
        if (response.data === true) {
          closeModal();
          mostrarExito('Exitoso!!', 'Se Elimino el Usuario Correctamente.');
          fetchUsuario();
        } else {
          mostrarError('Error!!', 'Comuniquese con el administrador.');
        }
      } catch (err) {
        console.error('Fallo en el servicio.');
      }
    };
    preguntaConFuncion('Alerta!!', '¿Desea eliminar el usuario '+Usuario+' del Empleado: '+Nombre+'?', ejecutarEliminacion);
  }

  const guardarDato = async () => {
    const empleado = document.getElementById('empleado').value;
    const usuario = limpiarTexto(document.getElementById('usuario').value);
    const contrasenia = document.getElementById('contrasenia').value;

    if( empleado === "null" ){
      mostrarError('Error!!', 'Debe seleccionar un Empleado.');
    }else if( usuario === "" ){
      mostrarError('Error!!', 'Debe ingresar un Usuario.');
    }else if( esNumero(usuario) ){
      mostrarError('Error!!', 'Debe ingresar un dato de tipo Texto para Usuario.');
    }else if( esNumeroDecimal(usuario) ){
      mostrarError('Error!!', 'Debe ingresar un dato de tipo Texto para Usuario.');
    }else if( contrasenia === "" ){
      mostrarError('Error!!', 'Debe ingresar una Contraseña.');
    }else if( !validateFormatPassword(contrasenia) ){
      mostrarError('Error!!', 'La Contraseña Ingresada no es lo suficientemente segura.');
    }else{
      const usuarioEncrypt = encrypt(usuario);
      const contraseniaEncrypt = encrypt(contrasenia);
      try {
        const response = await axios.post('http://localhost:3001/api/guardarUsuario', { empleado, usuarioEncrypt, contraseniaEncrypt });
  
        if (response.data === true) {
          closeModal();
          mostrarExito('Exitoso!!', 'Se Guardo el Dato Correctamente.');
          fetchUsuario();
        } else {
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
            <h1>Creacion de Usuarios</h1>
          </div>
          {bottomType(setModalOpen, true, '', 'faPlus', 'dashboard')}
          {createTableComplete('Usuarios', columns, usuario)}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <div>
          <h2>Crear Usuario</h2>
          {selectOption('Empleado:', 'empleado', selectedOption, 0, 2)}
          {inputOption('Usuario:', 'usuario', 'text', 'Usuario...')}
          {inputOption('Contraseña:', 'contrasenia', 'password', 'Contraseña...')}<br></br>
          {bottomType(guardarDato, '', '', 'faSave', 'modal')}
        </div>
      </Modal>

    </div>
  );
  
}

export default Usuario;