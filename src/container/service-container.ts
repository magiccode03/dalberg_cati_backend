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
import { InterviewDetailService } from '@/services/interview-detail.service';
import { InterviewDetailRepository } from '@/repositories/interview-detail.repository';
import { InterviewDetailController } from '@/controllers/analytics/interview-detail.controller';
import { MasterACService } from '@/services/master-ac.service';
import { MasterACRepository } from '@/repositories/master-ac.repository';
import { MasterACController } from '@/controllers/analytics/master-ac.controller';
import { MasterACCasteService } from '@/services/master-ac-caste.service';
import { MasterACCasteRepository } from '@/repositories/master-ac-caste.repository';
import { MasterACCasteController } from '@/controllers/analytics/master-ac-caste.controller';
import { MasterPollingStationService } from '@/services/master-polling-station.service';
import { MasterPollingStationRepository } from '@/repositories/master-polling-station.repository';
import { MasterPollingStationController } from '@/controllers/analytics/master-polling-station.controller';
import { GPSMapService } from '@/services/gps-map.service';
import { GPSMapRepository } from '@/repositories/gps-map.repository';
import { GPSMapController } from '@/controllers/analytics/gps-map.controller';
import { MasterACIndexService } from '@/services/master-ac-index.service';
import { MasterACIndexRepository } from '@/repositories/master-ac-index.repository';
import { MasterACIndexController } from '@/controllers/analytics/master-ac-index.controller';

// Team Registration imports
import { TeamRegistrationService } from '@/services/team-registration.service';
import { TeamRegistrationRepository } from '@/repositories/team-registration.repository';
import { TeamRegistrationController } from '@/controllers/analytics/team-registration.controller';

// Master Polling Station Dynamic imports
import { MasterPollingStationDynamicService } from '@/services/master-polling-station-dynamic.service';
import { MasterPollingStationDynamicRepository } from '@/repositories/master-polling-station-dynamic.repository';
import { MasterPollingStationDynamicController } from '@/controllers/analytics/master-polling-station-dynamic.controller';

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

// Interview Detail Services
container.registerSingleton('InterviewDetailRepository', () => new InterviewDetailRepository());
container.registerSingleton('InterviewDetailService', () => new InterviewDetailService(container.get('InterviewDetailRepository')));
container.registerSingleton('InterviewDetailController', () => new InterviewDetailController());

// Master AC Services
container.registerSingleton('MasterACRepository', () => new MasterACRepository());
container.registerSingleton('MasterACService', () => new MasterACService());
container.registerSingleton('MasterACController', () => new MasterACController());

// Master AC Caste Services
container.registerSingleton('MasterACCasteRepository', () => new MasterACCasteRepository());
container.registerSingleton('MasterACCasteService', () => new MasterACCasteService(container.get('MasterACCasteRepository')));
container.registerSingleton('MasterACCasteController', () => new MasterACCasteController());

// Master Polling Station Services
container.registerSingleton('MasterPollingStationRepository', () => new MasterPollingStationRepository());
container.registerSingleton('MasterPollingStationService', () => new MasterPollingStationService(container.get('MasterPollingStationRepository')));
container.registerSingleton('MasterPollingStationController', () => new MasterPollingStationController());

// GPS Map Services
container.registerSingleton('GPSMapRepository', () => new GPSMapRepository());
container.registerSingleton('GPSMapService', () => new GPSMapService(container.get('GPSMapRepository')));
container.registerSingleton('GPSMapController', () => new GPSMapController());

// Master AC Index Services
container.registerSingleton('MasterACIndexRepository', () => new MasterACIndexRepository());
container.registerSingleton('MasterACIndexService', () => new MasterACIndexService(container.get('MasterACIndexRepository')));
container.registerSingleton('MasterACIndexController', () => new MasterACIndexController(container.get('MasterACIndexService')));

// Team Registration Services
container.registerSingleton('TeamRegistrationRepository', () => new TeamRegistrationRepository());
container.registerSingleton('TeamRegistrationService', () => new TeamRegistrationService(container.get('TeamRegistrationRepository')));
container.registerSingleton('TeamRegistrationController', () => new TeamRegistrationController(container.get('TeamRegistrationService')));

// Master Polling Station Dynamic Services
container.registerSingleton('MasterPollingStationDynamicRepository', () => new MasterPollingStationDynamicRepository());
container.registerSingleton('MasterPollingStationDynamicService', () => new MasterPollingStationDynamicService(container.get('MasterPollingStationDynamicRepository')));
container.registerSingleton('MasterPollingStationDynamicController', () => new MasterPollingStationDynamicController(container.get('MasterPollingStationDynamicService')));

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

export const getInterviewDetailService = (): InterviewDetailService => container.get<InterviewDetailService>('InterviewDetailService');
export const getInterviewDetailRepository = (): InterviewDetailRepository => container.get<InterviewDetailRepository>('InterviewDetailRepository');
export const getInterviewDetailController = (): InterviewDetailController => container.get<InterviewDetailController>('InterviewDetailController');

export const getMasterACService = (): MasterACService => container.get<MasterACService>('MasterACService');
export const getMasterACRepository = (): MasterACRepository => container.get<MasterACRepository>('MasterACRepository');
export const getMasterACController = (): MasterACController => container.get<MasterACController>('MasterACController');

export const getMasterACCasteService = (): MasterACCasteService => container.get<MasterACCasteService>('MasterACCasteService');
export const getMasterACCasteRepository = (): MasterACCasteRepository => container.get<MasterACCasteRepository>('MasterACCasteRepository');
export const getMasterACCasteController = (): MasterACCasteController => container.get<MasterACCasteController>('MasterACCasteController');

export const getMasterPollingStationService = (): MasterPollingStationService => container.get<MasterPollingStationService>('MasterPollingStationService');
export const getMasterPollingStationRepository = (): MasterPollingStationRepository => container.get<MasterPollingStationRepository>('MasterPollingStationRepository');
export const getMasterPollingStationController = (): MasterPollingStationController => container.get<MasterPollingStationController>('MasterPollingStationController');

export const getGPSMapService = (): GPSMapService => container.get<GPSMapService>('GPSMapService');
export const getGPSMapRepository = (): GPSMapRepository => container.get<GPSMapRepository>('GPSMapRepository');
export const getGPSMapController = (): GPSMapController => container.get<GPSMapController>('GPSMapController');

export const getMasterACIndexService = (): MasterACIndexService => container.get<MasterACIndexService>('MasterACIndexService');
export const getMasterACIndexRepository = (): MasterACIndexRepository => container.get<MasterACIndexRepository>('MasterACIndexRepository');
export const getMasterACIndexController = (): MasterACIndexController => container.get<MasterACIndexController>('MasterACIndexController');

export const getTeamRegistrationService = (): TeamRegistrationService => container.get<TeamRegistrationService>('TeamRegistrationService');
export const getTeamRegistrationRepository = (): TeamRegistrationRepository => container.get<TeamRegistrationRepository>('TeamRegistrationRepository');
export const getTeamRegistrationController = (): TeamRegistrationController => container.get<TeamRegistrationController>('TeamRegistrationController');

export const getMasterPollingStationDynamicService = (): MasterPollingStationDynamicService => container.get<MasterPollingStationDynamicService>('MasterPollingStationDynamicService');
export const getMasterPollingStationDynamicRepository = (): MasterPollingStationDynamicRepository => container.get<MasterPollingStationDynamicRepository>('MasterPollingStationDynamicRepository');
export const getMasterPollingStationDynamicController = (): MasterPollingStationDynamicController => container.get<MasterPollingStationDynamicController>('MasterPollingStationDynamicController');

export const getAuthService = (): AuthService => container.get<AuthService>('AuthService');
export const getUserService = (): UserService => container.get<UserService>('UserService');
export const getRoleService = (): RoleService => container.get<RoleService>('RoleService');
export const getJWTService = (): JWTService => container.get<JWTService>('JWTService');
export const getUserRepository = (): UserRepository => container.get<UserRepository>('UserRepository');
export const getRoleRepository = (): RoleRepository => container.get<RoleRepository>('RoleRepository');
