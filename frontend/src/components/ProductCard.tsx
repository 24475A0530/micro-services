import React from 'react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '12px',
      border: '1px solid #e2e8f0',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      justify: 'space-between',
      padding: '20px'
    }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
            {product.categoryName}
          </span>
          <span style={{ fontSize: '12px', color: product.stockQuantity > 0 ? '#16a34a' : '#dc2626', fontWeight: 'bold' }}>
            {product.stockQuantity > 0 ? `In Stock (${product.stockQuantity})` : 'Out of Stock'}
          </span>
        </div>

        <h3 style={{ margin: '8px 0', fontSize: '18px', color: '#0f172a' }}>{product.name}</h3>
        <p style={{ fontSize: '14px', color: '#64748b', height: '40px', overflow: 'hidden' }}>{product.description}</p>
        
        <div style={{ margin: '12px 0', fontSize: '13px', color: '#94a3b8' }}>
          SKU: <code>{product.sku}</code>
        </div>
      </div>

      <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '22px', fontWeight: 'bold', color: '#0f172a' }}>${product.price.toFixed(2)}</span>
        <button
          onClick={() => onAddToCart(product)}
          disabled={product.stockQuantity <= 0}
          style={{
            background: product.stockQuantity > 0 ? '#2563eb' : '#94a3b8',
            color: '#fff',
            border: 'none',
            padding: '10px 16px',
            borderRadius: '6px',
            cursor: product.stockQuantity > 0 ? 'pointer' : 'not-allowed',
            fontWeight: 'bold'
          }}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};
