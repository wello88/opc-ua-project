#!/usr/bin/env node

/**
 * API Testing Script for OPC-UA PLC Backend
 * Tests all REST endpoints and validates responses
 */

import axios from 'axios';
import { io } from 'socket.io-client';

const BASE_URL = 'http://localhost:3000';
const API_BASE = `${BASE_URL}/api`;

console.log('🧪 Starting API Tests...\n');

// Test configuration
const tests = {
  passed: 0,
  failed: 0,
  results: []
};

function logTest(name, passed, message = '') {
  const status = passed ? '✅' : '❌';
  const result = `${status} ${name}${message ? ': ' + message : ''}`;
  console.log(result);
  tests.results.push({ name, passed, message });
  if (passed) tests.passed++;
  else tests.failed++;
}

async function testAPI() {
  console.log('🌐 Testing REST API Endpoints...\n');

  // Test 1: Server Health Check
  try {
    const response = await axios.get(`${API_BASE}/nodes/latest`);
    logTest('Server responding', response.status === 200);
  } catch (error) {
    logTest('Server responding', false, 'Server not reachable');
    return;
  }

  // Test 2: Get all PLCs
  try {
    const response = await axios.get(`${API_BASE}/plcs`);
    logTest('GET /api/plcs', response.status === 200, `Found ${response.data.length} PLCs`);
  } catch (error) {
    logTest('GET /api/plcs', false, error.message);
  }

  // Test 3: Get latest node data
  try {
    const response = await axios.get(`${API_BASE}/nodes/latest`);
    logTest('GET /api/nodes/latest', response.status === 200, `Found ${response.data.length} nodes`);
  } catch (error) {
    logTest('GET /api/nodes/latest', false, error.message);
  }

  // Test 4: Add manual node data
  try {
    const testData = {
      nodeId: 'test-node-' + Date.now(),
      device: 'test-device',
      value: Math.random() * 100
    };
    const response = await axios.post(`${API_BASE}/nodes`, testData);
    logTest('POST /api/nodes', response.status === 201, 'Manual data added');
  } catch (error) {
    logTest('POST /api/nodes', false, error.message);
  }

  // Test 5: Get PLC configuration
  try {
    const response = await axios.get(`${API_BASE}/plcs/config/file`);
    logTest('GET /api/plcs/config/file', response.status === 200, 'Config file accessible');
  } catch (error) {
    logTest('GET /api/plcs/config/file', false, error.message);
  }

  // Test 6: Invalid endpoint
  try {
    await axios.get(`${API_BASE}/invalid-endpoint`);
    logTest('Invalid endpoint handling', false, 'Should return 404');
  } catch (error) {
    logTest('Invalid endpoint handling', error.response?.status === 404, '404 properly returned');
  }

  console.log('\n📡 Testing Socket.IO Connection...\n');
  
  // Test Socket.IO
  return new Promise((resolve) => {
    const socket = io(BASE_URL);
    let socketTests = 0;
    const maxSocketTests = 5;

    const socketTimeout = setTimeout(() => {
      logTest('Socket.IO connection', false, 'Connection timeout');
      socket.disconnect();
      resolve();
    }, 10000);

    socket.on('connect', () => {
      logTest('Socket.IO connection', true, `Connected with ID: ${socket.id}`);
      socketTests++;
    });

    socket.on('latest-data', (data) => {
      logTest('Socket.IO latest-data event', Array.isArray(data), `Received ${data?.length || 0} items`);
      socketTests++;
    });

    socket.on('all-data', (data) => {
      logTest('Socket.IO all-data event', Array.isArray(data), `Received ${data?.length || 0} items`);
      socketTests++;
    });

    socket.on('plc-list', (data) => {
      logTest('Socket.IO plc-list event', Array.isArray(data), `Received ${data?.length || 0} PLCs`);
      socketTests++;
    });

    socket.on('opcua:data', (data) => {
      logTest('Socket.IO opcua:data event', !!data, 'Real-time OPC-UA data received');
      socketTests++;
    });

    // Check if we received all expected events
    const checkCompletion = setInterval(() => {
      if (socketTests >= maxSocketTests) {
        clearTimeout(socketTimeout);
        clearInterval(checkCompletion);
        socket.disconnect();
        resolve();
      }
    }, 1000);

    // Complete after 8 seconds even if not all events received
    setTimeout(() => {
      clearTimeout(socketTimeout);
      clearInterval(checkCompletion);
      socket.disconnect();
      resolve();
    }, 8000);
  });
}

async function testDatabaseOperations() {
  console.log('\n🗄️ Testing Database Operations...\n');

  // Test creating a test PLC
  try {
    const testPLC = {
      plcId: 'test-plc-' + Date.now(),
      name: 'Test PLC',
      endpoint: 'opc.tcp://test:4840',
      nodes: [
        { nodeId: 'ns=1;s=TestNode', name: 'test-node', value: 42, timestamp: new Date() }
      ]
    };
    
    const response = await axios.post(`${API_BASE}/plcs`, testPLC);
    logTest('Create PLC in database', response.status === 201, 'Test PLC created');
    
    // Test getting the created PLC
    const getResponse = await axios.get(`${API_BASE}/plcs/${testPLC.plcId}`);
    logTest('Get PLC by ID', getResponse.status === 200, 'PLC retrieved successfully');
    
    // Test updating PLC status
    const statusResponse = await axios.put(`${API_BASE}/plcs/${testPLC.plcId}/status`, { status: 'on' });
    logTest('Update PLC status', statusResponse.status === 200, 'Status updated to ON');
    
  } catch (error) {
    logTest('Database operations', false, error.message);
  }
}

async function runAllTests() {
  console.log('🚀 OPC-UA PLC System - API Test Suite\n');
  console.log('=' .repeat(50));
  
  await testAPI();
  await testDatabaseOperations();
  
  console.log('\n' + '=' .repeat(50));
  console.log('📊 Test Results Summary:');
  console.log(`✅ Passed: ${tests.passed}`);
  console.log(`❌ Failed: ${tests.failed}`);
  console.log(`📝 Total: ${tests.passed + tests.failed}`);
  
  if (tests.failed === 0) {
    console.log('\n🎉 All tests passed! Your API is working correctly.');
    console.log('\n🔗 Next steps:');
    console.log('   1. Test with real OPC-UA PLCs');
    console.log('   2. Connect your frontend dashboard');
    console.log('   3. Monitor real-time data flow');
  } else {
    console.log('\n⚠️  Some tests failed. Check the issues above.');
    console.log('\n🔧 Common solutions:');
    console.log('   - Ensure MongoDB is running');
    console.log('   - Check server is started with "npm run dev"');
    console.log('   - Verify plcConfig.json is valid');
    console.log('   - Check network connectivity');
  }
  
  console.log('\n📚 For detailed testing guide, see: test-guide.md');
}

// Run tests
runAllTests().catch(console.error);
