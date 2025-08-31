# 🎭 Dynamic PLC Testing Guide

## 🚀 Quick Start - Dynamic PLCs in 30 seconds!

### Step 1: Setup Environment
```bash
cd backend

# Create .env file
echo "PORT=3000" > .env
echo "MONGO_URI=mongodb://localhost:27017/opcua-plc-system" >> .env
echo "USE_SIMULATION=true" >> .env

# Install dependencies (if not done)
npm install
```

### Step 2: Start MongoDB
```bash
# Windows
net start MongoDB

# Or use MongoDB Compass/Docker
```

### Step 3: Start Dynamic PLC Simulator
```bash
npm run dev:sim
```

✅ **Expected Output:**
```
🎭 Starting in SIMULATION mode
✅ MongoDB connected
🏭 Initializing PLC Simulator...
✅ Initialized simulated PLC: plc1 with 3 nodes
✅ Initialized simulated PLC: plc2 with 3 nodes
✅ Initialized simulated PLC: plc3 with 3 nodes
🎯 Created 3 simulated PLCs
🚀 Starting PLC Simulator...
🎲 Randomly activated 2 PLCs: plc1, plc3
✅ PLC Simulator started - Status cycle: 10s, Data update: 2s
✅ Server running on port 3000
🎯 Mode: SIMULATION
```

### Step 4: Open Dynamic Dashboard
1. Open `backend/dynamic-plc-dashboard.html` in your browser
2. Watch the real-time magic! ✨

## 🎯 What You'll See

### **Dynamic PLC Behavior:**
- 🔄 **Auto Status Toggle**: PLCs automatically turn ON/OFF every 10 seconds
- 📊 **Real-time Data**: Dynamic values updating every 2 seconds
- 🏭 **Multiple PLCs**: 3 PLCs with different node types (temp, pressure, speed, etc.)

### **Real-time Dashboard Features:**
- 🎨 **Visual Status**: Color-coded PLC cards (Green=ON, Red=OFF)
- 📈 **Live Metrics**: Total PLCs, Active PLCs, Data points
- 📡 **Activity Log**: Real-time event stream
- 🎛️ **Controls**: Start/Stop simulator, Refresh data

### **Sample Dynamic Data:**
```
📊 PLC 1: ns=2;s=Demo.Dynamic.Scalar.Double = 23.45°C
📊 PLC 1: ns=2;s=Demo.Dynamic.Scalar.Float = 5.67 bar
📊 PLC 2: ns=2;s=Demo.Dynamic.Scalar.UInt32 = 2450 RPM
🔌 PLC plc2: OFF
🔌 PLC plc3: ON
```

## 🎛️ Simulator Controls

### **API Endpoints:**
```bash
# Get simulator status
curl http://localhost:3000/api/plcs/simulator/status

# Start simulator
curl -X POST http://localhost:3000/api/plcs/simulator/start

# Stop simulator
curl -X POST http://localhost:3000/api/plcs/simulator/stop
```

### **Dashboard Controls:**
- ▶️ **Start Simulator**: Begin dynamic simulation
- ⏸️ **Stop Simulator**: Pause all PLCs
- 🔄 **Refresh Data**: Reload PLC data
- 🧹 **Clear Log**: Clear activity log

## ⚙️ Configuration

### **Cycle Timing** (in `plc-simulator.js`):
```javascript
this.cycleInterval = 10000; // 10 seconds - PLC on/off cycle
this.dataInterval = 2000;   // 2 seconds - data generation
```

### **PLC Configuration** (`plcConfig.json`):
- 3 PLCs with realistic industrial nodes
- Temperature, Pressure, Speed, Voltage, Current, Power, Flow, Level, Vibration
- Each node generates realistic dynamic values

## 🔍 Testing Scenarios

### **Scenario 1: Basic Dynamic Testing**
1. Start simulator with `npm run dev:sim`
2. Open dashboard in browser
3. Watch PLCs automatically toggle ON/OFF
4. Observe real-time data changes

### **Scenario 2: API Testing**
```bash
# Test in another terminal
npm run test-api
```

### **Scenario 3: Socket.IO Testing**
```bash
# Console client
npm run client
```

### **Scenario 4: Manual Control**
1. Stop simulator via dashboard
2. Manually start/stop individual PLCs
3. Observe status changes

## 📊 Expected Performance

- **PLC Toggle Frequency**: Every 10 seconds
- **Data Update Rate**: Every 2 seconds per active PLC
- **Real-time Latency**: < 100ms
- **Memory Usage**: ~50MB for 3 PLCs
- **CPU Usage**: < 5% for simulation

## 🐛 Troubleshooting

### **❌ Simulator Not Starting:**
```bash
# Check if MongoDB is running
mongosh --eval "db.runCommand('ping')"

# Check server logs
npm run dev:sim
```

### **❌ Dashboard Not Updating:**
- Refresh browser page
- Check browser console for errors
- Verify server is running on port 3000

### **❌ No PLCs Visible:**
- Check plcConfig.json exists
- Verify simulator is running
- Click "Refresh Data" in dashboard

## 🎯 Key Features Demonstrated

✅ **Dynamic PLC Simulation**
✅ **Real-time Socket.IO Updates**
✅ **MongoDB Data Persistence**
✅ **RESTful API Operations**
✅ **Auto Status Cycling**
✅ **Realistic Data Generation**
✅ **Visual Dashboard**
✅ **Error Handling**

## 🚀 Next Steps

1. **Customize Node Types**: Add your own industrial parameters
2. **Adjust Timing**: Change cycle intervals for different scenarios
3. **Add Alarms**: Implement threshold-based alerts
4. **Data Analytics**: Add charts and trending
5. **Production Mode**: Switch to real OPC-UA PLCs

---

## 🎉 Enjoy Your Dynamic PLC System!

Your PLCs are now living, breathing, and changing autonomously! Perfect for:
- 🎓 **Training**: Learn OPC-UA and industrial monitoring
- 🧪 **Testing**: Test frontend applications
- 🏭 **Demos**: Showcase industrial IoT systems
- 🔬 **Development**: Build and test dashboards
