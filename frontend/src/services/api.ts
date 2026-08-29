import { Product, Order, RevenueMetric, ServiceHealth, User } from '../types';

const AUTH_URL = 'http://localhost:3001/api/v1/auth';
const CATALOG_URL = 'http://localhost:3002/api/v1/products';
const ORDER_URL = 'http://localhost:3003/api/v1/orders';
const INVENTORY_URL = 'http://localhost:3004/api/v1/inventory';
const PAYMENT_URL = 'http://localhost:3005/api/v1/payments';
const NOTIFICATION_URL = 'http://localhost:3006/api/v1/notifications';
const ANALYTICS_URL = 'http://localhost:3007/api/v1/analytics';

export class ApiService {
  static async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const res = await fetch(`${AUTH_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Login failed');
    return json.data;
  }

  static async getProducts(search?: string, category?: string): Promise<Product[]> {
    let url = CATALOG_URL;
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url);
    const json = await res.json();
    return json.data || [];
  }

  static async createOrder(userId: string, items: Array<{ productId: string; quantity: number }>, shippingAddress: string): Promise<Order> {
    const res = await fetch(ORDER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        items,
        shippingAddress,
        paymentMethod: 'CREDIT_CARD'
      })
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error?.message || 'Order creation failed');
    return json.data;
  }

  static async getAllOrders(): Promise<Order[]> {
    const res = await fetch(ORDER_URL);
    const json = await res.json();
    return json.data || [];
  }

  static async getRevenueAnalytics(): Promise<RevenueMetric> {
    const res = await fetch(`${ANALYTICS_URL}/revenue`);
    const json = await res.json();
    return json.data;
  }

  static async getLedger(): Promise<any[]> {
    const res = await fetch(`${PAYMENT_URL}/ledger`);
    const json = await res.json();
    return json.data || [];
  }

  static async checkClusterHealth(): Promise<Record<string, ServiceHealth>> {
    const services = [
      { name: 'Auth Service', url: 'http://localhost:3001/health' },
      { name: 'Catalog Service', url: 'http://localhost:3002/health' },
      { name: 'Order Service', url: 'http://localhost:3003/health' },
      { name: 'Inventory Service', url: 'http://localhost:3004/health' },
      { name: 'Payment Service', url: 'http://localhost:3005/health' },
      { name: 'Notification Service', url: 'http://localhost:3006/health' },
      { name: 'Analytics Service', url: 'http://localhost:3007/health' }
    ];

    const result: Record<string, ServiceHealth> = {};
    for (const s of services) {
      try {
        const res = await fetch(s.url);
        const json = await res.json();
        result[s.name] = json;
      } catch {
        result[s.name] = { status: 'DOWN', service: s.name, timestamp: new Date().toISOString() };
      }
    }
    return result;
  }
}
