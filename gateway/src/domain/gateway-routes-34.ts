/**
 * Gateway Route Map & Proxy Config Module 34
 */

export interface ProxyRouteDefinition_34 {
  pathPattern: string;
  targetServiceUrl: string;
  stripPrefix: boolean;
  rateLimitPerMinute: number;
  circuitBreakerThreshold: number;
  authenticationRequired: boolean;
  allowedRoles: string[];
}

export class GatewayRouteTable_34 {
  private routes: ProxyRouteDefinition_34[] = [];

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

  findMatchingRoute(path: string): ProxyRouteDefinition_34 | null {
    return this.routes.find(r => path.startsWith(r.pathPattern.replace('/*', ''))) || null;
  }
}
