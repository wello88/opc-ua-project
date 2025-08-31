import "dotenv/config";
import express from "express";
import http from "http";
import { Server as IOServer } from "socket.io";
import connectDB from "./utils/db.js";
import nodeRoutes from "./routes/node.routes.js";
import Plcrouter from "./routes/plc.routes.js";
import { startAllPLCServices } from "./services/opcua.service.js";
import PLCSimulator from "./services/plc-simulator.js";
import fs from "fs";
import dotenv from "dotenv";
import cors from "cors";
import NodeData from "./models/Node.Data.js";
import PlcModel from "./models/Plc.js"; 

dotenv.config();

const app = express();
const server = http.createServer(app);

export const io = new IOServer(server, {
  cors: { origin: "*" } 
});



app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
}));


app.use(express.json());


// Attach io and simulator to request if needed in routes
app.use((req, res, next) => {
  req.io = io;
  req.plcSimulator = plcSimulator;
  next();
});

// Routes
app.use("/api/nodes", nodeRoutes);
app.use("/api/plcs", Plcrouter);


// Socket.io connection
io.on("connection", async (socket) => {
  console.log("Client connected:", socket.id);

  try {
    // Send latest values immediately on connection
    const latestNodes = await NodeData.aggregate([
      { $sort: { timestamp: -1 } },
      {
        $group: {
          _id: "$nodeId",
          value: { $first: "$value" },
          timestamp: { $first: "$timestamp" },
          device: { $first: "$device" }
        }
      }
    ]);
    socket.emit("latest-data", latestNodes);

    // Send all historical data
    const allData = await NodeData.find().sort({ timestamp: -1 }).lean();
    socket.emit("all-data", allData);

    // Send all PLCs and their status/nodes
    const plcs = await PlcModel.find().lean();
    socket.emit("plc-list", plcs);

  } catch (err) {
    console.error("Error sending initial data to socket:", err);
    socket.emit("latest-data", []);
    socket.emit("all-data", []);
  }

  // Optional: client can request latest data manually
  socket.on("get-latest-data", async () => {
    try {
      const latest = await NodeData.aggregate([
        { $sort: { timestamp: -1 } },
        {
          $group: {
            _id: "$nodeId",
            value: { $first: "$value" },
            timestamp: { $first: "$timestamp" },
            device: { $first: "$device" }
          }
        }
      ]);
      socket.emit("latest-data", latest);
    } catch (error) {
      console.error(error);
      socket.emit("latest-data", []);
    }
  });

  socket.on("disconnect", () => console.log("Client disconnected:", socket.id));
});

// Create PLC Simulator instance
const plcSimulator = new PLCSimulator(io);

// Start everything
const start = async () => {
  try {
    await connectDB();

    // Check if we should use simulation or real OPC-UA
    const useSimulation = process.env.USE_SIMULATION !== 'false'; // Default to simulation
    
    if (useSimulation) {
      console.log('🎭 Starting in SIMULATION mode');
      
      // Load PLC configuration
      const configPath = "./plcConfig.json";
      if (fs.existsSync(configPath)) {
        const configData = JSON.parse(fs.readFileSync(configPath, "utf-8"));
        const plcConfig = configData.plcs || configData;
        
        // Initialize and start simulator
        await plcSimulator.initializePLCs(plcConfig);
        plcSimulator.start();
        
        console.log('✅ PLC Simulator started');
      } else {
        console.warn('⚠️ No plcConfig.json found for simulation');
      }
    } else {
      console.log('🏭 Starting in REAL OPC-UA mode');
      // Start real OPC-UA services
      await startAllPLCServices(io);
    }

    const port = process.env.PORT || 3000;
    server.listen(port, () => {
      console.log(`✅ Server running on port ${port}`);
      console.log(`🎯 Mode: ${useSimulation ? 'SIMULATION' : 'REAL OPC-UA'}`);
    });
  } catch (err) {
    console.error("❌ Server start error:", err.message);
  }
};



start();

export default server;
