import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <div className="safety-banner" role="note">
      Outil de simulation / formation. En cas de crise réelle, appelez le <a href="tel:15">15</a> / <a href="tel:112">112</a>.
    </div>
    <App />
  </React.StrictMode>
);
