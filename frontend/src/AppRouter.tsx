import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/SidebarComponent';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import RawMaterialsPage from './pages/RawMaterialsPage';

const AppRouter: React.FC = () => {
  return (
    <Router>
      <div className="flex min-h-screen bg-slate-100">
        <Sidebar /> 
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/raw-materials" element={<RawMaterialsPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default AppRouter;
