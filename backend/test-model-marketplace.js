/**
 * AI Model Marketplace API Test Script
 * Tests the main endpoints of the model marketplace API
 */

const BASE_URL = 'http://localhost:8000/api';

class ModelMarketplaceTester {
  constructor() {
    this.results = [];
  }

  async testEndpoint(name, method, url, data = null, expectedStatus = 200) {
    try {
      console.log(`\n🧪 Testing: ${name}`);
      console.log(`   ${method} ${url}`);
      
      const options = {
        method,
        headers: {
          'Content-Type': 'application/json',
        }
      };
      
      if (data && method !== 'GET') {
        options.body = JSON.stringify(data);
      }
      
      const response = await fetch(`${BASE_URL}${url}`, options);
      const result = await response.json();
      
      const passed = response.status === expectedStatus;
      
      console.log(`   Status: ${response.status} ${passed ? '✅' : '❌'}`);
      console.log(`   Success: ${result.success ? '✅' : '❌'}`);
      
      if (result.data) {
        const count = Array.isArray(result.data) ? result.data.length : 'object';
        console.log(`   Data: ${count} items`);
      }
      
      this.results.push({
        name,
        status: response.status,
        success: result.success,
        passed
      });
      
      return result;
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
      this.results.push({
        name,
        status: 0,
        success: false,
        passed: false,
        error: error.message
      });
      
      return null;
    }
  }

  async runAllTests() {
    console.log('🚀 Starting AI Model Marketplace API Tests');
    console.log('=' .repeat(50));
    
    // Test 1: Health check
    await this.testEndpoint('Health Check', 'GET', '/health', null, 200);
    
    // Test 2: Get all models
    await this.testEndpoint('Get All Models', 'GET', '/models?limit=5', null, 200);
    
    // Test 3: Get featured models
    await this.testEndpoint('Get Featured Models', 'GET', '/models/featured?limit=5', null, 200);
    
    // Test 4: Get popular models
    await this.testEndpoint('Get Popular Models', 'GET', '/models/popular?limit=5', null, 200);
    
    // Test 5: Get recent models
    await this.testEndpoint('Get Recent Models', 'GET', '/models/recent?limit=5', null, 200);
    
    // Test 6: Get categories
    await this.testEndpoint('Get Categories', 'GET', '/models/categories', null, 200);
    
    // Test 7: Get providers
    await this.testEndpoint('Get Providers', 'GET', '/models/providers', null, 200);
    
    // Test 8: Search models
    await this.testEndpoint('Search Models', 'GET', '/models?search=GPT&limit=3', null, 200);
    
    // Test 9: Filter by category
    await this.testEndpoint('Filter by Category', 'GET', '/models?category=NLP&limit=3', null, 200);
    
    // Test 10: Filter by provider
    await this.testEndpoint('Filter by Provider', 'GET', '/models?provider=openai&limit=3', null, 200);
    
    // Test 11: Get marketplace stats
    await this.testEndpoint('Get Marketplace Stats', 'GET', '/models/stats/overview', null, 200);
    
    // Test 12: Get search suggestions
    await this.testEndpoint('Get Search Suggestions', 'GET', '/models/search/suggestions?q=GPT&limit=3', null, 200);
    
    // Test 13: Try to get specific model (we'll get the first model from previous calls)
    // This will be filled after we get the model list
    
    this.printSummary();
  }

  printSummary() {
    console.log('\n' + '=' .repeat(50));
    console.log('📊 Test Results Summary');
    console.log('=' .repeat(50));
    
    const passed = this.results.filter(r => r.passed).length;
    const failed = this.results.filter(r => !r.passed).length;
    const total = this.results.length;
    
    console.log(`✅ Passed: ${passed}/${total}`);
    console.log(`❌ Failed: ${failed}/${total}`);
    console.log(`📈 Success Rate: ${((passed/total) * 100).toFixed(1)}%`);
    
    if (failed > 0) {
      console.log('\n❌ Failed Tests:');
      this.results.filter(r => !r.passed).forEach(result => {
        console.log(`   - ${result.name}: ${result.error || 'Status ' + result.status}`);
      });
    }
    
    console.log('\n🎉 Testing completed!');
    
    if (failed === 0) {
      console.log('✨ All tests passed! The API is working correctly.');
    } else {
      console.log('⚠️  Some tests failed. Please check the server and API endpoints.');
    }
  }
}

// Interactive mode
async function interactiveMode() {
  const tester = new ModelMarketplaceTester();
  const readline = require('readline');
  
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  console.log('🤖 AI Model Marketplace API Test Tool');
  console.log('=====================================\n');
  
  rl.question('Enter the API base URL (default: http://localhost:8000/api): ', (url) => {
    if (url.trim()) {
      global.BASE_URL = url.trim();
    }
    
    rl.close();
    
    // Run tests
    tester.runAllTests().then(() => {
      process.exit(0);
    }).catch(error => {
      console.error('Test execution failed:', error);
      process.exit(1);
    });
  });
}

// Direct test mode
async function directTest() {
  const tester = new ModelMarketplaceTester();
  await tester.runAllTests();
}

// Main execution
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--interactive') || args.includes('-i')) {
    interactiveMode();
  } else {
    console.log('🚀 Running direct API tests...\n');
    directTest().then(() => {
      process.exit(0);
    }).catch(error => {
      console.error('Test execution failed:', error);
      process.exit(1);
    });
  }
}

export default ModelMarketplaceTester;