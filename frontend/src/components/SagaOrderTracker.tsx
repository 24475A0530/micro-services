import React from 'react';
import { Order } from '../types';

interface SagaTrackerProps {
  order: Order | null;
  onClose: () => void;
}

export const SagaOrderTracker: React.FC<SagaTrackerProps> = ({ order, onClose }) => {
  if (!order) return null;

  const steps = [
    { title: 'Order Created', state: 'STARTED', desc: 'Order service registered payload' },
    { title: 'Payment Processing', state: 'PAYMENT_PENDING', desc: 'Double-entry ledger entry generated' },
    { title: 'Stock Reservation', state: 'INVENTORY_PENDING', desc: 'Warehouse lock reservation confirmed' },
    { title: 'Saga Completed', state: 'COMPLETED', desc: 'Distributed transaction completed' }
  ];

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
    }}>
      <div style={{ background: '#fff', padding: '32px', borderRadius: '12px', width: '550px', maxWidth: '90%' }}>
        <h3 style={{ margin: '0 0 16px 0', color: '#0f172a' }}>⚡ Saga Pattern Execution Live Tracker</h3>
        <p style={{ fontSize: '14px', color: '#475569' }}>
          Order ID: <strong>{order.id}</strong> | Total: <strong>${order.totalAmount.toFixed(2)}</strong>
        </p>

        <div style={{ margin: '24px 0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {steps.map((step, idx) => {
            const isFinished = order.sagaState === 'COMPLETED' || idx <= 2;
            return (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '50%',
                  background: isFinished ? '#16a34a' : '#cbd5e1', color: '#fff',
                  display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold'
                }}>
                  {isFinished ? '✓' : idx + 1}
                </div>
                <div>
                  <div style={{ fontWeight: 'bold', color: '#1e293b' }}>{step.title}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{step.desc}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '6px', fontSize: '12px', marginBottom: '20px' }}>
          Transaction ID: <code>{order.transactionId || 'Processing...'}</code><br/>
          Reservation ID: <code>{order.reservationId || 'Processing...'}</code>
        </div>

        <button
          onClick={onClose}
          style={{ width: '100%', background: '#0f172a', color: '#fff', border: 'none', padding: '12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Close Tracker
        </button>
      </div>
    </div>
  );
};
