import { io } from "socket.io-client";
import axios from "axios";

// 🔗 Socket.IO connection
const socket = io("http://localhost:3000"); // Change if using different port or URL

socket.on("connect", () => {
  console.log("✅ Connected to Socket.IO server with ID:", socket.id);
});

socket.on("opcua:data", (data) => {
  console.log("📡 OPC-UA Update:", data);
});

socket.on("plc-status", (data) => {
  console.log("🔌 PLC Status Update:", data);
});

socket.on("plc-node-update", (data) => {
  console.log("📊 PLC Node Update:", data);
});

socket.on("latest-data", (data) => {
  console.log("📈 Latest Data:", data.length, "nodes");
});

socket.on("all-data", (data) => {
  console.log("🗄️ All Historical Data:", data.length, "records");
});

socket.on("plc-list", (data) => {
  console.log("🏭 PLC List:", data.length, "PLCs");
});

socket.on("disconnect", () => {
  console.log("❌ Disconnected from Socket.IO server");
});

// ✅ API Base URL
const BASE_URL = "http://localhost:3000/api/nodes";
const PLC_BASE_URL = "http://localhost:3000/api/plcs"; 

// ✅ Test API Endpoints once at start
const testAPI = async () => {
  try {
    // 1. Get all latest node values
    const allLatest = await axios.get(`${BASE_URL}/latest`);
    console.log("✅ Latest Values:", allLatest.data);

    // 2. Get latest value for a specific node
    const nodeId = "ns=2;s=Demo.Dynamic.Scalar.Float"; // Example nodeId
    const latestByNode = await axios.get(`${BASE_URL}/${encodeURIComponent(nodeId)}/latest`);
    console.log(`✅ Latest for ${nodeId}:`, latestByNode.data);

    // 3. Get range data for a node
    const rangeData = await axios.get(
      `${BASE_URL}/${encodeURIComponent(nodeId)}/history?limit=5`
    );
    console.log(`✅ Range data for ${nodeId}:`, rangeData.data);

    // 4. Test PLC API
    const allPLCs = await axios.get(PLC_BASE_URL);
    console.log("✅ All PLCs:", allPLCs.data);

  } catch (err) {
    console.error("❌ API Test Error:", err.message);
  }
};

// ✅ Function to insert random node data every 5 seconds
const startRandomInsert = () => {
  const nodeId = "ns=2;s=Demo.Dynamic.Scalar.Float"; // Example nodeId
  const device = "SimDevice";

  setInterval(async () => {
    const value = Math.floor(Math.random() * 100);
    try {
      const inserted = await axios.post(BASE_URL, { nodeId, device, value });
      console.log("✅ Inserted Data:", inserted.data);
    } catch (err) {
      console.error("❌ Insert Error:", err.message);
    }
  }, 5000);
};

// Run API test after short delay
setTimeout(() => {
  testAPI();
  startRandomInsert(); // Start continuous random insert
}, 2000);

// client.server.js
socket.emit("plc-status", { plcId: "plc1", status: "on" });
socket.emit("plc-node-update", { plcId: "plc1", nodeId: "ns=2;s=Demo.Dynamic.Scalar.Double", value: 42, timestamp: new Date() });
