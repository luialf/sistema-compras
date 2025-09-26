import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import Modal from "./tools/Modal";
import { useNavigate } from 'react-router-dom';
import { esNumeroDecimal, limpiarTexto, esNumero, iconAwesome, preguntaConFuncion, mostrarExito, encrypt, mostrarError, selectOptionSelected, selectOption, inputOption, inputOptionDisabled, bottomEdit, bottomType, createTableComplete } from './tools/FunctionAlert';

function Puesto() {
  const [puesto, setPuesto] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedOption, setSelectedOption] = useState([]);
  const navigate = useNavigate();

  const fetchPuesto = async () => {
    try {
      const response = await axios.post('http://localhost:3001/api/puesto');
      const responseSelect = await axios.post('http://localhost:3001/api/areaSelect');

      const mappedData = response.data.map(item => ({
        id: item[0],
        idAre: item[1],
        NombreAre: item[2],
        NombrePue: item[3]
      }));

      setSelectedOption(responseSelect.data);
      setPuesto(mappedData);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchPuesto();
  }, []);

  const columns = [
    {
      name: 'Area',
      selector: row => row.NombreAre,
      sortable: true
    },
    {
      name: 'Puesto',
      selector: row => row.NombrePue,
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
    const Nombre = row.NombrePue;

    const ejecutarEliminacion = async () => {
      try {
        const response = await axios.post('http://localhost:3001/api/eliminarPuesto', { id });
  
        if (response.data === true) {
          mostrarExito('Exitoso!!', 'Se Elimino el Puesto Correctamente.');
          fetchPuesto();
        } else {
          mostrarError('Error!!', 'Comuniquese con el administrador.');
        }
      } catch (err) {
        console.error('Fallo en el servicio.');
      }
    };
    preguntaConFuncion('Alerta!!', '¿Desea eliminar el Puesto: '+Nombre+'?', ejecutarEliminacion);
  }

  const guardarDato = async () => {
    const id = document.getElementById('id').value;
    const area = document.getElementById('area').value;
    const puesto = limpiarTexto(document.getElementById('puesto').value);

    if( area === "null" ){
      mostrarError('Error!!', 'Debe seleccionar una opción.');
    }else if( puesto === "" ){
      mostrarError('Error!!', 'Debe Ingresar un Puesto.');
    }else if( esNumero(puesto) || esNumeroDecimal(puesto) ){
      mostrarError('Error!!', 'Debe Ingresar un dato de tipo texto para el campo Puesto.');
    }else{
      try {
        const puestoEncrypt = encrypt(puesto);

        if ( id === "null" ){
          const response = await axios.post('http://localhost:3001/api/guardarPuesto', { area, puestoEncrypt });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Guardo el Dato Correctamente.');
            fetchPuesto();
          }else if(response.data === 2){
            mostrarError('Error!!', 'El Puesto que intenta registrar ya existe en el sistema.');
          } else {
            mostrarError('Error!!', 'Comuniquese con el administrador.');
          }
        }else{
          const response = await axios.post('http://localhost:3001/api/editarPuesto', { id, area, puestoEncrypt });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Edito el Dato Correctamente.');
            fetchPuesto();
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
    navigate('/area');
  };

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Creacion de Puestos</h1>
          </div>
          <div className="row" style={{justifyContent: 'end'}}>
            <button onClick={redirectNavigate} class="bottonExtra">
              {iconAwesome('faBuilding')}
            </button>
            <button onClick={() => { setSelectedRow(); setModalOpen(true); }} class="bottonSave">
              {iconAwesome('faPlus')}
            </button>
          </div>
          {createTableComplete('Puestos', columns, puesto)}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        {selectedRow ? (
          <div>
            <h2>Crear Puesto</h2>
            <input value={selectedRow.id} id="id" hidden readOnly></input>
            {selectOptionSelected('Area:', 'area', selectedOption, 0, 1, selectedRow.idAre)}
            {inputOptionDisabled('Puesto:', 'puesto', 'text', 'Puesto...', selectedRow.NombrePue)}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        ) : (
          <div>
            <h2>Crear Puesto</h2>
            <input value="null" id="id" hidden readOnly></input>
            {selectOption('Area:', 'area', selectedOption, 0, 1)}
            {inputOption('Puesto:', 'puesto', 'text', 'Puesto...')}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        )}
      </Modal>

    </div>
  );
  
}

export default Puesto;