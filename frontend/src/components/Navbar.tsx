import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  activeView: 'store' | 'admin';
  setActiveView: (view: 'store' | 'admin') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ cartCount, onOpenCart, activeView, setActiveView }) => {
  const { user, switchRole } = useAuth();

  return (
    <nav style={{ background: '#111827', color: '#fff', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <h2 style={{ margin: 0, color: '#38bdf8', fontSize: '22px', fontWeight: 'bold' }}>🚀 OmniFlex Platform</h2>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setActiveView('store')}
            style={{
              background: activeView === 'store' ? '#0284c7' : 'transparent',
              color: '#fff', border: '1px solid #0284c7', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer'
            }}
          >
            Storefront
          </button>
          <button
            onClick={() => setActiveView('admin')}
            style={{
              background: activeView === 'admin' ? '#0284c7' : 'transparent',
              color: '#fff', border: '1px solid #0284c7', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer'
            }}
          >
            Admin Portal & Health
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ fontSize: '14px', background: '#1e293b', padding: '6px 12px', borderRadius: '6px' }}>
          Role: <strong style={{ color: '#fbbf24' }}>{user?.role}</strong>
          <select
            value={user?.role || UserRole.CUSTOMER}
            onChange={(e) => switchRole(e.target.value as UserRole)}
            style={{ marginLeft: '8px', background: '#0f172a', color: '#fff', border: '1px solid #334155', borderRadius: '4px' }}
          >
            <option value={UserRole.CUSTOMER}>CUSTOMER</option>
            <option value={UserRole.ADMIN}>ADMIN</option>
            <option value={UserRole.STORE_MANAGER}>STORE MANAGER</option>
          </select>
        </div>

        <button
          onClick={onOpenCart}
          style={{ background: '#10b981', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          🛒 Cart ({cartCount})
        </button>
      </div>
    </nav>
  );
};
