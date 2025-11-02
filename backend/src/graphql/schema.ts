/**
 * GraphQL Schema for Developer Tools and API Management
 * Defines the GraphQL type definitions and resolvers
 */

import { gql } from 'graphql-tag';

export const typeDefs = gql`
  scalar DateTime
  scalar JSON

  type DeveloperAccount {
    id: ID!
    userId: String!
    companyName: String
    websiteUrl: String
    description: String
    logoUrl: String
    status: DeveloperAccountStatus!
    tier: DeveloperTier!
    createdAt: DateTime!
    updatedAt: DateTime!
    approvedAt: DateTime
    approvedBy: String
    metadata: JSON
    apiKeys: [ApiKey!]!
    webhooks: [Webhook!]!
    analytics: DeveloperAnalytics
  }

  enum DeveloperAccountStatus {
    PENDING
    APPROVED
    SUSPENDED
    REJECTED
  }

  enum DeveloperTier {
    FREE
    BASIC
    PROFESSIONAL
    ENTERPRISE
  }

  type ApiKey {
    id: ID!
    developerAccountId: String!
    name: String!
    keyPrefix: String!
    status: ApiKeyStatus!
    permissions: [String!]!
    rateLimitHourly: Int!
    rateLimitDaily: Int!
    rateLimitMonthly: Int!
    expiresAt: DateTime
    lastUsedAt: DateTime
    usageCount: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
    metadata: JSON
  }

  enum ApiKeyStatus {
    ACTIVE
    INACTIVE
    EXPIRED
    REVOKED
  }

  type Webhook {
    id: ID!
    developerAccountId: String!
    name: String!
    url: String!
    events: [String!]!
    status: WebhookStatus!
    lastTriggeredAt: DateTime
    lastSuccessAt: DateTime
    lastFailureAt: DateTime
    failureReason: String
    retryAttempts: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
    metadata: JSON
    deliveries: [WebhookDelivery!]!
  }

  enum WebhookStatus {
    ACTIVE
    INACTIVE
    FAILED
  }

  type WebhookDelivery {
    id: ID!
    webhookId: String!
    eventType: String!
    payload: JSON!
    status: WebhookDeliveryStatus!
    responseStatusCode: Int
    responseBody: String
    attemptCount: Int!
    createdAt: DateTime!
    deliveredAt: DateTime
    errorMessage: String
  }

  enum WebhookDeliveryStatus {
    PENDING
    DELIVERED
    FAILED
  }

  type SdkGenerationJob {
    id: ID!
    developerAccountId: String!
    language: String!
    version: String!
    status: SdkGenerationStatus!
    downloadUrl: String
    createdAt: DateTime!
    completedAt: DateTime
    errorMessage: String
    metadata: JSON
  }

  enum SdkGenerationStatus {
    PENDING
    PROCESSING
    COMPLETED
    FAILED
  }

  type ApiTestSuite {
    id: ID!
    developerAccountId: String!
    name: String!
    description: String
    tests: [ApiTest!]!
    status: ApiTestSuiteStatus!
    lastRunAt: DateTime
    lastRunResult: ApiTestResult
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  enum ApiTestSuiteStatus {
    ACTIVE
    INACTIVE
    ARCHIVED
  }

  type ApiTest {
    id: ID!
    name: String!
    method: String!
    endpoint: String!
    headers: JSON!
    body: String
    expectedStatus: Int
    expectedResponse: JSON
    timeout: Int
  }

  type ApiTestResult {
    passed: Int!
    failed: Int!
    total: Int!
    duration: Int!
    results: [ApiTestCaseResult!]!
  }

  type ApiTestCaseResult {
    testId: String!
    testName: String!
    status: ApiTestResultStatus!
    duration: Int!
    response: JSON
    error: String
  }

  enum ApiTestResultStatus {
    PASSED
    FAILED
    SKIPPED
  }

  type DeveloperAnalytics {
    totalRequests: Int!
    successfulRequests: Int!
    failedRequests: Int!
    averageResponseTime: Float!
    errorRate: Float!
    bandwidthUsed: Float!
    topEndpoints: [EndpointMetrics!]!
    errorBreakdown: JSON!
    usageByHour: [Int!]!
    usageByDay: [Int!]!
  }

  type EndpointMetrics {
    endpoint: String!
    method: String!
    totalRequests: Int!
    averageResponseTime: Float!
    errorRate: Float!
    lastUsed: DateTime!
  }

  type ApiAccessLog {
    id: ID!
    apiKeyId: String
    developerAccountId: String!
    endpointId: String!
    method: String!
    path: String!
    statusCode: Int!
    responseTimeMs: Int
    requestSizeBytes: Int
    responseSizeBytes: Int
    userAgent: String
    ipAddress: String
    timestamp: DateTime!
    requestHeaders: JSON
    responseHeaders: JSON
    errorMessage: String
    correlationId: String
    metadata: JSON
  }

  type ApiEndpoint {
    id: ID!
    name: String!
    method: String!
    path: String!
    description: String!
    category: String!
    requiredPermissions: [String!]!
    rateLimitPerMinute: Int!
    rateLimitPerHour: Int!
    isPublic: Boolean!
    isDeprecated: Boolean!
    deprecationMessage: String
    createdAt: DateTime!
    updatedAt: DateTime!
    documentation: JSON
    exampleRequests: JSON
    exampleResponses: JSON
  }

  type Query {
    # Developer Account
    developerAccount(id: ID!): DeveloperAccount
    myDeveloperAccount: DeveloperAccount
    
    # API Keys
    apiKeys(developerAccountId: ID!): [ApiKey!]!
    apiKey(id: ID!): ApiKey
    
    # Webhooks
    webhooks(developerAccountId: ID!): [Webhook!]!
    webhook(id: ID!): Webhook
    
    # SDK Generation
    sdkGenerationJobs(developerAccountId: ID!): [SdkGenerationJob!]!
    sdkGenerationJob(id: ID!): SdkGenerationJob
    
    # Testing
    apiTestSuites(developerAccountId: ID!): [ApiTestSuite!]!
    apiTestSuite(id: ID!): ApiTestSuite
    
    # Analytics
    developerAnalytics(developerAccountId: ID!, timeframe: String): DeveloperAnalytics
    endpointAnalytics(endpointId: ID!, timeframe: String): EndpointMetrics
    apiHealthMetrics(timeframe: String): JSON
    realTimeMetrics: JSON
    
    # Access Logs
    apiAccessLogs(
      developerAccountId: ID!
      startDate: DateTime
      endDate: DateTime
      limit: Int
      offset: Int
    ): [ApiAccessLog!]!
    
    # Documentation
    apiEndpoints(category: String): [ApiEndpoint!]!
    apiEndpoint(id: ID!): ApiEndpoint
    
    # Usage Reports
    usageReport(
      developerAccountId: ID!
      startDate: DateTime!
      endDate: DateTime!
    ): JSON
  }

  type Mutation {
    # Developer Account
    createDeveloperAccount(input: CreateDeveloperAccountInput!): DeveloperAccount!
    updateDeveloperAccount(id: ID!, input: UpdateDeveloperAccountInput!): DeveloperAccount!
    
    # API Keys
    createApiKey(developerAccountId: ID!, input: CreateApiKeyInput!): ApiKey!
    revokeApiKey(id: ID!): Boolean!
    updateApiKey(id: ID!, input: UpdateApiKeyInput!): ApiKey!
    
    # Webhooks
    createWebhook(developerAccountId: ID!, input: CreateWebhookInput!): Webhook!
    updateWebhook(id: ID!, input: UpdateWebhookInput!): Webhook!
    deleteWebhook(id: ID!): Boolean!
    testWebhook(id: ID!): WebhookDelivery!
    
    # SDK Generation
    generateSdk(developerAccountId: ID!, language: String!, version: String): SdkGenerationJob!
    
    # Testing
    createApiTestSuite(developerAccountId: ID!, input: CreateApiTestSuiteInput!): ApiTestSuite!
    updateApiTestSuite(id: ID!, input: UpdateApiTestSuiteInput!): ApiTestSuite!
    runApiTestSuite(id: ID!): ApiTestResult!
    
    # Analytics
    exportAnalytics(
      developerAccountId: ID!
      format: String!
      startDate: DateTime!
      endDate: DateTime!
    ): JSON!
  }

  # Input Types
  input CreateDeveloperAccountInput {
    userId: String!
    companyName: String
    websiteUrl: String
    description: String
    logoUrl: String
  }

  input UpdateDeveloperAccountInput {
    companyName: String
    websiteUrl: String
    description: String
    logoUrl: String
  }

  input CreateApiKeyInput {
    name: String!
    permissions: [String!]!
    rateLimitHourly: Int
    rateLimitDaily: Int
    rateLimitMonthly: Int
    expiresAt: DateTime
  }

  input UpdateApiKeyInput {
    name: String
    permissions: [String!]
    rateLimitHourly: Int
    rateLimitDaily: Int
    rateLimitMonthly: Int
    expiresAt: DateTime
    status: ApiKeyStatus
  }

  input CreateWebhookInput {
    name: String!
    url: String!
    events: [String!]!
    secret: String
  }

  input UpdateWebhookInput {
    name: String
    url: String
    events: [String!]
    status: WebhookStatus
  }

  input CreateApiTestSuiteInput {
    name: String!
    description: String
    tests: [ApiTestInput!]!
  }

  input UpdateApiTestSuiteInput {
    name: String
    description: String
    tests: [ApiTestInput!]
    status: ApiTestSuiteStatus
  }

  input ApiTestInput {
    name: String!
    method: String!
    endpoint: String!
    headers: JSON!
    body: String
    expectedStatus: Int
    expectedResponse: JSON
    timeout: Int
  }

  # Subscriptions for real-time updates
  type Subscription {
    # Webhook deliveries
    webhookDelivery(webhookId: ID!): WebhookDelivery!
    
    # API test results
    testSuiteResult(testSuiteId: ID!): ApiTestResult!
    
    # SDK generation updates
    sdkGenerationUpdate(jobId: ID!): SdkGenerationJob!
    
    # Real-time metrics
    realTimeMetricsUpdate: JSON!
    
    # API access logs
    newApiAccessLog(developerAccountId: ID!): ApiAccessLog!
  }
`;
