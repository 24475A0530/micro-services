import { OrderEntity } from '../models/order.model';

export class OrderRepository {
  private orders = new Map<string, OrderEntity>();

  async findById(id: string): Promise<OrderEntity | null> {
    return this.orders.get(id) || null;
  }

  async findByUserId(userId: string): Promise<OrderEntity[]> {
    return Array.from(this.orders.values()).filter(o => o.userId === userId);
  }

  async findAll(): Promise<OrderEntity[]> {
    return Array.from(this.orders.values());
  }

  async create(order: OrderEntity): Promise<OrderEntity> {
    this.orders.set(order.id, order);
    return order;
  }

  async update(id: string, updates: Partial<OrderEntity>): Promise<OrderEntity | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const updated = { ...existing, ...updates, updatedAt: Date.now() };
    this.orders.set(id, updated);
    return updated;
  }
}
