import React, { useState, useEffect } from 'react';
import { Product, CartItem, Order } from '../types';
import { ApiService } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { CartDrawer } from '../components/CartDrawer';
import { SagaOrderTracker } from '../components/SagaOrderTracker';
import { useAuth } from '../context/AuthContext';

export const Storefront: React.FC = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadProducts();
  }, [search]);

  const loadProducts = async () => {
    try {
      const data = await ApiService.getProducts(search);
      setProducts(data);
    } catch (err) {
      console.error('Failed to load products', err);
    }
  };

  const handleAddToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  };

  const handleCheckout = async () => {
    if (!user) return;
    try {
      const items = cart.map(item => ({ productId: item.product.id, quantity: item.quantity }));
      const order = await ApiService.createOrder(user.userId, items, '742 Evergreen Terrace, Springfield');
      setActiveOrder(order);
      setCart([]);
      setIsCartOpen(false);
    } catch (err: any) {
      alert(`Checkout failed: ${err.message}`);
    }
  };

  return (
    <div style={{ padding: '32px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '28px', color: '#0f172a' }}>OmniFlex Electronics & Fashion Store</h1>
          <p style={{ margin: '4px 0 0 0', color: '#64748b' }}>Powered by 7 Independent Microservices & Saga Distributed Transactions</p>
        </div>

        <input
          type="text"
          placeholder="Search products by name or SKU..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ width: '320px', padding: '10px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
        {products.map(product => (
          <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
        ))}
      </div>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onCheckout={handleCheckout}
      />

      <SagaOrderTracker order={activeOrder} onClose={() => setActiveOrder(null)} />
    </div>
  );
};
