import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { iconAwesome, cerrarSesion } from './FunctionAlert';
import axios from 'axios';
import { encrypt } from './FunctionAlert';
import './Styles.css';

const user = JSON.parse(localStorage.getItem('user'));

const Menu = () => {
  const [dateTime, setDateTime] = useState(new Date());
  const [sms, setSms] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setDateTime(new Date());
    }, 1000);

    const fetchEmp = async () => {
      try {
        const usernameEncrypt = encrypt(user);
        const response = await axios.post('http://localhost:3001/api/dataUser', { usernameEncrypt });
        const idEmp = response.data[0][0];
        const idPue = response.data[0][1];
        const idAre = response.data[0][8];
        
        if( idPue === 2 ){
          const response = await axios.post('http://localhost:3001/api/smsBandejaJefeInmediato', { idEmp, idPue });
          setSms(response.data);
        }else if( idAre === 2 ){
          const response = await axios.post('http://localhost:3001/api/smsBandejaAuxiliar', { idEmp, idPue });
          setSms(response.data);
        }else if( idAre === 4 ){
          const response = await axios.post('http://localhost:3001/api/smsBandejaGerente', { idEmp, idPue });
          setSms(response.data);
        }else{
          setSms(0);
        }
      } catch (err) {
        console.error('Sin Acceso');
      }
    };

    fetchEmp();
    return () => clearInterval(interval);
  }, []);

  const formatDate = (date) => {
    const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const formatTime = (date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  };

  const logOut = (e) => {
    e.preventDefault();
    cerrarSesion();
  }

  return (
    <div className="menu">
      <ul>
        <li><Link to="/dashboard">{iconAwesome('faHome')}</Link></li>
        {sms > 0 && (
          <li>
            <Link to="/bandeja">{iconAwesome('faInbox')}
              <span className="notification-badge">{sms}</span>
            </Link>
          </li>
        )}
        <li><Link to="/mantenimiento">Mantenimientos {iconAwesome('faTools')}</Link></li>
        <li><Link to="/proceso">Procesos {iconAwesome('faCogs')}</Link></li>
        <li><Link to="/reporte">Reportes {iconAwesome('faChartBar')}</Link></li>
        <li><a href="#" onClick={logOut}>Log Out {iconAwesome('faSignOutAlt')}</a></li>
        <li className="date-time">{formatDate(dateTime)} {formatTime(dateTime)}</li>
      </ul>
    </div>
  );
};

export default Menu;