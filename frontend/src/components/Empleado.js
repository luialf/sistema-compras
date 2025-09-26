import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import Modal from "./tools/Modal";
import { useNavigate } from 'react-router-dom';
import { esNumeroDecimal, esNumero, limpiarCaracteresEspeciales, iconAwesome, preguntaConFuncion, mostrarExito, encrypt, validarNumeroTelefonoGt, esTelefono, mostrarError, selectOptionSelected, selectOption, inputOption, inputOptionDisabled, bottomEdit, bottomType, createTableComplete } from './tools/FunctionAlert';

function Empleado() {
  const [empleado, setEmpleado] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedOption, setSelectedOption] = useState([]);
  const [selectedEmpOption, setSelectedEmpOption] = useState([]);
  const navigate = useNavigate();

  const fetchUsuario = async () => {
    try {
      const response = await axios.post('http://localhost:3001/api/empleado');
      const responseSelect = await axios.post('http://localhost:3001/api/puestoSelect');

      const mappedData = response.data.map(item => ({
        id: item[0],
        idPue: item[1],
        NombrePue: item[2],
        NombreEmp: item[3],
        DireccionEmp: item[4],
        TelefonoEmp: item[5],
        idJefe: item[6],
        email: item[7]
      }));

      setSelectedOption(responseSelect.data);
      setSelectedEmpOption(response.data);
      setEmpleado(mappedData);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchUsuario();
  }, []);

  const columns = [
    {
      name: 'Empleado',
      selector: row => row.NombreEmp,
      sortable: true
    },
    {
      name: 'Puesto',
      selector: row => row.NombrePue,
      sortable: true
    },
    {
      name: 'Direccion',
      selector: row => row.DireccionEmp,
      sortable: true
    },
    {
      name: 'Telefono',
      selector: row => row.TelefonoEmp,
      sortable: true
    },
    {
      name: 'Correo',
      selector: row => row.email,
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
    const Nombre = row.NombreEmp;

    const ejecutarEliminacion = async () => {
      try {
        const response = await axios.post('http://localhost:3001/api/eliminarEmpleado', { id });
  
        if (response.data === true) {
          closeModal();
          mostrarExito('Exitoso!!', 'Se Elimino el Empleado Correctamente.');
          fetchUsuario();
        } else {
          mostrarError('Error!!', 'Comuniquese con el administrador.');
        }
      } catch (err) {
        console.error('Fallo en el servicio.');
      }
    };
    preguntaConFuncion('Alerta!!', '¿Desea eliminar el Empleado: '+Nombre+'?', ejecutarEliminacion);
  }

  const guardarDato = async () => {
    const id = document.getElementById('id').value;
    const puesto = document.getElementById('puesto').value;
    const jefeInmediato = document.getElementById('jefeInmediato').value;
    const empleado = limpiarCaracteresEspeciales(document.getElementById('empleado').value);
    const telefono = document.getElementById('telefono').value;
    const direccion = limpiarCaracteresEspeciales(document.getElementById('direccion').value);
    const email = document.getElementById('email').value;

    if( puesto === "null" ){
      mostrarError('Error!!', 'Debe seleccionar una opción.');
    }else if( empleado === "" ){
      mostrarError('Error!!', 'Debe Ingresar un empleado.');
    }else if( esNumero(empleado) || esNumeroDecimal(empleado) ){
      mostrarError('Error!!', 'Debe ingresar un dato de tipo Texto para Empleado.');
    }else if( telefono === "" ){
      mostrarError('Error!!', 'Debe Ingresar un numero de telefono.');
    }else if( !esTelefono(telefono) ){
      mostrarError('Error!!', 'El dato Ingresado no es un numero de telefono.');
    }else if( !validarNumeroTelefonoGt(telefono) ){
      mostrarError('Error!!', 'El numero no pertenece a un Numero de telefono de Guatemala.');
    }else if( direccion === "" ){
      mostrarError('Error!!', 'Debe Ingresar una direccion.');
    }else if( email === "" ){
      mostrarError('Error!!', 'Debe Ingresar una direccion de correo electronico.');
    }else{
      try {
        const empleadoEncrypt = encrypt(empleado);
        const direccionEncrypt = encrypt(direccion);

        if ( id === "null" ){
          const response = await axios.post('http://localhost:3001/api/guardarEmpleado', { puesto, empleadoEncrypt, telefono, direccionEncrypt, jefeInmediato, email });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Guardo el Dato Correctamente.');
            fetchUsuario();
          }else if(response.data === 2){
            mostrarError('Error!!', 'El Empleado que intenta registrar ya existe en el sistema.');
          } else {
            mostrarError('Error!!', 'Comuniquese con el administrador.');
          }
        }else{
          const response = await axios.post('http://localhost:3001/api/editarEmpleado', { id, puesto, empleadoEncrypt, telefono, direccionEncrypt, jefeInmediato, email });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Edito el Dato Correctamente.');
            fetchUsuario();
          }else {
            mostrarError('Error!!', 'Comuniquese con el administrador.');
          }
        }
  
      } catch (err) {
        console.error('Fallo en el servicio.');
      }
    }

  }

  const redirectNavigate = () => {
    navigate('/puesto');
  };

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Creacion de Empleados</h1>
          </div>
          <div className="row" style={{justifyContent: 'end'}}>
            <button onClick={redirectNavigate} class="bottonExtra">
              {iconAwesome('faUserTie')}
            </button>
            <button onClick={() => { setSelectedRow(); setModalOpen(true); }} class="bottonSave">
              {iconAwesome('faPlus')}
            </button>
          </div>
          {createTableComplete('Empleados', columns, empleado)}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        {selectedRow ? (
          <div>
            <h2>Crear Empleado</h2>
            <input value={selectedRow.id} id="id" hidden readOnly></input>
            {selectOptionSelected('Puesto:', 'puesto', selectedOption, 0, 2, selectedRow.idPue)}
            {selectOptionSelected('Jefe Inmediato:', 'jefeInmediato', selectedEmpOption, 0, 3, selectedRow.idJefe)}
            {inputOptionDisabled('Empleado:', 'empleado', 'text', 'Empleado...', selectedRow.NombreEmp)}
            {inputOptionDisabled('Telefono:', 'telefono', 'text', 'Telefono...', selectedRow.TelefonoEmp)}
            {inputOptionDisabled('Dirección:', 'direccion', 'text', 'Dirección...', selectedRow.DireccionEmp)}
            {inputOptionDisabled('Email:', 'email', 'text', 'Email...', selectedRow.email)}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        ) : (
          <div>
            <h2>Crear Empleado</h2>
            <input value="null" id="id" hidden readOnly></input>
            {selectOption('Puesto:', 'puesto', selectedOption, 0, 2)}
            {selectOption('Jefe Inmediato:', 'jefeInmediato', selectedEmpOption, 0, 3)}
            {inputOption('Empleado:', 'empleado', 'text', 'Empleado...')}
            {inputOption('Telefono:', 'telefono', 'text', 'Telefono...')}
            {inputOption('Dirección:', 'direccion', 'text', 'Dirección...')}
            {inputOption('Email:', 'email', 'text', 'Email...')}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        )}
      </Modal>

    </div>
  );
  
}

export default Empleado;