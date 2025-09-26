import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import Modal from "./tools/Modal";
import { esNumeroDecimal, limpiarTexto, esNumero, preguntaConFuncion, mostrarExito, encrypt, mostrarError, inputOption, inputOptionDisabled, bottomEdit, bottomType, createTableComplete } from './tools/FunctionAlert';

function Area() {
  const [area, setArea] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const fetchArea = async () => {
    try {
      const response = await axios.post('http://localhost:3001/api/area');

      const mappedData = response.data.map(item => ({
        id: item[0],
        NombreAre: item[1]
      }));

      setArea(mappedData);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchArea();
  }, []);

  const columns = [
    {
      name: 'Area',
      selector: row => row.NombreAre,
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
    const Nombre = row.NombreAre;

    const ejecutarEliminacion = async () => {
      try {
        const response = await axios.post('http://localhost:3001/api/eliminarArea', { id });
  
        if (response.data === true) {
          mostrarExito('Exitoso!!', 'Se Elimino el Area Correctamente.');
          fetchArea();
        } else {
          mostrarError('Error!!', 'Comuniquese con el administrador.');
        }
      } catch (err) {
        console.error('Fallo en el servicio.');
      }
    };
    preguntaConFuncion('Alerta!!', '¿Desea eliminar el Area: '+Nombre+'?', ejecutarEliminacion);
  }

  const guardarDato = async () => {
    const id = document.getElementById('id').value;
    const area = limpiarTexto(document.getElementById('area').value);

    if( area === "" ){
      mostrarError('Error!!', 'Debe Ingresar un Area.');
    }else if( esNumero(area) || esNumeroDecimal(area) ){
      mostrarError('Error!!', 'Debe Ingresar un dato de tipo texto para el campo Area.');
    }else{
      try {
        const areaEncrypt = encrypt(area);

        if ( id === "null" ){
          const response = await axios.post('http://localhost:3001/api/guardarArea', { areaEncrypt });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Guardo el Dato Correctamente.');
            fetchArea();
          }else if(response.data === 2){
            mostrarError('Error!!', 'El Area que intenta registrar ya existe en el sistema.');
          } else {
            mostrarError('Error!!', 'Comuniquese con el administrador.');
          }
        }else{
          const response = await axios.post('http://localhost:3001/api/editarArea', { id, areaEncrypt });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Edito el Dato Correctamente.');
            fetchArea();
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
            <h1>Creacion de Areas</h1>
          </div>
          {bottomEdit(setSelectedRow, '', setModalOpen, 'add')}
          {createTableComplete('Areas', columns, area)}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        {selectedRow ? (
          <div>
            <h2>Crear Area</h2>
            <input value={selectedRow.id} id="id" hidden readOnly></input>
            {inputOptionDisabled('Area:', 'area', 'text', 'Area...', selectedRow.NombreAre)}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        ) : (
          <div>
            <h2>Crear Area</h2>
            <input value="null" id="id" hidden readOnly></input>
            {inputOption('Area:', 'area', 'text', 'Area...')}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        )}
      </Modal>

    </div>
  );
  
}

export default Area;