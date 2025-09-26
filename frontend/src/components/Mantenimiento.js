import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { encrypt, createSlide } from './tools/FunctionAlert';
import logo from './img/compras.jpeg';
import Menu from './tools/Menu';

const user = JSON.parse(localStorage.getItem('user'));

function Dashboard() {
  const [slides, setSlides] = useState([]);
  const progressCircle = useRef(null);
  const progressContent = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const usernameEncrypt = encrypt(user);
        const moduleEncrypt = encrypt('3');
        const response = await axios.post('http://localhost:3001/api/slide', { usernameEncrypt, moduleEncrypt });
        setSlides(response.data);
      } catch (err) {
        console.error('Sin Acceso');
      }
    };
    fetchSlides();
  }, []);

  return (
    <div className="backgroundDashboard">
      <Menu />
      <div className="containerDashboard">
        <div className="containerGeneralData">
          <div className="centerTextDiv">
            <h1>Mantenimientos Disponibles</h1>
          </div>
          <div className="swiperCenterDiv">
            {createSlide(slides,logo,progressCircle,progressContent,navigate)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;