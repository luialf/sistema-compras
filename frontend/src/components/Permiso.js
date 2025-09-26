import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import Modal from "./tools/Modal";
import { bottomType, selectOption, preguntaConFuncion, mostrarError, mostrarExito, iconAwesome, createTableComplete, createTableSimple } from './tools/FunctionAlert';

function Permiso() {
  const [area, setArea] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedRowModal, setSelectedRowModal] = useState([]);
  const [selectedOption, setSelectedOption] = useState([]);

  useEffect(() => {

    if (isModalOpen && selectedRow) {
      const fetchLogModal = async () => {
        try {
          const id = selectedRow.id;
          const response = await axios.post('http://localhost:3001/api/permisoModal', { id });
          const responseSelect = await axios.post('http://localhost:3001/api/permisoSelect', { id });
          
          const mappedModalData = response.data.map(item => ({
            id: item[0],
            Nombre: item[2]
          }));
  
          setSelectedOption(responseSelect.data);
          setSelectedRowModal(mappedModalData);
        } catch (err) {
          console.error('Sin Acceso' + err.message);
        }
      };
  
      fetchLogModal();
    }

    const fetchConsult = async () => {
      try {
        const response = await axios.post('http://localhost:3001/api/permiso');
        
        const mappedData = response.data.map(item => ({
          id: item[0],
          Nombre: item[1]
        }));

        setArea(mappedData);
      } catch (err) {
        console.error('Sin Acceso');
      }
    };

    fetchConsult();

  }, [isModalOpen, selectedRow]);

  const columns = [
    {
      name: 'Area',
      selector: row => row.Nombre,
      sortable: true
    },
    {
      name: 'Asignar',
      cell: row => (
        <button
          onClick={() => {
            setSelectedRow(row);
            setModalOpen(true);
          }}
          class="bottonTableBlue"
        >
          {iconAwesome('faUserShield')}
        </button>
      )
    }
  ];

  const columnsModal = [
    {
      name: 'Opcion',
      selector: row => row.Nombre,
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
    const idArea = document.getElementById('idArea').value;
    const idOpcion = row.id;

    const ejecutarEliminacion = async () => {
      try {
        const response = await axios.post('http://localhost:3001/api/eliminarPermiso', { idArea, idOpcion });
  
        if (response.data === true) {
          closeModal();
          mostrarExito('Exitoso!!', 'Se Elimino el Dato Correctamente.');
        } else {
          mostrarError('Error!!', 'Comuniquese con el administrador.');
        }
      } catch (err) {
        console.error('Fallo en el servicio.');
      }
    };
    preguntaConFuncion('Alerta!!', '¿Esta seguro que desea eliminar el dato?', ejecutarEliminacion);
  }

  const guardarDato = async () => {
    const idArea = document.getElementById('idArea').value;
    const idOpcion = document.getElementById('selectPermiso').value;

    if( idOpcion === "null" ){
      mostrarError('Error!!', 'Debe seleccionar una opción.');
    }else{
      try {
        const response = await axios.post('http://localhost:3001/api/guardarPermiso', { idArea, idOpcion });
  
        if (response.data === true) {
          closeModal();
          mostrarExito('Exitoso!!', 'Se Guardo el Dato Correctamente.');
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
            <h1>Otorgar Permisos</h1>
          </div>
          {createTableComplete('Permisos', columns, area)}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        {selectedRow ? (
          <div>
            <h2>Asignar Permiso</h2>
            <p><strong>{selectedRow.Nombre}</strong></p>
            <input value={selectedRow.id} id="idArea" hidden readOnly></input>
            {createTableSimple(columnsModal, selectedRowModal)}<br></br>
            {selectOption('Opcion:','selectPermiso', selectedOption, 0, 2)}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        ) : (
          <p>Cargando...</p>
        )}
      </Modal>

    </div>
  );
  
}

export default Permiso;