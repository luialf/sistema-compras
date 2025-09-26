import React, { useState } from 'react';
import axios from 'axios';
import { encrypt, iconAwesome, redirectionRoutes } from './tools/FunctionAlert';
import './tools/Styles.css';

function Login({ setUser }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [errorUsuario, setErrorUsuario] = useState('');
  const [errorPassword, setErrorPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if( username === ""){
      setErrorUsuario('Debe llenar el campo de usuario');
    }else if( password === "" ){
      setErrorPassword('Debe llenar el campo de contraseña');
      setErrorUsuario('');
    }else{
      setErrorPassword('');

      const usernameEncrypt = encrypt(username);
      const passwordEncrypt = encrypt(password);

      try {
        const response = await axios.post('http://localhost:3001/api/login', { usernameEncrypt, passwordEncrypt });
        localStorage.setItem('user', JSON.stringify(username));
        setUser(response.data);
        redirectionRoutes('/dashboard');
      } catch (err) {
        setError('Credenciales Invalidas');
      }

    }
    
  };

  return (
    <div className='backgroundLogin'>
      <div className="login-container">
        <div className="container">
          <h2>Login</h2>
          <form onSubmit={handleSubmit}>
              <div>
                <label>Usuario:</label>
                <div className="input-container">
                  {iconAwesome('faUser')}
                  <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>
              </div>
              {errorUsuario && 
                <div className="typeError">
                  <p className="error">{errorUsuario}</p>
                </div>}
              <div>
                <label>Contraseña:</label>
                <div className="input-container">
                  {iconAwesome('faLock')}
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
              </div>
              {errorPassword && 
                <div className="typeError">
                  <p className="error">{errorPassword}</p>
                </div>}
              <button type="submit">Login</button>
              {error && 
                <div className="typeError">
                  <p className="error">{error} {iconAwesome('faExclamationTriangle')}</p>
                </div>}
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;