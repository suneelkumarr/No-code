#!/usr/bin/env node

/**
 * Developer Tools API Test Script
 * Tests all developer API endpoints to ensure they're working correctly
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Configuration
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8000/api';
const TEST_ACCOUNT_ID = process.env.TEST_ACCOUNT_ID || 'test-account-123';
const MOCK_API_KEY = process.env.MOCK_API_KEY || 'test-api-key-12345';

// Test configuration
const config = {
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${MOCK_API_KEY}`
  }
};

// ANSI color codes for better output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`✓ ${message}`, 'green');
}

function logError(message) {
  log(`✗ ${message}`, 'red');
}

function logWarning(message) {
  log(`⚠ ${message}`, 'yellow');
}

function logInfo(message) {
  log(`ℹ ${message}`, 'blue');
}

// Test results tracking
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  errors: []
};

async function runTest(testName, testFunction) {
  testResults.total++;
  log(`\n🔍 Running: ${testName}`, 'cyan');
  
  try {
    await testFunction();
    testResults.passed++;
    logSuccess(`${testName} - PASSED`);
  } catch (error) {
    testResults.failed++;
    testResults.errors.push({
      test: testName,
      error: error.message,
      details: error.response?.data || error.stack
    });
    logError(`${testName} - FAILED: ${error.message}`);
    if (error.response) {
      log(`   Status: ${error.response.status}`, 'red');
      log(`   Data: ${JSON.stringify(error.response.data, null, 2)}`, 'red');
    }
  }
}

// Test functions
async function testDeveloperAccountCreation() {
  const api = axios.create(config);
  
  const response = await api.post('/developer/accounts', {
    email: 'developer@example.com',
    name: 'Test Developer',
    company: 'Test Company',
    website: 'https://example.com',
    description: 'Test developer account for API testing'
  });
  
  if (response.status !== 201) {
    throw new Error(`Expected status 201, got ${response.status}`);
  }
  
  logInfo(`Created account with ID: ${response.data.id}`);
  return response.data;
}

async function testDeveloperAccountRetrieval() {
  const api = axios.create(config);
  
  const response = await api.get(`/developer/accounts/${TEST_ACCOUNT_ID}`);
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  if (!response.data.id) {
    throw new Error('Response missing required fields');
  }
}

async function testApiKeyCreation() {
  const api = axios.create(config);
  
  const response = await api.post(`/developer/accounts/${TEST_ACCOUNT_ID}/api-keys`, {
    name: 'Test API Key',
    description: 'API key for testing purposes',
    scopes: ['read', 'write'],
    rateLimit: {
      requestsPerHour: 1000,
      requestsPerDay: 10000
    }
  });
  
  if (response.status !== 201) {
    throw new Error(`Expected status 201, got ${response.status}`);
  }
  
  if (!response.data.apiKey || !response.data.apiKey.startsWith('dok_')) {
    throw new Error('Invalid API key format returned');
  }
  
  logInfo(`Generated API key: ${response.data.apiKey}`);
  return response.data;
}

async function testApiKeyRetrieval() {
  const api = axios.create(config);
  
  const response = await api.get(`/developer/accounts/${TEST_ACCOUNT_ID}/api-keys`);
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  
  if (!Array.isArray(response.data.apiKeys)) {
    throw new Error('Response should contain apiKeys array');
  }
}

async function testAnalyticsEndpoints() {
  const api = axios.create(config);
  
  // Test analytics endpoint
  const analyticsResponse = await api.get(`/developer/accounts/${TEST_ACCOUNT_ID}/analytics`);
  
  if (analyticsResponse.status !== 200) {
    throw new Error(`Analytics endpoint failed with status ${analyticsResponse.status}`);
  }
  
  // Test metrics endpoint
  const metricsResponse = await api.get(`/developer/accounts/${TEST_ACCOUNT_ID}/metrics`);
  
  if (metricsResponse.status !== 200) {
    throw new Error(`Metrics endpoint failed with status ${metricsResponse.status}`);
  }
  
  // Test health endpoint
  const healthResponse = await api.get('/developer/health');
  
  if (healthResponse.status !== 200) {
    throw new Error(`Health endpoint failed with status ${healthResponse.status}`);
  }
}

async function testWebhookEndpoints() {
  const api = axios.create(config);
  
  // Test webhook creation
  const createResponse = await api.post(`/developer/accounts/${TEST_ACCOUNT_ID}/webhooks`, {
    url: 'https://example.com/webhook',
    events: ['api_access', 'rate_limit_exceeded'],
    description: 'Test webhook'
  });
  
  if (createResponse.status !== 201) {
    throw new Error(`Webhook creation failed with status ${createResponse.status}`);
  }
  
  // Test webhook retrieval
  const getResponse = await api.get(`/developer/accounts/${TEST_ACCOUNT_ID}/webhooks`);
  
  if (getResponse.status !== 200) {
    throw new Error(`Webhook retrieval failed with status ${getResponse.status}`);
  }
}

async function testSdkGeneration() {
  const api = axios.create(config);
  
  const response = await api.post(`/developer/accounts/${TEST_ACCOUNT_ID}/sdk/generate`, {
    language: 'javascript',
    framework: 'nodejs',
    authentication: 'bearer',
    includeExamples: true
  });
  
  if (response.status !== 200) {
    throw new Error(`SDK generation failed with status ${response.status}`);
  }
  
  if (!response.data.jobId) {
    throw new Error('SDK generation response missing jobId');
  }
  
  logInfo(`SDK generation job created: ${response.data.jobId}`);
  return response.data;
}

async function testApiDocumentation() {
  const api = axios.create(config);
  
  const response = await api.get('/developer/documentation');
  
  if (response.status !== 200) {
    throw new Error(`Documentation endpoint failed with status ${response.status}`);
  }
  
  if (!response.data.endpoints || !Array.isArray(response.data.endpoints)) {
    throw new Error('Documentation response missing endpoints array');
  }
}

async function testRealTimeMetrics() {
  const api = axios.create(config);
  
  const response = await api.get('/developer/metrics/realtime');
  
  if (response.status !== 200) {
    throw new Error(`Real-time metrics failed with status ${response.status}`);
  }
  
  if (!response.data.timestamp) {
    throw new Error('Real-time metrics missing timestamp');
  }
}

async function testUsageReportGeneration() {
  const api = axios.create(config);
  
  const response = await api.post(`/developer/accounts/${TEST_ACCOUNT_ID}/reports/usage`, {
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    format: 'json'
  });
  
  if (response.status !== 200) {
    throw new Error(`Usage report generation failed with status ${response.status}`);
  }
}

async function testAnalyticsExport() {
  const api = axios.create(config);
  
  const response = await api.get(`/developer/accounts/${TEST_ACCOUNT_ID}/export`, {
    params: {
      format: 'csv',
      startDate: '2024-01-01',
      endDate: '2024-01-31'
    }
  });
  
  if (response.status !== 200) {
    throw new Error(`Analytics export failed with status ${response.status}`);
  }
}

// Main test execution
async function runAllTests() {
  log('\n🚀 Starting Developer Tools API Test Suite', 'bright');
  log(`Testing API at: ${API_BASE_URL}`, 'cyan');
  log(`Test Account ID: ${TEST_ACCOUNT_ID}`, 'cyan');
  log(`Mock API Key: ${MOCK_API_KEY}`, 'cyan');
  
  try {
    // Test connectivity first
    log('\n📡 Testing API Connectivity...', 'cyan');
    const healthCheck = await axios.get('http://localhost:8000/health', { timeout: 5000 });
    if (healthCheck.status === 200) {
      logSuccess('API server is running and accessible');
    }
  } catch (error) {
    logWarning('Could not connect to API server. Some tests may fail.');
  }
  
  // Run all tests
  await runTest('Developer Account Creation', testDeveloperAccountCreation);
  await runTest('Developer Account Retrieval', testDeveloperAccountRetrieval);
  await runTest('API Key Creation', testApiKeyCreation);
  await runTest('API Key Retrieval', testApiKeyRetrieval);
  await runTest('Analytics Endpoints', testAnalyticsEndpoints);
  await runTest('Webhook Management', testWebhookEndpoints);
  await runTest('SDK Generation', testSdkGeneration);
  await runTest('API Documentation', testApiDocumentation);
  await runTest('Real-time Metrics', testRealTimeMetrics);
  await runTest('Usage Report Generation', testUsageReportGeneration);
  await runTest('Analytics Export', testAnalyticsExport);
  
  // Test results summary
  log('\n' + '='.repeat(60), 'magenta');
  log('📊 TEST RESULTS SUMMARY', 'bright');
  log('='.repeat(60), 'magenta');
  log(`Total Tests: ${testResults.total}`, 'cyan');
  log(`Passed: ${testResults.passed}`, 'green');
  log(`Failed: ${testResults.failed}`, 'red');
  
  const successRate = ((testResults.passed / testResults.total) * 100).toFixed(1);
  log(`Success Rate: ${successRate}%`, successRate >= 80 ? 'green' : 'yellow');
  
  if (testResults.errors.length > 0) {
    log('\n❌ FAILED TESTS:', 'red');
    testResults.errors.forEach((error, index) => {
      log(`${index + 1}. ${error.test}: ${error.error}`, 'red');
    });
    
    // Save detailed error report
    const errorReport = {
      timestamp: new Date().toISOString(),
      summary: {
        total: testResults.total,
        passed: testResults.passed,
        failed: testResults.failed,
        successRate: successRate
      },
      errors: testResults.errors
    };
    
    const reportPath = path.join(__dirname, 'test-results.json');
    fs.writeFileSync(reportPath, JSON.stringify(errorReport, null, 2));
    log(`\n📄 Detailed error report saved to: ${reportPath}`, 'cyan');
  } else {
    log('\n🎉 All tests passed!', 'green');
  }
  
  log('='.repeat(60), 'magenta');
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Handle process termination
process.on('SIGINT', () => {
  log('\n\n⚠️  Test execution interrupted by user', 'yellow');
  process.exit(130);
});

process.on('unhandledRejection', (reason, promise) => {
  log(`\n❌ Unhandled Rejection: ${reason}`, 'red');
  process.exit(1);
});

// Execute tests
if (require.main === module) {
  runAllTests().catch(error => {
    log(`\n❌ Test suite failed to run: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = { runAllTests, runTest };