# OPC-UA PLC Monitoring System - Backend

## Overview
This backend system provides real-time monitoring and data collection from multiple PLCs using OPC-UA protocol. It supports dynamic PLC configuration and provides Socket.IO for real-time updates to the frontend dashboard.

## Architecture Features
- ✅ **Multi-PLC Support**: Monitor multiple PLCs simultaneously
- ✅ **Dynamic Configuration**: Add/remove PLCs through configuration file
- ✅ **Real-time Updates**: Socket.IO for live data streaming
- ✅ **Database Storage**: MongoDB for persistent data storage
- ✅ **RESTful API**: Complete API for PLC and node data management
- ✅ **Auto-reconnection**: Automatic reconnection on connection loss

## Prerequisites

1. **Node.js** (v16 or higher)
2. **MongoDB** (running on localhost:27017 or configured URI)
3. **OPC-UA Server** (for testing, you can use any OPC-UA simulator)

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Environment Configuration
Create a `.env` file in the backend directory:
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/opcua-plc-system
```

**Quick setup:**
```bash
# Create .env file (Windows)
echo PORT=3000 > .env
echo MONGO_URI=mongodb://localhost:27017/opcua-plc-system >> .env

# Create .env file (Linux/Mac)
echo "PORT=3000" > .env
echo "MONGO_URI=mongodb://localhost:27017/opcua-plc-system" >> .env
```

**Alternative MongoDB configurations:**
- **Local MongoDB**: `mongodb://localhost:27017/opcua-plc-system`
- **MongoDB with auth**: `mongodb://username:password@localhost:27017/opcua-plc-system`
- **MongoDB Atlas**: `mongodb+srv://username:password@cluster.mongodb.net/opcua-plc-system`

### 3. Configure PLCs
Edit `plcConfig.json` to define your PLCs:
```json
{
  "plcs": [
    {
      "id": "plc1",
      "name": "Production Line 1",
      "endpoint": "opc.tcp://192.168.1.100:4840",
      "nodes": [
        { "id": "ns=2;s=Temperature", "name": "temperature" },
        { "id": "ns=2;s=Pressure", "name": "pressure" },
        { "id": "ns=2;s=Speed", "name": "speed" }
      ]
    }
  ]
}
```

### 4. Start MongoDB
```bash
# For local MongoDB
mongod

# Or use MongoDB service
sudo systemctl start mongod
```

### 5. Start the Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Endpoints

### Node Data Endpoints (`/api/nodes`)
- `GET /api/nodes/latest` - Get latest values for all nodes
- `GET /api/nodes/:nodeId/latest` - Get latest value for specific node
- `GET /api/nodes/:nodeId/history` - Get historical data for node
- `POST /api/nodes` - Add manual node data
- `DELETE /api/nodes/cleanup` - Delete old data
- `GET /api/nodes/realtime` - Get all data with real-time emit

### PLC Management Endpoints (`/api/plcs`)
- `GET /api/plcs` - Get all PLCs with status and nodes
- `GET /api/plcs/:plcId` - Get specific PLC details
- `POST /api/plcs` - Register new PLC
- `PUT /api/plcs/:plcId/status` - Update PLC status
- `PUT /api/plcs/:plcId/nodes/:nodeId` - Update specific node value
- `GET /api/plcs/config/file` - Get PLC configuration file

## Socket.IO Events

### Server Emits
- `opcua:data` - Real-time OPC-UA data updates
- `plc-status` - PLC connection status changes
- `plc-node-update` - Individual node value updates
- `latest-data` - Latest values for all nodes
- `all-data` - Complete historical data
- `plc-list` - List of all PLCs
- `plc-created` - New PLC registered

### Client Can Listen
```javascript
socket.on('opcua:data', (data) => {
  console.log('Node update:', data);
});

socket.on('plc-status', (data) => {
  console.log('PLC status:', data.plcId, data.status);
});
```

## Database Models

### NodeData Schema
```javascript
{
  nodeId: String,      // OPC-UA node identifier
  device: String,      // PLC/device name
  value: Mixed,        // Node value (any type)
  timestamp: Date      // When data was received
}
```

### PLC Schema
```javascript
{
  plcId: String,       // Unique PLC identifier
  name: String,        // Human-readable name
  endpoint: String,    // OPC-UA endpoint URL
  status: String,      // "on" or "off"
  nodes: [{
    nodeId: String,    // OPC-UA node ID
    name: String,      // Human-readable node name
    value: Mixed,      // Current value
    timestamp: Date    // Last update time
  }]
}
```

## Testing

### 1. Start Test Client
```bash
node client.server.js
```

### 2. Test API Endpoints
```bash
# Get all PLCs
curl http://localhost:3000/api/plcs

# Get latest node data
curl http://localhost:3000/api/nodes/latest

# Add manual data
curl -X POST http://localhost:3000/api/nodes \
  -H "Content-Type: application/json" \
  -d '{"nodeId":"test-node","device":"test-plc","value":42}'
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check MONGO_URI in .env file
   - Verify database permissions

2. **OPC-UA Connection Failed**
   - Verify PLC endpoint URLs in plcConfig.json
   - Check network connectivity to PLCs
   - Ensure OPC-UA server is running

3. **Socket.IO Not Working**
   - Check CORS configuration
   - Verify frontend connects to correct port
   - Check browser console for errors

### Debug Mode
Set environment variable for detailed logging:
```bash
DEBUG=* npm run dev
```

## File Structure
```
backend/
├── controllers/
│   ├── node.Controller.js    # Node data operations
│   └── plc.Controller.js     # PLC management
├── models/
│   ├── Node.Data.js         # NodeData schema
│   └── Plc.js               # PLC schema
├── routes/
│   ├── node.routes.js       # Node API routes
│   └── plc.routes.js        # PLC API routes
├── services/
│   └── opcua.service.js     # OPC-UA connection service
├── utils/
│   └── db.js                # Database connection
├── plcConfig.json           # PLC configuration
├── server.js                # Main server file
├── client.server.js         # Test client
└── package.json
```

## Production Deployment

1. Set NODE_ENV=production
2. Use PM2 for process management
3. Configure MongoDB replica set for high availability
4. Set up reverse proxy (nginx) for SSL termination
5. Configure firewall for OPC-UA ports (typically 4840)

```bash
# PM2 deployment
npm install -g pm2
pm2 start server.js --name "opcua-backend"
pm2 save
pm2 startup
```
