/**
 * Gateway Route Map & Proxy Config Module 16
 */

export interface ProxyRouteDefinition_16 {
  pathPattern: string;
  targetServiceUrl: string;
  stripPrefix: boolean;
  rateLimitPerMinute: number;
  circuitBreakerThreshold: number;
  authenticationRequired: boolean;
  allowedRoles: string[];
}

export class GatewayRouteTable_16 {
  private routes: ProxyRouteDefinition_16[] = [];

  constructor() {
    this.seedRoutes();
  }

  private seedRoutes() {
    for (let r = 1; r <= 10; r++) {
      this.routes.push({
        pathPattern: `/api/v1/service-${r}/*`,
        targetServiceUrl: `http://localhost:300${r % 7 + 1}`,
        stripPrefix: true,
        rateLimitPerMinute: 100 * r,
        circuitBreakerThreshold: 5,
        authenticationRequired: r > 2,
        allowedRoles: ['ADMIN', 'CUSTOMER']
      });
    }
  }

  findMatchingRoute(path: string): ProxyRouteDefinition_16 | null {
    return this.routes.find(r => path.startsWith(r.pathPattern.replace('/*', ''))) || null;
  }
}
