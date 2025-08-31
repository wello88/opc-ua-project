import pkg from "node-opcua";
import EventEmitter from "events";
import NodeData from "../models/Node.Data.js";
import fs from "fs";
import PlcModel from "../models/Plc.js"; // Import the PlcModel

const { OPCUAClient, AttributeIds, TimestampsToReturn, resolveNodeId } = pkg;

class OPCUAService extends EventEmitter {
  constructor(name, endpointUrl, nodeIds, io) {
    super();
    this.name = name;
    this.endpointUrl = endpointUrl;
    this.nodeIds = nodeIds;
    this.client = OPCUAClient.create({ endpointMustExist: false });
    this.session = null;
    this.subscription = null;
    this.io = io;
    this.isConnected = false;
  }

  async connect() {
    try {
      console.log(`🔗 Connecting to ${this.name} at ${this.endpointUrl}`);
      await this.client.connect(this.endpointUrl);
      this.isConnected = true;
      console.log(`✅ Connected to ${this.name}`);
      await this.createSession();

      // Update PLC status to "on" in the database
      await PlcModel.updateOne({ plcId: this.name }, { status: "on" }, { upsert: true });
      // Emit PLC status to frontend
      this.io.emit("plc-status", { plcId: this.name, status: "on" });
    } catch (error) {
      console.error(`❌ Error connecting to ${this.name}:`, error.message);
      this.reconnect();
    }
  }

  async createSession() {
    try {
      this.session = await this.client.createSession();
      console.log(`✅ Session created for ${this.name}`);
      await this.createSubscription();
    } catch (error) {
      console.error(`❌ Error creating session for ${this.name}:`, error.message);
      this.reconnect();
    }
  }

  async createSubscription() {
    try {
      this.subscription = await this.session.createSubscription2({
        requestedPublishingInterval: 1000,
        requestedLifetimeCount: 100,
        requestedMaxKeepAliveCount: 10,
        maxNotificationsPerPublish: 10,
        publishingEnabled: true,
        priority: 10,
      });

      console.log(`✅ Subscription created for ${this.name}`);

      for (const nodeId of this.nodeIds) {
        const itemToMonitor = {
          nodeId: resolveNodeId(nodeId),
          attributeId: AttributeIds.Value,
        };

        const parameters = {
          samplingInterval: 1000,
          discardOldest: true,
          queueSize: 10,
        };

        const monitoredItem = await this.subscription.monitor(
          itemToMonitor,
          parameters,
          TimestampsToReturn.Both
        );

        monitoredItem.on("changed", async (dataValue) => {
          const value = dataValue.value.value;
          const timestamp = new Date();

          console.log(`📡 ${this.name} | ${nodeId}: ${value}`);

          // ✅ Save to DB
          await NodeData.create({ nodeId, device: this.name, value, timestamp });

          // ✅ Emit to frontend via Socket.IO
          if (this.io) {
            this.io.emit("opcua:data", {
              device: this.name,
              nodeId,
              value,
              timestamp,
            });
          }

          // Update PLC model with the new value and timestamp
          await PlcModel.updateOne(
            { plcId: this.name, "nodes.nodeId": nodeId },
            { $set: { "nodes.$.value": value, "nodes.$.timestamp": timestamp } }
          );
          this.io.emit("plc-node-update", { plcId: this.name, nodeId, value, timestamp });
        });
      }
    } catch (error) {
      console.error(`❌ Error creating subscription for ${this.name}:`, error.message);
      this.reconnect();
    }
  }

  async reconnect() {
    console.log(`🔄 Reconnecting ${this.name} in 5 seconds...`);
    this.isConnected = false;
    
    // Update PLC status to "off" in the database during reconnection
    try {
      await PlcModel.updateOne({ plcId: this.name }, { status: "off" });
      this.io.emit("plc-status", { plcId: this.name, status: "off" });
    } catch (error) {
      console.error(`❌ Error updating PLC status during reconnect:`, error.message);
    }
    
    setTimeout(() => this.connect(), 5000);
  }

  async disconnect() {
    try {
      if (this.session) {
        await this.session.close();
        console.log(`✅ Session closed for ${this.name}`);
      }
      await this.client.disconnect();
      console.log(`🛑 Disconnected ${this.name}`);

      // Update PLC status to "off" in the database
      await PlcModel.updateOne({ plcId: this.name }, { status: "off" });
      // Emit PLC status to frontend
      this.io.emit("plc-status", { plcId: this.name, status: "off" });
    } catch (error) {
      console.error(`❌ Error disconnecting ${this.name}:`, error.message);
    }
  }
}

let opcInstances = [];

/**
 * ✅ Initialize PLC in database
 */
const initializePLCInDB = async (plcConfig) => {
  try {
    const plcId = plcConfig.name || plcConfig.id;
    const nodes = plcConfig.nodes.map(node => ({
      nodeId: node.id || node.nodeId || node,
      name: node.name || "Unknown",
      value: null,
      timestamp: null
    }));

    await PlcModel.findOneAndUpdate(
      { plcId },
      {
        plcId,
        name: plcConfig.name || plcConfig.id,
        endpoint: plcConfig.endpoint,
        status: "off", // Will be updated to "on" when connected
        nodes
      },
      { upsert: true, new: true }
    );
    
    console.log(`✅ Initialized PLC ${plcId} in database`);
  } catch (error) {
    console.error(`❌ Error initializing PLC ${plcConfig.name || plcConfig.id} in database:`, error.message);
  }
};

/**
 * ✅ Start OPC UA service for all PLCs in plcConfig.json
 */
export const startAllPLCServices = async (io) => {
  try {
    const configPath = "./plcConfig.json";

    if (!fs.existsSync(configPath)) {
      console.warn("⚠️ plcConfig.json not found! Creating default config...");
      fs.writeFileSync(
        configPath,
        JSON.stringify(
          [
            {
              name: "TestPLC",
              endpoint: "opc.tcp://localhost:4840",
              nodes: ["ns=2;s=Demo.Dynamic.Scalar.Int32"],
            },
          ],
          null,
          2
        )
      );
    }

    const configData = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    const plcConfig = configData.plcs || configData; // Handle both formats

    if (!Array.isArray(plcConfig) || plcConfig.length === 0) {
      throw new Error("PLC config is empty or invalid");
    }

    for (const plc of plcConfig) {
      if (!plc.endpoint || !plc.nodes) {
        console.warn(`⚠️ Skipping invalid PLC config: ${JSON.stringify(plc)}`);
        continue;
      }
      // Extract nodeIds from nodes array
      const nodeIds = plc.nodes.map(node => node.id || node.nodeId || node);
      
      // Initialize PLC in database
      try {
        await initializePLCInDB(plc);
      } catch (error) {
        console.error(`❌ Failed to initialize PLC ${plc.name || plc.id} in database:`, error.message);
      }
      
      const service = new OPCUAService(plc.name || plc.id, plc.endpoint, nodeIds, io);
      service.connect();
      opcInstances.push(service);
    }

    console.log(`✅ Started OPC UA services for ${opcInstances.length} PLC(s)`);
  } catch (error) {
    console.error("❌ Error starting PLC services:", error.message);
  }
};

/**
 * ✅ Stop all OPC UA services
 */
export const stopAllPLCServices = async () => {
  for (const service of opcInstances) {
    await service.disconnect();
  }
  opcInstances = [];
};

export default OPCUAService;
