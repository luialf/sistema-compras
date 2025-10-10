// frontend/src/components/Mantenimiento.js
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
        const moduleEncrypt = encrypt('3'); // módulo de Mantenimientos
        const response = await axios.post('http://localhost:3001/api/slide', {
          usernameEncrypt,
          moduleEncrypt,
        });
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

          {/* Carrusel */}
          <div className="swiperCenterDiv">
            {createSlide(slides, logo, progressCircle, progressContent, navigate)}
          </div>

          {/* Botón NUEVO: fuera del carrusel */}
          <div
            className="mt-4 flex justify-end"
            style={{ position: 'relative', zIndex: 10 }}
          >
            <button
              type="button"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded"
              onClick={() => navigate('/mis-solicitudes')}
            >
              Mis Solicitudes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
