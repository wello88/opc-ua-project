# 🧪 Complete Testing Guide - OPC-UA PLC System

## 📋 Testing Overview

This guide walks you through testing all components of your OPC-UA PLC monitoring system:
- ✅ Backend server with real PLCs
- ✅ Database operations  
- ✅ Socket.IO real-time updates
- ✅ REST API endpoints
- ✅ Client simulation

## 🚀 Step 1: Environment Setup

### 1.1 Create Environment File
```bash
# In backend directory, create .env file:
echo "PORT=3000" > .env
echo "MONGO_URI=mongodb://localhost:27017/opcua-plc-system" >> .env
```

### 1.2 Start MongoDB
```bash
# Windows (if MongoDB is installed)
net start MongoDB

# Or using MongoDB Compass/Atlas
# Make sure your MONGO_URI points to running instance
```

### 1.3 Install Dependencies
```bash
cd backend
npm install
```

### 1.4 System Check
```bash
npm run check
```

## 🏭 Step 2: OPC-UA Server Setup (for Testing)

### Option A: Use OPC-UA Simulator (Recommended)
Download and install an OPC-UA simulator:
1. **Prosys OPC UA Simulation Server** (Free trial)
2. **UaExpert Client** (for browsing)
3. **node-opcua samples** (built-in simulator)

### Option B: Use Built-in Node-OPCUA Simulator
```bash
# Install globally
npm install -g node-opcua

# Start sample server
sample_server
# This starts server on opc.tcp://localhost:26543
```

### Option C: Update plcConfig.json for Your Environment
Edit `backend/plcConfig.json` to match your setup:
```json
{
  "plcs": [
    {
      "id": "test-plc-1",
      "name": "Test PLC 1",
      "endpoint": "opc.tcp://localhost:26543",
      "nodes": [
        { "id": "ns=1;s=Temperature", "name": "temperature" },
        { "id": "ns=1;s=Pressure", "name": "pressure" }
      ]
    }
  ]
}
```

## 🔥 Step 3: Start the Backend Server

### 3.1 Development Mode
```bash
cd backend
npm run dev
```
✅ **Expected Output:**
```
✅ MongoDB connected
✅ Initialized PLC test-plc-1 in database
🔗 Connecting to Test PLC 1 at opc.tcp://localhost:26543
✅ Connected to Test PLC 1
✅ Session created for Test PLC 1
✅ Subscription created for Test PLC 1
✅ Started OPC UA services for 1 PLC(s)
✅ Server running on port 3000
```

### 3.2 Production Mode
```bash
npm start
```

## 🧪 Step 4: Test API Endpoints

### 4.1 Test PLC Management
```bash
# Get all PLCs
curl http://localhost:3000/api/plcs

# Get specific PLC
curl http://localhost:3000/api/plcs/test-plc-1

# Update PLC status manually
curl -X PUT http://localhost:3000/api/plcs/test-plc-1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"on"}'
```

### 4.2 Test Node Data
```bash
# Get latest data for all nodes
curl http://localhost:3000/api/nodes/latest

# Get historical data for specific node  
curl "http://localhost:3000/api/nodes/ns=1;s=Temperature/history?limit=10"

# Add manual data point
curl -X POST http://localhost:3000/api/nodes \
  -H "Content-Type: application/json" \
  -d '{"nodeId":"manual-test","device":"test-device","value":42.5}'
```

### 4.3 Expected API Responses
**GET /api/plcs:**
```json
[
  {
    "_id": "...",
    "plcId": "test-plc-1", 
    "name": "Test PLC 1",
    "endpoint": "opc.tcp://localhost:26543",
    "status": "on",
    "nodes": [
      {
        "nodeId": "ns=1;s=Temperature",
        "name": "temperature",
        "value": 23.5,
        "timestamp": "2024-01-15T10:30:00.000Z"
      }
    ]
  }
]
```

**GET /api/nodes/latest:**
```json
[
  {
    "_id": "ns=1;s=Temperature",
    "value": 23.5,
    "timestamp": "2024-01-15T10:30:00.000Z",
    "device": "Test PLC 1"
  }
]
```

## 📡 Step 5: Test Real-time Communication

### 5.1 Start Test Client
```bash
# In a new terminal
cd backend
npm run client
```

✅ **Expected Output:**
```
✅ Connected to Socket.IO server with ID: xxx
🏭 PLC List: 1 PLCs
📈 Latest Data: 2 nodes
🗄️ All Historical Data: 150 records
📡 OPC-UA Update: {...}
🔌 PLC Status Update: {...}
📊 PLC Node Update: {...}
```

### 5.2 Monitor Real-time Updates
The client will show:
- **Real-time data** from PLCs as `📡 OPC-UA Update`
- **PLC status changes** as `🔌 PLC Status Update`  
- **Node value updates** as `📊 PLC Node Update`

## 🌐 Step 6: Test with Frontend (Browser)

### 6.1 Simple HTML Test Client
Create `test-client.html`:
```html
<!DOCTYPE html>
<html>
<head>
    <title>OPC-UA Test Client</title>
    <script src="https://cdn.socket.io/4.8.1/socket.io.min.js"></script>
</head>
<body>
    <h1>OPC-UA PLC Monitor</h1>
    <div id="status">Connecting...</div>
    <div id="data"></div>
    
    <script>
        const socket = io('http://localhost:3000');
        
        socket.on('connect', () => {
            document.getElementById('status').innerHTML = '✅ Connected';
        });
        
        socket.on('opcua:data', (data) => {
            console.log('Real-time data:', data);
            const div = document.getElementById('data');
            div.innerHTML += `<p>📡 ${data.device}: ${data.nodeId} = ${data.value}</p>`;
        });
        
        socket.on('plc-status', (data) => {
            console.log('PLC Status:', data);
            document.getElementById('status').innerHTML = 
                `🏭 PLC ${data.plcId}: ${data.status}`;
        });
        
        // Test API call
        fetch('http://localhost:3000/api/plcs')
            .then(r => r.json())
            .then(plcs => console.log('PLCs:', plcs));
    </script>
</body>
</html>
```

## 🔍 Step 7: Debugging & Troubleshooting

### 7.1 Check Server Logs
Look for these key indicators:
```
✅ MongoDB connected           → Database OK
✅ Connected to PLC           → OPC-UA connection OK  
📡 PLC | nodeId: value       → Data receiving OK
Client connected: socketId    → Socket.IO OK
```

### 7.2 Common Issues & Solutions

**❌ MongoDB Connection Error:**
```bash
# Check if MongoDB is running
mongosh --eval "db.runCommand('ping')"

# Or start MongoDB service
net start MongoDB  # Windows
sudo systemctl start mongod  # Linux
```

**❌ OPC-UA Connection Failed:**
- ✅ Verify PLC endpoint URL in `plcConfig.json`
- ✅ Check if OPC-UA server is running
- ✅ Test with UaExpert client first
- ✅ Check firewall settings (port 4840, 26543, etc.)

**❌ Socket.IO Not Working:**
- ✅ Check CORS configuration in server.js
- ✅ Verify frontend connects to correct port
- ✅ Check browser developer console

**❌ No Data Received:**
- ✅ Verify node IDs in config match server nodes
- ✅ Check OPC-UA server has active data
- ✅ Monitor server console for subscription errors

### 7.3 Debug Mode
```bash
# Enable detailed logging
DEBUG=* npm run dev

# Or specific modules
DEBUG=opcua* npm run dev
```

## 📊 Step 8: Performance Testing

### 8.1 Load Test with Multiple Clients
```javascript
// multi-client-test.js
import { io } from 'socket.io-client';

const numClients = 10;
const clients = [];

for (let i = 0; i < numClients; i++) {
    const socket = io('http://localhost:3000');
    socket.on('connect', () => console.log(`Client ${i} connected`));
    socket.on('opcua:data', (data) => console.log(`Client ${i}:`, data));
    clients.push(socket);
}
```

### 8.2 API Stress Test
```bash
# Install Apache Bench
# Test API performance
ab -n 1000 -c 10 http://localhost:3000/api/nodes/latest
```

## ✅ Step 9: Validation Checklist

### Backend Server:
- [ ] Server starts without errors
- [ ] MongoDB connection established
- [ ] PLCs initialized in database
- [ ] OPC-UA connections successful
- [ ] Socket.IO server active

### Real-time Data:
- [ ] Data received from PLCs
- [ ] Data saved to MongoDB
- [ ] Real-time updates via Socket.IO
- [ ] PLC status updates working
- [ ] Node value updates working

### API Endpoints:
- [ ] GET /api/plcs returns PLC list
- [ ] GET /api/nodes/latest returns data
- [ ] POST /api/nodes accepts manual data
- [ ] PUT /api/plcs/:id/status updates status
- [ ] All endpoints return proper JSON

### Error Handling:
- [ ] Graceful PLC disconnection handling
- [ ] Auto-reconnection working
- [ ] Database error handling
- [ ] Invalid API request handling

### Client Communication:
- [ ] Socket.IO connections successful
- [ ] Real-time events received
- [ ] API calls successful
- [ ] CORS working properly

## 🎯 Expected Final Results

When everything is working correctly, you should see:

1. **Server Console:**
   - PLCs connecting and sending data
   - Real-time data flow
   - Client connections

2. **Client Console:**
   - Real-time data updates
   - PLC status changes
   - API responses

3. **Database:**
   - PLC documents with current status
   - NodeData collection with historical data
   - Real-time updates

4. **Browser/Frontend:**
   - Live data visualization
   - PLC status indicators
   - Interactive dashboard

## 🚀 Next Steps

After successful testing:
1. Deploy to production environment
2. Configure real PLC endpoints
3. Set up monitoring and alerts
4. Implement data retention policies
5. Add authentication if needed

---

**💡 Pro Tips:**
- Always test with simulators before connecting real PLCs
- Monitor database size in production
- Set up proper logging and monitoring
- Consider implementing data compression for high-frequency data
- Use environment-specific configurations for dev/staging/prod
