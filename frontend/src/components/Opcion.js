import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import Modal from "./tools/Modal";
import { limpiarCaracteresEspeciales, limpiarTildesYN, limpiarTexto, esNumeroDecimal, esNumero, encrypt, selectOption, selectOptionSelected, inputOption, inputOptionDisabled, bottomEdit, bottomType, preguntaConFuncion, createTableComplete, mostrarError, mostrarExito } from './tools/FunctionAlert';

const Modulo = [
  {
    idModulo: '1',
    Nombre: 'DASHBOARD'
  },
  {
    idModulo: '2',
    Nombre: 'PROCESO'
  },
  {
    idModulo: '3',
    Nombre: 'MANTENIMIENTO'
  },
  {
    idModulo: '4',
    Nombre: 'REPORTE'
  },
];

function Opcion() {
  const [opcion, setOpcion] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const fetchOpcion = async () => {
    try {
      const response = await axios.post('http://localhost:3001/api/opcion');

      const mappedData = response.data.map(item => ({
        id: item[0],
        idModulo: item[1],
        Modulo: item[2],
        NombreOp: item[3],
        RutaOp: item[4],
        DescripcionOp: item[5],
        ActivoOp: item[6]
      }));

      setOpcion(mappedData);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchOpcion();
  }, []);

  const columns = [
    {
      name: 'Modulo',
      selector: row => row.Modulo,
      sortable: true
    },
    {
      name: 'Nombre Opcion',
      selector: row => row.NombreOp,
      sortable: true
    },
    {
      name: 'Ruta Opcion',
      selector: row => row.RutaOp,
      sortable: true
    },
    {
      name: 'Descripcion Opcion',
      selector: row => row.DescripcionOp,
      sortable: true
    },
    {
      name: 'Editar',
      cell: row => (
        bottomEdit(setSelectedRow, row, setModalOpen, 'edit')
      )
    },
    {
      name: 'Activar/Desactivar',
      cell: row => (
        row.ActivoOp === 'SI' 
        ? bottomType(eliminarDato, row, 'green', 'faToggleOn', 'column') 
        : bottomType(eliminarDato, row, 'red', 'faToggleOff', 'column')
      )
    }
  ];

  function eliminarDato(row){
    const id = row.id;
    const Nombre = row.NombreOp;

    const ejecutarEliminacion = async () => {
      try {
        const response = await axios.post('http://localhost:3001/api/eliminarOpcion', { id });
  
        if (response.data === true) {
          mostrarExito('Exitoso!!', 'Se Actualizo el Estatus Correctamente.');
          fetchOpcion();
        } else {
          mostrarError('Error!!', 'Comuniquese con el administrador.');
        }
      } catch (err) {
        console.error('Fallo en el servicio.');
      }
    };
    preguntaConFuncion('Alerta!!', '¿Desea Cambiar el estatus de la Opción: '+Nombre+'?', ejecutarEliminacion);
  }

  const guardarDato = async () => {
    const id = document.getElementById('id').value;
    const modulo = document.getElementById('modulo').value;
    const opcion = limpiarTexto(document.getElementById('opcion').value);
    const ruta = limpiarTildesYN(document.getElementById('ruta').value);
    const descripcion = limpiarCaracteresEspeciales(document.getElementById('descripcion').value);

    if( modulo === "null" ){
      mostrarError('Error!!', 'Debe seleccionar una opción.');
    }else if( opcion === "" ){
      mostrarError('Error!!', 'Debe Ingresar un nombre para la Opción.');
    }else if( esNumero(opcion) || esNumeroDecimal(opcion) ){
      mostrarError('Error!!', 'Debe ingresar un dato de tipo Texto para Opción.');
    }else if( ruta === "" ){
      mostrarError('Error!!', 'Debe Ingresar una ruta para la Opción.');
    }else if( esNumero(ruta) || esNumeroDecimal(ruta) ){
      mostrarError('Error!!', 'Debe ingresar un dato de tipo Texto para Ruta.');
    }else if( descripcion === "" ){
      mostrarError('Error!!', 'Debe Ingresar una descripción para la Opción.');
    }else if( esNumero(descripcion) || esNumeroDecimal(descripcion) ){
      mostrarError('Error!!', 'Debe ingresar un dato de tipo Texto para Descripción.');
    }else{
      try {
        const opcionEncrypt = encrypt(opcion);
        const rutaEncrypt = encrypt(ruta);
        const descripcionEncrypt = encrypt(descripcion);

        if ( id === "null" ){
          const response = await axios.post('http://localhost:3001/api/guardarOpcion', { modulo, opcionEncrypt, rutaEncrypt, descripcionEncrypt });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Guardo el Dato Correctamente.');
            fetchOpcion();
          }else if(response.data === 2){
            mostrarError('Error!!', 'La Opción que intenta registrar ya existe en el sistema.');
          } else {
            mostrarError('Error!!', 'Comuniquese con el administrador.');
          }
        }else{
          const response = await axios.post('http://localhost:3001/api/editarOpcion', { id, modulo, opcionEncrypt, rutaEncrypt, descripcionEncrypt });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Edito el Dato Correctamente.');
            fetchOpcion();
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
            <h1>Creacion de Opciones</h1>
          </div>
          {bottomEdit(setSelectedRow, '', setModalOpen, 'add')}
          {createTableComplete('Opciones', columns, opcion)}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        {selectedRow ? (
          <div>
            <h2>Crear Opción</h2>
            <input value={selectedRow.id} id="id" hidden readOnly></input>
            {selectOptionSelected('Modulo:', 'modulo', Modulo, 'idModulo', 'Nombre', selectedRow.idModulo)}
            {inputOptionDisabled('Opción:', 'opcion', 'text', 'Opción...', selectedRow.NombreOp)}
            {inputOptionDisabled('Ruta:', 'ruta', 'text', 'Ruta...', selectedRow.RutaOp)}
            {inputOptionDisabled('Descripción:', 'descripcion', 'text', 'Descripción...', selectedRow.DescripcionOp)}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        ) : (
          <div>
            <h2>Crear Opción</h2>
            <input value="null" id="id" hidden readOnly></input>
            {selectOption('Modulo:', 'modulo', Modulo, 'idModulo', 'Nombre')}
            {inputOption('Opción:', 'opcion', 'text', 'Opción...')}
            {inputOption('Ruta:', 'ruta', 'text', 'Ruta...')}
            {inputOption('Descripción:', 'descripcion', 'text', 'Descripción...')}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        )}
      </Modal>

    </div>
  );
  
}

export default Opcion;