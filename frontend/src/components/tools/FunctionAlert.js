import CryptoJS from 'crypto-js';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import * as Icons from '@fortawesome/free-solid-svg-icons';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import DataTable from 'react-data-table-component';

const secretKey = 'MIUMGEDUGTANALISISIIAARON';
const MySwal = withReactContent(Swal);

export function cerrarSesion() {
  MySwal.fire({
    icon: 'warning',
    title: 'Cerrar sesión',
    text: '¿Desea cerrar sesión?',
    showCancelButton: true,
    confirmButtonText: 'Sí, cerrar sesión',
    cancelButtonText: 'No, cancelar',
  }).then((result) => {
    if (result.isConfirmed) {
      localStorage.clear();
      window.location.reload();
    }
  });
}

export function preguntaConFuncion(titulo, texto, funcion) {
  MySwal.fire({
    icon: 'warning',
    title: titulo,
    text: texto,
    showCancelButton: true,
    confirmButtonText: 'Sí',
    cancelButtonText: 'No, cancelar',
  }).then((result) => {
    if (result.isConfirmed) {
      funcion();
    }
  });
}

export function mostrarExito(titulo, texto) {
  MySwal.fire({
    icon: 'success',
    title: titulo,
    text: texto,
    confirmButtonText: 'Aceptar',
  });
}

export function mostrarError(titulo, texto) {
  MySwal.fire({
    icon: 'error',
    title: titulo,
    text: texto,
    confirmButtonText: 'Aceptar',
  });
}

export function encrypt(texto){
  const encrypted = CryptoJS.AES.encrypt(texto, secretKey).toString();
  return encrypted;
}

export function decrypt(texto){
  const bytes = CryptoJS.AES.decrypt(texto, secretKey);
  const decrypted = bytes.toString(CryptoJS.enc.Utf8);
  return decrypted;
}

export function iconAwesome(iconName){
  const icon = Icons[iconName];
  return <FontAwesomeIcon icon={icon} />;
}

export function createSlide(slides, logo, progressCircle, progressContent, navigate){

  const onAutoplayTimeLeft = (s, time, progress) => {
    progressCircle.current.style.setProperty('--progress', 1 - progress);
    progressContent.current.textContent = `${Math.ceil(time / 1000)}s`;
  };

  return(
    <Swiper
      spaceBetween={30}
      centeredSlides={true}
      autoplay={{
        delay: 2500,
        disableOnInteraction: false,
      }}
      pagination={{
        clickable: true,
      }}
      navigation={true}
      modules={[Autoplay, Pagination, Navigation]}
      onAutoplayTimeLeft={onAutoplayTimeLeft}
      className="mySwiper"
    >
      {slides.map((slide, index) => (
        <SwiperSlide key={index}>
          <div className="containerSwipe">
            <img src={logo} alt="Logo" />
            <h1>{slide[2]}</h1>
            <div className="swipeIngreso">
              <div className="swipeButton">
                <button onClick={() => navigate(slide[3])}>Ingresar</button>
              </div>
              <div className="swipeDescription">
                <p>{slide[4]}</p>
              </div>
            </div>
          </div>
        </SwiperSlide>
      ))}
      <div className="autoplay-progress" slot="container-end">
        <svg viewBox="0 0 48 48" ref={progressCircle}>
          <circle cx="24" cy="24" r="20"></circle>
        </svg>
        <span ref={progressContent}></span>
      </div>
    </Swiper>
  );
}

export function createTableComplete(titulo, columns, data){
  const paginacionOpciones = {
    rowsPerPageText: 'Filas por Página',
    rangeSeparatorText: 'de',
    selectAllRowsItem: true,
    selectAllRowsItemText: 'Todos'
  }

  return(
    <DataTable
      title={titulo}
      columns={columns}
      data={data}
      pagination
      paginationComponentOptions={paginacionOpciones}
      fixedHeader
      fixedHeaderScrollHeight='600px'
    />
  );

}

export function createTableSimple(columns, data){
  return(
    <DataTable
      columns={columns}
      data={data}
      fixedHeader
      fixedHeaderScrollHeight='600px'
    />
  );
}

export function validateFormatPassword(password){
  var strongRegex = new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*._-])(?=.{8,})");

  if (strongRegex.test(password)) {
    return true;
  } else {
    return false;
  }
}

export function redirectionRoutes(route){

  window.location.href = route;

}

export function selectOption(title, id, select, val, op){

  return(
    <div className="row">
      <p><strong>{title}</strong></p>
      <select className="form-control" id={id}>
        <option value="null">Seleccione una opción...</option>
        {select.map(option => (
          <option key={option[val]} value={option[val]}>
            {option[op]}
          </option>
        ))}
      </select>
    </div>
  );

}

export function selectOptionSelected(title, id, select, val, op, valAct){
  
  return(
    <div className="row">
      <p><strong>{title}</strong></p>
      <select className="form-control" id={id} defaultValue={valAct}>
        <option value="null">Seleccione una opción...</option>
        {select.map(option => (
          <option key={option[val]} value={option[val]}>
            {option[op]}
          </option>
        ))}
      </select>
    </div>
  );

}

export function inputOption(title, id, tp, plholder){

  return(
    <div className="row">
      <p><strong>{title}</strong></p>
      <input type={tp} className="form-control" id={id} placeholder={plholder}></input>
    </div>
  );

}

export function inputOptionDisabled(title, id, tp, plholder, val){

  return(
    <div className="row">
      <p><strong>{title}</strong></p>
      <input type={tp} className="form-control" id={id} placeholder={plholder} defaultValue={val}></input>
    </div>
  );

}

export function bottomType(funcion, content, color, icon, tp){

  if( tp === "modal" ){

    return(
      <div className="row" style={{justifyContent: 'center', alignItems: 'center'}}>
        <button
          onClick={() => funcion()}
          className="bottonTableBlue"
        >
          Guardar {iconAwesome(icon)}
        </button>
      </div>
    );

  }else if( tp === "dashboard" ){

    return(
      <div className="row" style={{justifyContent: 'end'}}>
        <button
          onClick={() => {
            funcion(content);
          }}
          className="bottonSave"
        >
          {iconAwesome(icon)}
        </button>
      </div>
    );

  }else{

    return(
      <button
        onClick={() => funcion(content)}
        className="bottonColumn"
        style={{ color: color }}
      >
        {iconAwesome(icon)}
      </button>
    );

  }

}

export function bottomEdit(funcion1, row, funcion2, tp){

  if( tp === "edit" ){

    return(
      <button
        onClick={() => {
          funcion1(row);
          funcion2(true);
        }}
        className="bottonColumn"
        style={{ color: 'blue' }}
      >
        {iconAwesome('faEdit')}
      </button>
    );

  }else{

    return(
      <div className="row" style={{justifyContent: 'end'}}>
        <button
          onClick={() => {
            funcion1();
            funcion2(true);
          }}
          className="bottonSave"
        >
          {iconAwesome('faPlus')}
        </button>
      </div>
    );

  }

}

export function esNumero(numero){
  return !isNaN(numero);
}

export function esNumeroDecimal(numero){
	return !isNaN(parseFloat(numero));
}

export function validarNumeroTelefonoGt(numero){
  var res = parseInt(numero.substring(0, 4));

    if((res >= 3000) && (res <= 5999)){

        return true;

    }
    else{
        return false;
    }
}

export function esTelefono(numero){
  return /^\d{8}$/.test(numero);
}

export function limpiarTexto(texto) {

  texto = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  texto = texto.replace(/ñ/gi, 'n').replace(/[^a-zA-Z0-9 ]/g, '');

  return texto;
}

export function limpiarCaracteresEspeciales(texto) {

  texto = texto.replace(/[^a-zA-Z0-9ñÑáéíóúÁÉÍÓÚüÜ ]/g, '');

  return texto;
}

export function limpiarTildesYN(texto) {
  texto = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  texto = texto.replace(/ñ/g, 'n').replace(/Ñ/g, 'N');

  return texto;
}

export function esNit(nit) {
	
  if((nit === "cf") || (nit === "CF") || (nit === "C/F") || (nit === "C-F") || (nit === "c/f") || (nit === "c-f")){
      return true;
  }
  
  const regex = /^\d{6,10}-\d{1}$/;

    if (!regex.test(nit)) {
        return false;
    }

    const [numero, digitoVerificador] = nit.split('-');
    
    if (digitoVerificador) {
        if (!/^\d$/.test(digitoVerificador)) {
            return false;
        }
    }

    return true;
}

export function esCorreo(mail){
	return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,7})+$/.test(mail);
}