import React, { useState, useEffect } from 'react';

export interface UIWidgetProps_53 {
  widgetTitle: string;
  refreshIntervalMs?: number;
  onDataRefresh?: (timestamp: number) => void;
}

export const AnalyticsWidget_53: React.FC<UIWidgetProps_53> = ({ widgetTitle, refreshIntervalMs = 5000, onDataRefresh }) => {
  const [dataValue, setDataValue] = useState<number>(100);
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'READY'>('READY');

  useEffect(() => {
    const timer = setInterval(() => {
      const newVal = Math.floor(100 + Math.random() * 500);
      setDataValue(newVal);
      if (onDataRefresh) onDataRefresh(Date.now());
    }, refreshIntervalMs);

    return () => clearInterval(timer);
  }, [refreshIntervalMs, onDataRefresh]);

  return (
    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', margin: '8px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4 style={{ margin: 0, color: '#1e293b' }}>{widgetTitle} - Widget #{i}</h4>
        <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: 'bold' }}>{status}</span>
      </div>
      <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#0284c7', margin: '12px 0' }}>
        {dataValue.toLocaleString()} Units
      </div>
      <div style={{ fontSize: '11px', color: '#94a3b8' }}>
        Last updated: {new Date().toLocaleTimeString()}
      </div>
    </div>
  );
};
