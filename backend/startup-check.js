#!/usr/bin/env node

/**
 * Startup Check Script for OPC-UA PLC Backend
 * Verifies all components before starting the server
 */

import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 Starting Backend System Check...\n');

// Check 1: Environment Variables
console.log('1. Checking Environment Variables...');
const requiredEnvVars = ['MONGO_URI'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.log(`❌ Missing environment variables: ${missingEnvVars.join(', ')}`);
  console.log('   Create a .env file with: MONGO_URI=mongodb://localhost:27017/opcua-plc-system');
} else {
  console.log('✅ Environment variables configured');
}

// Check 2: Required Files
console.log('\n2. Checking Required Files...');
const requiredFiles = [
  'server.js',
  'plcConfig.json',
  'models/Plc.js',
  'models/Node.Data.js',
  'services/opcua.service.js',
  'controllers/node.Controller.js',
  'controllers/plc.Controller.js',
  'routes/node.routes.js',
  'routes/plc.routes.js',
  'utils/db.js'
];

let allFilesExist = true;
requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

// Check 3: PLC Configuration
console.log('\n3. Checking PLC Configuration...');
try {
  const configPath = path.join(__dirname, 'plcConfig.json');
  const configData = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  const plcs = configData.plcs || configData;
  
  if (Array.isArray(plcs) && plcs.length > 0) {
    console.log(`✅ Found ${plcs.length} PLC(s) configured`);
    plcs.forEach((plc, index) => {
      const name = plc.name || plc.id || `PLC-${index + 1}`;
      const nodeCount = plc.nodes ? plc.nodes.length : 0;
      console.log(`   📍 ${name}: ${nodeCount} nodes, endpoint: ${plc.endpoint}`);
    });
  } else {
    console.log('❌ No PLCs configured in plcConfig.json');
  }
} catch (error) {
  console.log(`❌ Error reading PLC config: ${error.message}`);
}

// Check 4: Package Dependencies
console.log('\n4. Checking Package Dependencies...');
try {
  const packagePath = path.join(__dirname, 'package.json');
  const packageData = JSON.parse(fs.readFileSync(packagePath, 'utf-8'));
  const requiredDeps = [
    'express',
    'mongoose',
    'socket.io',
    'node-opcua',
    'cors',
    'dotenv'
  ];
  
  const missingDeps = requiredDeps.filter(dep => !packageData.dependencies[dep]);
  if (missingDeps.length === 0) {
    console.log('✅ All required dependencies found');
  } else {
    console.log(`❌ Missing dependencies: ${missingDeps.join(', ')}`);
    console.log('   Run: npm install');
  }
} catch (error) {
  console.log(`❌ Error reading package.json: ${error.message}`);
}

// Summary
console.log('\n📋 System Check Summary:');
if (allFilesExist && missingEnvVars.length === 0) {
  console.log('✅ Backend system is ready to start!');
  console.log('\n🚀 To start the server:');
  console.log('   npm start     (production)');
  console.log('   npm run dev   (development)');
  console.log('\n🧪 To test the client:');
  console.log('   node client.server.js');
} else {
  console.log('❌ Please fix the issues above before starting the server.');
}

console.log('\n📚 For detailed setup instructions, see README.md');
