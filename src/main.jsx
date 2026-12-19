import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { runLocalDataMigration } from './services/localStorageMigration.js';

runLocalDataMigration();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
