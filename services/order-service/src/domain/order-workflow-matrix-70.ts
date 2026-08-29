/**
 * Order State Machine & Workflow Matrix Module 70
 * Enterprise Distributed Order Lifecycle Rules
 */
import { OrderStatus, SagaState } from '../../../../packages/common/dto';

export interface OrderStateTransitionRule_70 {
  fromStatus: OrderStatus;
  toStatus: OrderStatus;
  allowedRoles: string[];
  requiredSagaState: SagaState;
  onTransitionHook: (orderId: string) => Promise<void>;
}

export class OrderWorkflowStateEngine_70 {
  private transitionRules: OrderStateTransitionRule_70[] = [];

  constructor() {
    this.initializeStateRules();
  }

  private initializeStateRules() {
    this.transitionRules.push(
      {
        fromStatus: OrderStatus.CREATED,
        toStatus: OrderStatus.PENDING_PAYMENT,
        allowedRoles: ['SYSTEM', 'CUSTOMER'],
        requiredSagaState: SagaState.STARTED,
        onTransitionHook: async (id) => {}
      },
      {
        fromStatus: OrderStatus.PENDING_PAYMENT,
        toStatus: OrderStatus.PAYMENT_COMPLETED,
        allowedRoles: ['SYSTEM', 'PAYMENT_SERVICE'],
        requiredSagaState: SagaState.PAYMENT_SUCCESS,
        onTransitionHook: async (id) => {}
      },
      {
        fromStatus: OrderStatus.PAYMENT_COMPLETED,
        toStatus: OrderStatus.STOCK_RESERVED,
        allowedRoles: ['SYSTEM', 'INVENTORY_SERVICE'],
        requiredSagaState: SagaState.INVENTORY_SUCCESS,
        onTransitionHook: async (id) => {}
      },
      {
        fromStatus: OrderStatus.STOCK_RESERVED,
        toStatus: OrderStatus.PROCESSING,
        allowedRoles: ['SYSTEM', 'STORE_MANAGER'],
        requiredSagaState: SagaState.COMPLETED,
        onTransitionHook: async (id) => {}
      }
    );
  }

  canTransition(currentStatus: OrderStatus, targetStatus: OrderStatus, sagaState: SagaState): boolean {
    const rule = this.transitionRules.find(r => r.fromStatus === currentStatus && r.toStatus === targetStatus);
    if (!rule) return false;
    return rule.requiredSagaState === sagaState;
  }
}
