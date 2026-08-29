import React, { useState, useEffect } from 'react';
import { ApiService } from '../services/api';
import { Order, RevenueMetric, ServiceHealth } from '../types';

export const AdminDashboard: React.FC = () => {
  const [revenue, setRevenue] = useState<RevenueMetric | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ledger, setLedger] = useState<any[]>([]);
  const [clusterHealth, setClusterHealth] = useState<Record<string, ServiceHealth>>({});

  useEffect(() => {
    loadDashboardData();
    const timer = setInterval(loadDashboardData, 10000); // refresh every 10s
    return () => clearInterval(timer);
  }, []);

  const loadDashboardData = async () => {
    try {
      const [revData, orderData, ledgerData, healthData] = await Promise.all([
        ApiService.getRevenueAnalytics(),
        ApiService.getAllOrders(),
        ApiService.getLedger(),
        ApiService.checkClusterHealth()
      ]);
      setRevenue(revData);
      setOrders(orderData);
      setLedger(ledgerData);
      setClusterHealth(healthData);
    } catch (err) {
      console.error('Dashboard load error', err);
    }
  };

  return (
    <div style={{ padding: '32px', maxWidth: '1300px', margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 8px 0', fontSize: '28px', color: '#0f172a' }}>Operator & Admin Control Center</h1>
      <p style={{ color: '#64748b', marginBottom: '32px' }}>Real-time telemetry, cluster health, ledger entries, and analytics aggregation</p>

      {/* Health Grid */}
      <h2 style={{ fontSize: '18px', color: '#1e293b', marginBottom: '16px' }}>⚡ Microservices Cluster Status</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {Object.entries(clusterHealth).map(([serviceName, health]) => {
          const isUp = health.status === 'UP';
          return (
            <div key={serviceName} style={{
              background: '#fff', border: `1px solid ${isUp ? '#86efac' : '#fca5a5'}`,
              borderRadius: '8px', padding: '16px', borderLeft: `6px solid ${isUp ? '#16a34a' : '#dc2626'}`
            }}>
              <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#0f172a' }}>{serviceName}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: isUp ? '#16a34a' : '#dc2626' }} />
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: isUp ? '#16a34a' : '#dc2626' }}>{health.status}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
        <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#475569' }}>Total Revenue (Analytics Service)</h3>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#0284c7' }}>
            ${revenue?.total ? revenue.total.toLocaleString() : '0.00'}
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>Average per day: ${revenue?.average?.toFixed(2) || '0.00'}</div>
        </div>

        <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#475569' }}>Total Orders Processed</h3>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#16a34a' }}>
            {orders.length}
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>Saga State Machine Active</div>
        </div>
      </div>

      {/* Double-Entry Ledger Table */}
      <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '32px' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#0f172a' }}>Double-Entry Accounting Ledger (Payment Service)</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
              <th style={{ padding: '12px' }}>Entry ID</th>
              <th style={{ padding: '12px' }}>Transaction ID</th>
              <th style={{ padding: '12px' }}>Account Type</th>
              <th style={{ padding: '12px' }}>Type</th>
              <th style={{ padding: '12px' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {ledger.slice(-5).map(entry => (
              <tr key={entry.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px' }}><code>{entry.id}</code></td>
                <td style={{ padding: '12px' }}><code>{entry.transactionId}</code></td>
                <td style={{ padding: '12px', fontWeight: 'bold' }}>{entry.accountType}</td>
                <td style={{ padding: '12px', color: entry.entryType === 'DEBIT' ? '#2563eb' : '#16a34a', fontWeight: 'bold' }}>{entry.entryType}</td>
                <td style={{ padding: '12px', fontWeight: 'bold' }}>${entry.amount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
