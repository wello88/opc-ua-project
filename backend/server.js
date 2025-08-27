import "dotenv/config";
import express from "express";
import http from "http";
import { Server as IOServer } from "socket.io";
import connectDB from "./utils/db.js";
import nodeRoutes from "./routes/node.routes.js";
import { startOPCService } from "./services/opcua.service.js";
import dotenv from "dotenv";
import cors from "cors";
import NodeData from "./models/Node.Data.js";
dotenv.config();

const app = express();
const server = http.createServer(app);

export const io = new IOServer(server, {
  cors: { origin: "*" } // match React dev server
});
app.use(cors({
  origin: "*", // React port
  methods: ["GET", "POST", "DELETE"],
}));
app.use(express.json());
app.use("/api/nodes", nodeRoutes);

// Socket.io connection logging
io.on("connection", (socket) => {
  console.log("Client connected", socket.id);

  socket.on("get-latest-data", async () => {
    try {

      const pipeline = [
        { $sort: { timestamp: -1 } },
        {
          $group: {
            _id: "$nodeId",
            value: { $first: "$value" },
            timestamp: { $first: "$timestamp" },
            device: { $first: "$device" }
          }
        }
      ];
      console.log("Fetching latest data for socket:", socket.id);

      const latest = await NodeData.aggregate(pipeline);
      console.log("Latest data:", latest);

      socket.emit("latest-data", latest);
    } catch (error) {
          console.error(error);

      socket.emit("latest-data", []);
    }
  });

  socket.on("disconnect", () => console.log("Client disconnected", socket.id));
});

// Start everything
const start = async () => {
  try {
    await connectDB();

    // Start OPC-UA service and emit data changes via Socket.IO
    startOPCService(io);

    const port = process.env.PORT || 3000;
    server.listen(port, () => console.log(`✅ Server running on port ${port}`));
  } catch (err) {
    console.error("❌ Server start error:", err.message);
  }
};
// attach io to req
app.use((req, res, next) => {
  req.io = io;
  next();
});


start();

export default server;