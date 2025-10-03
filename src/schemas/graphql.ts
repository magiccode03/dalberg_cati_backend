import { gql } from 'graphql-tag';

/**
 * GraphQL type definitions
 */
export const typeDefs = gql`
  scalar Date
  scalar JSON
  scalar Upload

  type User {
    id: ID!
    uniqueId: String!
    email: String!
    firstName: String!
    lastName: String!
    portalSlug: String!
    mobile: String!
    agency: Int
    role: Role
    profile: UserProfile
    isActive: Boolean!
    lastLoginAt: Date
    passwordChangedAt: Date!
    createdBy: User
    createdAt: Date!
    updatedAt: Date!
  }

  type UserProfile {
    id: ID!
    userId: ID!
    phone: String
    avatarUrl: String
    timezone: String!
    language: String!
    preferences: JSON
    createdAt: Date!
    updatedAt: Date!
  }

  type Role {
    id: ID!
    name: String!
    displayName: String!
    description: String
    level: Int!
    isActive: Boolean!
    features: [RoleFeature!]!
    apiAccess: [RoleApiAccess!]!
    createdAt: Date!
    updatedAt: Date!
  }

  type Feature {
    id: ID!
    name: String!
    displayName: String!
    description: String
    category: String!
    module: String!
    isActive: Boolean!
    sortOrder: Int!
    roles: [RoleFeature!]!
    pages: [PageFeature!]!
    createdAt: Date!
    updatedAt: Date!
  }

  type RoleFeature {
    id: ID!
    roleId: ID!
    featureId: ID!
    canView: Boolean!
    canCreate: Boolean!
    canUpdate: Boolean!
    canDelete: Boolean!
    canExport: Boolean!
    role: Role!
    feature: Feature!
    createdAt: Date!
    updatedAt: Date!
  }

  type Page {
    id: ID!
    name: String!
    displayName: String!
    description: String
    route: String!
    component: String!
    layout: String!
    isPublic: Boolean!
    isActive: Boolean!
    requiresAuth: Boolean!
    sortOrder: Int!
    parentPage: Page
    subPages: [Page!]!
    features: [PageFeature!]!
    createdAt: Date!
    updatedAt: Date!
  }

  type PageFeature {
    id: ID!
    pageId: ID!
    featureId: ID!
    isRequired: Boolean!
    page: Page!
    feature: Feature!
    createdAt: Date!
  }

  type ApiEndpoint {
    id: ID!
    name: String!
    displayName: String!
    description: String
    method: ApiMethod!
    path: String!
    category: String!
    isActive: Boolean!
    rateLimitPerMinute: Int!
    requiresAuth: Boolean!
    roles: [RoleApiAccess!]!
    createdAt: Date!
    updatedAt: Date!
  }

  enum ApiMethod {
    GET
    POST
    PUT
    PATCH
    DELETE
  }

  type RoleApiAccess {
    id: ID!
    roleId: ID!
    apiEndpointId: ID!
    canAccess: Boolean!
    rateLimitPerMinute: Int
    role: Role!
    apiEndpoint: ApiEndpoint!
    createdAt: Date!
    updatedAt: Date!
  }

  type ApiUsageLog {
    id: ID!
    userId: ID!
    apiEndpointId: ID!
    method: String!
    path: String!
    ipAddress: String
    userAgent: String
    requestBody: JSON
    responseStatus: Int
    responseTimeMs: Int
    user: User!
    apiEndpoint: ApiEndpoint!
    createdAt: Date!
  }

  type AuthPayload {
    token: String!
    refreshToken: String!
    user: User!
  }

  type File {
    id: ID!
    filename: String!
    originalName: String!
    mimetype: String!
    size: Int!
    category: String
    description: String
    tags: [String!]
    uploadedBy: User!
    uploadedAt: Date!
    url: String!
  }

  type AnalyticsMetric {
    name: String!
    value: Float!
    label: String
    timestamp: Date
  }

  type AnalyticsDimension {
    name: String!
    value: String!
    count: Int!
  }

  type AnalyticsData {
    metrics: [AnalyticsMetric!]!
    dimensions: [AnalyticsDimension!]
    timestamp: Date!
  }

  type Dashboard {
    id: ID!
    name: String!
    description: String
    widgets: [DashboardWidget!]!
    isPublic: Boolean!
    createdBy: User!
    createdAt: Date!
    updatedAt: Date!
  }

  type DashboardWidget {
    id: ID!
    type: WidgetType!
    title: String!
    query: JSON!
    position: WidgetPosition!
    config: JSON
  }

  type WidgetPosition {
    x: Int!
    y: Int!
    width: Int!
    height: Int!
  }

  enum WidgetType {
    CHART
    TABLE
    METRIC
    GAUGE
  }

  input AnalyticsQuery {
    startDate: Date!
    endDate: Date!
    metrics: [String!]!
    dimensions: [String!]
    filters: JSON
    groupBy: [String!]
    orderBy: String
    limit: Int
  }

  input UserInput {
    uniqueId: String!
    email: String!
    password: String!
    firstName: String!
    lastName: String!
    portalSlug: String!
    roleId: ID!
    mobile: String!
    agency: Int
  }

  input UserUpdateInput {
    email: String
    firstName: String
    lastName: String
    portalSlug: String
    roleId: ID
    mobile: String
    agency: Int
    isActive: Boolean
  }

  input UserProfileInput {
    phone: String
    avatarUrl: String
    timezone: String
    language: String
    preferences: JSON
  }

  input RoleInput {
    name: String!
    displayName: String!
    description: String
    level: Int!
    isActive: Boolean
  }

  input FeatureInput {
    name: String!
    displayName: String!
    description: String
    category: String!
    module: String!
    isActive: Boolean
    sortOrder: Int
  }

  input PageInput {
    name: String!
    displayName: String!
    description: String
    route: String!
    component: String!
    layout: String
    isPublic: Boolean
    isActive: Boolean
    requiresAuth: Boolean
    sortOrder: Int
    parentPageId: ID
  }

  input ApiEndpointInput {
    name: String!
    displayName: String!
    description: String
    method: ApiMethod!
    path: String!
    category: String!
    isActive: Boolean
    rateLimitPerMinute: Int
    requiresAuth: Boolean
  }

  input RoleFeatureInput {
    roleId: ID!
    featureId: ID!
    canView: Boolean
    canCreate: Boolean
    canUpdate: Boolean
    canDelete: Boolean
    canExport: Boolean
  }

  input RoleApiAccessInput {
    roleId: ID!
    apiEndpointId: ID!
    canAccess: Boolean
    rateLimitPerMinute: Int
  }

  input PageFeatureInput {
    pageId: ID!
    featureId: ID!
    isRequired: Boolean
  }

  input LoginInput {
    uniqueId: String!
    password: String!
  }

  input FileUploadInput {
    category: String
    description: String
    tags: [String!]
  }

  input DashboardInput {
    name: String!
    description: String
    widgets: [DashboardWidgetInput!]!
    isPublic: Boolean
  }

  input DashboardWidgetInput {
    type: WidgetType!
    title: String!
    query: AnalyticsQuery!
    position: WidgetPositionInput!
    config: JSON
  }

  input WidgetPositionInput {
    x: Int!
    y: Int!
    width: Int!
    height: Int!
  }

  type Query {
    # Authentication queries
    me: User

    # User Management queries
    users(
      roleId: ID
      isActive: Boolean
      search: String
      page: Int
      limit: Int
      sortBy: String
      sortOrder: String
    ): [User!]!
    user(id: ID!): User

    # Role Management queries
    roles(isActive: Boolean): [Role!]!
    role(id: ID!): Role

    # Feature Management queries
    features(
      category: String
      module: String
      isActive: Boolean
    ): [Feature!]!
    feature(id: ID!): Feature

    # Page Management queries
    pages(
      isActive: Boolean
      isPublic: Boolean
      requiresAuth: Boolean
    ): [Page!]!
    page(id: ID!): Page

    # API Management queries
    apiEndpoints(
      method: ApiMethod
      category: String
      isActive: Boolean
    ): [ApiEndpoint!]!
    apiEndpoint(id: ID!): ApiEndpoint
    apiUsageLogs(
      userId: ID
      apiEndpointId: ID
      dateFrom: Date
      dateTo: Date
      page: Int
      limit: Int
    ): [ApiUsageLog!]!

    # File queries
    files(
      query: String
      category: String
      mimetype: String
      tags: [String!]
      uploadedBy: ID
      dateFrom: Date
      dateTo: Date
      sortBy: String
      sortOrder: String
      page: Int
      limit: Int
    ): [File!]!
    file(id: ID!): File

    # Analytics queries
    analytics(query: AnalyticsQuery!): AnalyticsData!
    realtimeAnalytics(
      metrics: [String!]!
      dimensions: [String!]
      filters: JSON
      updateInterval: Int
    ): [AnalyticsData!]!

    # Dashboard queries
    dashboards: [Dashboard!]!
    dashboard(id: ID!): Dashboard
    publicDashboards: [Dashboard!]!

    # Health check
    health: HealthStatus!
  }

  type Mutation {
    # Authentication mutations
    register(input: UserInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    refreshToken(refreshToken: String!): AuthPayload!
    logout: Boolean!
    changePassword(currentPassword: String!, newPassword: String!): Boolean!
    resetPassword(email: String!): Boolean!
    confirmPasswordReset(token: String!, password: String!): Boolean!

    # User Management mutations
    createUser(input: UserInput!): User!
    updateUser(id: ID!, input: UserUpdateInput!): User!
    deleteUser(id: ID!): Boolean!
    updateUserProfile(input: UserProfileInput!): UserProfile!
    activateUser(id: ID!): Boolean!
    deactivateUser(id: ID!): Boolean!

    # Role Management mutations
    createRole(input: RoleInput!): Role!
    updateRole(id: ID!, input: RoleInput!): Role!
    deleteRole(id: ID!): Boolean!
    assignRoleFeature(input: RoleFeatureInput!): RoleFeature!
    updateRoleFeature(id: ID!, input: RoleFeatureInput!): RoleFeature!
    removeRoleFeature(id: ID!): Boolean!

    # Feature Management mutations
    createFeature(input: FeatureInput!): Feature!
    updateFeature(id: ID!, input: FeatureInput!): Feature!
    deleteFeature(id: ID!): Boolean!

    # Page Management mutations
    createPage(input: PageInput!): Page!
    updatePage(id: ID!, input: PageInput!): Page!
    deletePage(id: ID!): Boolean!
    assignPageFeature(input: PageFeatureInput!): PageFeature!
    updatePageFeature(id: ID!, input: PageFeatureInput!): PageFeature!
    removePageFeature(id: ID!): Boolean!

    # API Management mutations
    createApiEndpoint(input: ApiEndpointInput!): ApiEndpoint!
    updateApiEndpoint(id: ID!, input: ApiEndpointInput!): ApiEndpoint!
    deleteApiEndpoint(id: ID!): Boolean!
    assignRoleApiAccess(input: RoleApiAccessInput!): RoleApiAccess!
    updateRoleApiAccess(id: ID!, input: RoleApiAccessInput!): RoleApiAccess!
    removeRoleApiAccess(id: ID!): Boolean!

    # File mutations
    uploadFile(file: Upload!, input: FileUploadInput): File!
    uploadFiles(files: [Upload!]!, input: FileUploadInput): [File!]!
    updateFile(id: ID!, input: FileUploadInput!): File!
    deleteFile(id: ID!): Boolean!
    deleteFiles(ids: [ID!]!): Boolean!

    # Dashboard mutations
    createDashboard(input: DashboardInput!): Dashboard!
    updateDashboard(id: ID!, input: DashboardInput!): Dashboard!
    deleteDashboard(id: ID!): Boolean!
    shareDashboard(id: ID!, emails: [String!]!): Boolean!

    # Data export
    exportData(query: AnalyticsQuery!, format: String!): String!
  }

  type Subscription {
    # Real-time subscriptions
    analyticsUpdated(
      metrics: [String!]!
      dimensions: [String!]
      filters: JSON
    ): AnalyticsData!
    
    fileUploaded: File!
    userActivity: UserActivity!
  }

  type UserActivity {
    userId: ID!
    action: String!
    timestamp: Date!
    metadata: JSON
  }

  type HealthStatus {
    status: String!
    timestamp: Date!
    databases: DatabaseHealth!
    uptime: Float!
    version: String!
  }

  type DatabaseHealth {
    mysql: Boolean!
    clickhouse: Boolean!
    valkey: Boolean!
    overall: Boolean!
  }
`;

/**
 * GraphQL resolvers
 */
export const resolvers = {
  Date: {
    serialize: (date: Date) => date.toISOString(),
    parseValue: (value: string) => new Date(value),
    parseLiteral: (ast: any) => new Date(ast.value),
  },
  JSON: {
    serialize: (value: any) => value,
    parseValue: (value: any) => value,
    parseLiteral: (ast: any) => ast.value,
  },
};
