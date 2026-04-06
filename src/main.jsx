import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import FinanceDashboard from './pages/FinanceDashboard';
import FinanceLogin from './pages/FinanceLogin';
import { FinanceAuthProvider } from './context/FinanceAuthContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <FinanceAuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<FinanceDashboard />} />
          <Route path="/login" element={<FinanceLogin />} />
        </Routes>
      </BrowserRouter>
    </FinanceAuthProvider>
  </React.StrictMode>
);
