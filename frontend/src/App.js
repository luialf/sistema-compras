import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Mantenimiento from './components/Mantenimiento';
import Bandeja from './components/Bandeja';
import Usuario from './components/Usuario';
import Permiso from './components/Permiso';
import Empleado from './components/Empleado';
import Opcion from './components/Opcion';
import Puesto from './components/Puesto';
import Area from './components/Area';
import Proveedor from './components/Proveedor';
import Producto from './components/Producto';
import Proceso from './components/Proceso';
import Solicitud from './components/Solicitud';
import Aprobarsol from './components/Aprobarsol';
import Cotizacion from './components/Cotizacion';
import Aprobarger from './components/Aprobarger';
import Ordencompra from './components/Ordencompra';
import Finalizarsol from './components/Finalizarsol';
import Procesosol from './components/Procesosol';
import Solicitudant from './components/Solicitudant';
import Reporte from './components/Reporte';
import Rptempleado from './components/Rptempleado';
import Rptusuario from './components/Rptusuario';
import Rptacceso from './components/Rptacceso';
import Rptproducto from './components/Rptproducto';
import Rptprove from './components/Rptprove';
import Rptsolcomp from './components/Rptsolcomp';
import Rpttopprov from './components/Rpttopprov';
import Rptmaestro from './components/Rptmaestro';
import MisSolicitudes from './components/misSolicitudes';



function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login setUser={setUser} />} />
        <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/mantenimiento" element={user ? <Mantenimiento /> : <Navigate to="/login" />} />
        <Route path="/bandeja" element={user ? <Bandeja /> : <Navigate to="/login" />} />
        <Route path="/usuario" element={user ? <Usuario /> : <Navigate to="/login" />} />
        <Route path="/permiso" element={user ? <Permiso /> : <Navigate to="/login" />} />
        <Route path="/empleado" element={user ? <Empleado /> : <Navigate to="/login" />} />
        <Route path="/puesto" element={user ? <Puesto /> : <Navigate to="/login" />} />
        <Route path="/area" element={user ? <Area /> : <Navigate to="/login" />} />
        <Route path="/opcion" element={user ? <Opcion /> : <Navigate to="/login" />} />
        <Route path="/proveedor" element={user ? <Proveedor /> : <Navigate to="/login" />} />
        <Route path="/producto" element={user ? <Producto /> : <Navigate to="/login" />} />
        <Route path="/proceso" element={user ? <Proceso /> : <Navigate to="/login" />} />
        <Route path="/solicitud" element={user ? <Solicitud /> : <Navigate to="/login" />} />
        <Route path="/aprobarsol/:id" element={user ? <Aprobarsol /> : <Navigate to="/login" />} />
        <Route path="/cotizacion/:id" element={user ? <Cotizacion /> : <Navigate to="/login" />} />
        <Route path="/aprobarger/:id" element={user ? <Aprobarger /> : <Navigate to="/login" />} />
        <Route path="/ordencompra/:id" element={user ? <Ordencompra /> : <Navigate to="/login" />} />
        <Route path="/finalizarsol" element={user ? <Finalizarsol /> : <Navigate to="/login" />} />
        <Route path="/procesosol" element={user ? <Procesosol /> : <Navigate to="/login" />} />
        <Route path="/solicitudant" element={user ? <Solicitudant /> : <Navigate to="/login" />} />
        <Route path="/reporte" element={user ? <Reporte /> : <Navigate to="/login" />} />
        <Route path="/rptempleado" element={user ? <Rptempleado /> : <Navigate to="/login" />} />
        <Route path="/rptusuario" element={user ? <Rptusuario /> : <Navigate to="/login" />} />
        <Route path="/rptacceso" element={user ? <Rptacceso /> : <Navigate to="/login" />} />
        <Route path="/rptproducto" element={user ? <Rptproducto /> : <Navigate to="/login" />} />
        <Route path="/rptprove" element={user ? <Rptprove /> : <Navigate to="/login" />} />
        <Route path="/rptsolcomp" element={user ? <Rptsolcomp /> : <Navigate to="/login" />} />
        <Route path="/rpttopprov" element={user ? <Rpttopprov /> : <Navigate to="/login" />} />
        <Route path="/rptmaestro" element={user ? <Rptmaestro /> : <Navigate to="/login" />} />
        <Route path="/mis-solicitudes" element={<MisSolicitudes />} />
        <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} />} />
      </Routes>
    </Router>
  );
}

export default App;

