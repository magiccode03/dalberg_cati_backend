/**
 * Service Container (Dependency Injection)
 * PRIMARY USED IN PMT DASHBOARD - Simple dependency injection container
 */

import { AnalyticsService } from '@/services/analytics.service';
import { AnalyticsRepository } from '@/repositories/analytics.repository';
import { AuthService } from '@/services/auth.service';
import { UserService } from '@/services/user.service';
import { RoleService } from '@/services/role.service';
import { JWTService } from '@/services/jwt.service';
import { UserRepository } from '@/repositories/user.repository';
import { RoleRepository } from '@/repositories/role.repository';

/**
 * Simple service container for dependency injection
 */
export class ServiceContainer {
  private services: Map<string, any> = new Map();
  private singletons: Map<string, any> = new Map();

  /**
   * Register a service as a singleton
   */
  public registerSingleton<T>(name: string, factory: () => T): void {
    this.services.set(name, { factory, singleton: true });
  }

  /**
   * Register a service as a transient (new instance each time)
   */
  public registerTransient<T>(name: string, factory: () => T): void {
    this.services.set(name, { factory, singleton: false });
  }

  /**
   * Get a service instance
   */
  public get<T>(name: string): T {
    const service = this.services.get(name);
    
    if (!service) {
      throw new Error(`Service '${name}' not registered`);
    }

    if (service.singleton) {
      if (!this.singletons.has(name)) {
        this.singletons.set(name, service.factory());
      }
      return this.singletons.get(name);
    } else {
      return service.factory();
    }
  }

  /**
   * Check if a service is registered
   */
  public has(name: string): boolean {
    return this.services.has(name);
  }

  /**
   * Clear all services (useful for testing)
   */
  public clear(): void {
    this.services.clear();
    this.singletons.clear();
  }
}

// Create and configure the global service container
export const container = new ServiceContainer();

// Register services
container.registerSingleton('AnalyticsRepository', () => new AnalyticsRepository());
container.registerSingleton('AnalyticsService', () => new AnalyticsService());

// Auth and User Management Services
container.registerSingleton('JWTService', () => new JWTService());
container.registerSingleton('UserRepository', () => new UserRepository());
container.registerSingleton('RoleRepository', () => new RoleRepository());
container.registerSingleton('AuthService', () => new AuthService());
container.registerSingleton('UserService', () => new UserService());
container.registerSingleton('RoleService', () => new RoleService());

// Export convenience methods
export const getAnalyticsService = (): AnalyticsService => container.get<AnalyticsService>('AnalyticsService');
export const getAnalyticsRepository = (): AnalyticsRepository => container.get<AnalyticsRepository>('AnalyticsRepository');

export const getAuthService = (): AuthService => container.get<AuthService>('AuthService');
export const getUserService = (): UserService => container.get<UserService>('UserService');
export const getRoleService = (): RoleService => container.get<RoleService>('RoleService');
export const getJWTService = (): JWTService => container.get<JWTService>('JWTService');
export const getUserRepository = (): UserRepository => container.get<UserRepository>('UserRepository');
export const getRoleRepository = (): RoleRepository => container.get<RoleRepository>('RoleRepository');
