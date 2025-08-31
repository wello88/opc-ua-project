# 🪟 Windows Setup Guide for Dynamic PLC System

## 🚀 Quick Windows Setup (2 minutes)

### Step 1: Create Environment File
```cmd
cd backend
echo PORT=3000 > .env
echo MONGO_URI=mongodb://localhost:27017/opcua-plc-system >> .env
echo USE_SIMULATION=true >> .env
```

### Step 2: Install Dependencies
```cmd
npm install
```

### Step 3: Start MongoDB
```cmd
# Option A: Windows Service
net start MongoDB

# Option B: MongoDB Compass (GUI)
# Just open MongoDB Compass

# Option C: Docker
docker run -d -p 27017:27017 --name mongodb mongo
```

### Step 4: Start Dynamic PLC Simulator
```cmd
# Method 1: Use regular dev script (will use .env file)
npm run dev

# Method 2: Install cross-env and use sim script
npm install cross-env
npm run dev:sim

# Method 3: Direct simulation start
npm run dev
```

## 🎯 Expected Output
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

## 📱 Open Dashboard
1. Open browser
2. Navigate to: `file:///C:/Users/abdow/Desktop/opc-ua-project/backend/dynamic-plc-dashboard.html`
3. Or simply double-click `dynamic-plc-dashboard.html`

## 🔧 Alternative Methods

### Method A: PowerShell
```powershell
$env:USE_SIMULATION="true"
npm run dev
```

### Method B: CMD with set
```cmd
set USE_SIMULATION=true && npm run dev
```

### Method C: Use .env file (recommended)
Create `.env` file with content:
```
PORT=3000
MONGO_URI=mongodb://localhost:27017/opcua-plc-system
USE_SIMULATION=true
```

Then just run:
```cmd
npm run dev
```

## 🧪 Testing
```cmd
# Test API
npm run test-api

# Test console client  
npm run client

# Check system
npm run check
```

## 🎭 What You'll See in Dashboard
- 🏭 3 PLCs automatically turning ON/OFF every 10 seconds
- 📊 Real-time data updating every 2 seconds
- 🎨 Color-coded status indicators
- 📡 Live activity log
- 🎛️ Simulator controls

## 🐛 Troubleshooting

### MongoDB Not Starting
```cmd
# Check if MongoDB service exists
sc query MongoDB

# Start MongoDB service
net start MongoDB

# Or install MongoDB Community Server from:
# https://www.mongodb.com/try/download/community
```

### Port 3000 Already in Use
```cmd
# Kill process on port 3000
npx kill-port 3000

# Or change port in .env file
echo PORT=3001 > .env
```

### Node Modules Issues
```cmd
# Clean install
rm -rf node_modules
npm install
```

## ✅ Success Checklist
- [ ] .env file created with USE_SIMULATION=true
- [ ] MongoDB running (check with MongoDB Compass)
- [ ] npm run dev starts without errors
- [ ] Dashboard shows dynamic PLCs
- [ ] PLCs toggle ON/OFF every 10 seconds
- [ ] Real-time data flowing

## 🎉 Enjoy Your Dynamic PLCs!
Your PLCs are now living and breathing automatically! 
Perfect for testing, demos, and learning industrial IoT.
