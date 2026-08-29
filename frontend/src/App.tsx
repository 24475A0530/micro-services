import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Storefront } from './pages/Storefront';
import { AdminDashboard } from './pages/AdminDashboard';

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<'store' | 'admin'>('store');
  const [cartCount, setCartCount] = useState(0);

  return (
    <AuthProvider>
      <div style={{ fontFamily: 'Inter, system-ui, sans-serif', background: '#f8fafc', minHeight: '100vh', margin: 0 }}>
        <Navbar
          cartCount={cartCount}
          onOpenCart={() => setActiveView('store')}
          activeView={activeView}
          setActiveView={setActiveView}
        />
        {activeView === 'store' ? <Storefront /> : <AdminDashboard />}
      </div>
    </AuthProvider>
  );
};
