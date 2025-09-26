import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Menu from './tools/Menu';
import Modal from "./tools/Modal";
import { selectOptionSelected, selectOption, esNumeroDecimal, esNumero, limpiarCaracteresEspeciales, iconAwesome, preguntaConFuncion, mostrarExito, encrypt, mostrarError, inputOption, inputOptionDisabled, bottomEdit, bottomType, createTableComplete } from './tools/FunctionAlert';

function Producto() {
  const [producto, setProducto] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const closeModal = () => setModalOpen(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedOptionProv, setSelectedOptionProv] = useState([]);
  const [selectedOptionAre, setSelectedOptionAre] = useState([]);

  const fetchProducto = async () => {
    try {
      const response = await axios.post('http://localhost:3001/api/producto');
      const responseSelectProv = await axios.post('http://localhost:3001/api/proveedor');
      const responseSelectAre = await axios.post('http://localhost:3001/api/area');

      const mappedData = response.data.map(item => ({
        id: item[0],
        idProv: item[1],
        NombreProv: item[2],
        idAre: item[3],
        NombreAre: item[4],
        NombreProd: item[5],
        DescripcionProd: item[6],
        Cantidad: item[7]
      }));

      setSelectedOptionProv(responseSelectProv.data);
      setSelectedOptionAre(responseSelectAre.data);
      setProducto(mappedData);
    } catch (err) {
      console.error('Sin Acceso');
    }
  };

  useEffect(() => {
    fetchProducto();
  }, []);

  const columns = [
    {
      name: 'Producto',
      selector: row => row.NombreProd,
      sortable: true
    },
    {
      name: 'Area',
      selector: row => row.NombreAre,
      sortable: true
    },
    {
      name: 'Cantidad',
      selector: row => row.Cantidad,
      sortable: true
    },
    {
      name: 'Descripcion',
      selector: row => row.DescripcionProd,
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
    const Nombre = row.NombreProd;

    const ejecutarEliminacion = async () => {
      try {
        const response = await axios.post('http://localhost:3001/api/eliminarProducto', { id });
  
        if (response.data === true) {
          mostrarExito('Exitoso!!', 'Se Elimino el Producto Correctamente.');
          fetchProducto();
        } else {
          mostrarError('Error!!', 'Comuniquese con el administrador.');
        }
      } catch (err) {
        console.error('Fallo en el servicio.');
      }
    };
    preguntaConFuncion('Alerta!!', '¿Desea eliminar el Producto: '+Nombre+'?', ejecutarEliminacion);
  }

  const guardarDato = async () => {
    const id = document.getElementById('id').value;
    const proveedor = document.getElementById('proveedor').value;
    const area = document.getElementById('area').value;
    const cantidad = document.getElementById('cantidad').value;
    const nombre = limpiarCaracteresEspeciales(document.getElementById('nombre').value);
    const descripcion = limpiarCaracteresEspeciales(document.getElementById('descripcion').value);
    
    if( proveedor === "null" ){
      mostrarError('Error!!', 'Debe seleccionar una opción para Proveedor.');
    }else if( area === "null" ){
      mostrarError('Error!!', 'Debe seleccionar una opción para Area.');
    }else if( nombre === "" ){
      mostrarError('Error!!', 'Debe Ingresar un Producto.');
    }else if( esNumero(nombre) || esNumeroDecimal(nombre) ){
      mostrarError('Error!!', 'Debe ingresar un dato de tipo Texto para el Nombre de Producto.');
    }else if( cantidad <= 0 ){
      mostrarError('Error!!', 'Debe ingresar un numero mayor o igual a 0.');
    }else if( descripcion === "" ){
      mostrarError('Error!!', 'Debe Ingresar una Descripcion para el producto.');
    }else if( esNumero(descripcion) || esNumeroDecimal(descripcion) ){
      mostrarError('Error!!', 'Debe ingresar un dato de tipo Texto para la Descripcion.');
    }else{
      try {

        const nombreEncrypt = encrypt(nombre);
        const descripcionEncrypt = encrypt(descripcion);

        if ( id === "null" ){
          const response = await axios.post('http://localhost:3001/api/guardarProducto', { proveedor, area, nombreEncrypt, descripcionEncrypt, cantidad });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Guardo el Dato Correctamente.');
            fetchProducto();
          }else if(response.data === 2){
            mostrarError('Error!!', 'El Producto que intenta registrar ya existe en el sistema.');
          } else {
            mostrarError('Error!!', 'Comuniquese con el administrador.');
          }
        }else{
          const response = await axios.post('http://localhost:3001/api/editarProducto', { id, proveedor, area, nombreEncrypt, descripcionEncrypt, cantidad });

          if (response.data === 1) {
            closeModal();
            mostrarExito('Exitoso!!', 'Se Edito el Dato Correctamente.');
            fetchProducto();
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
            <h1>Creacion de Productos</h1>
          </div>
          <div className="row" style={{justifyContent: 'end'}}>
            <button onClick={() => { setSelectedRow(); setModalOpen(true); }} className="bottonSave">
              {iconAwesome('faPlus')}
            </button>
          </div>
          {createTableComplete('Productos', columns, producto)}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        {selectedRow ? (
          <div>
            <h2>Crear Producto</h2>
            <input value={selectedRow.id} id="id" hidden readOnly></input>
            {selectOptionSelected('Proveedor:', 'proveedor', selectedOptionProv, 0, 1, selectedRow.idProv)}
            {selectOptionSelected('Area:', 'area', selectedOptionAre, 0, 1, selectedRow.idAre)}
            {inputOptionDisabled('Nombre:', 'nombre', 'text', 'Nombre...', selectedRow.NombreProd)}
            {inputOptionDisabled('Cantidad:', 'cantidad', 'number', 'Cantidad...', selectedRow.Cantidad)}
            {inputOptionDisabled('Descripcion:', 'descripcion', 'text', 'Descripcion...', selectedRow.DescripcionProd)}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        ) : (
          <div>
            <h2>Crear Producto</h2>
            <input value="null" id="id" hidden readOnly></input>
            {selectOption('Proveedor:', 'proveedor', selectedOptionProv, 0, 1)}
            {selectOption('Area:', 'area', selectedOptionAre, 0, 1)}
            {inputOption('Nombre:', 'nombre', 'text', 'Nombre...')}
            {inputOption('Cantidad:', 'cantidad', 'number', 'Cantidad...')}
            {inputOption('Descripcion:', 'descripcion', 'text', 'Descripcion...')}<br></br>
            {bottomType(guardarDato, '', '', 'faSave', 'modal')}
          </div>
        )}
      </Modal>

    </div>
  );
  
}

export default Producto;