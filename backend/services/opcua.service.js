import pkg from "node-opcua";
import EventEmitter from "events";
import OpcuaData from "../models/Node.Data.js";
import { io } from "../server.js";
import NodeData from "../models/Node.Data.js";
const { OPCUAClient, AttributeIds, TimestampsToReturn, resolveNodeId } = pkg;

class OPCUAService extends EventEmitter {
  constructor(endpointUrl, nodeIds, io) {
    super();
    this.endpointUrl = endpointUrl;
    this.nodeIds = nodeIds;
    this.client = OPCUAClient.create({ endpointMustExist: false });
    this.session = null;
    this.subscription = null;
    this.io = io;
  }

  async connect() {
    try {
      console.log(`Connecting to OPC UA Server: ${this.endpointUrl}`);
      await this.client.connect(this.endpointUrl);
      console.log("✅ Connected to OPC UA Server");

      this.client.on("connection_lost", () => {
        console.warn("⚠️ Connection lost. Reconnecting...");
        this.reconnect();
      });

      this.client.on("backoff", (retry, delay) => {
        console.log(`Retrying connection (#${retry}) in ${delay / 1000}s`);
      });

      await this.createSession();
    } catch (error) {
      console.error("❌ Error connecting to OPC UA:", error.message);
      this.reconnect();
    }
  }

  async createSession() {
    try {
      this.session = await this.client.createSession();
      console.log("✅ Session created");
      await this.createSubscription();
    } catch (error) {
      console.error("❌ Error creating session:", error.message);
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

      console.log("✅ Subscription created");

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

        const monitoredItem = await this.subscription.monitor(itemToMonitor, parameters, TimestampsToReturn.Both);

        monitoredItem.on("changed", async (dataValue) => {
          const value = dataValue.value.value;
          const timestamp = new Date();

          console.log(`📡 ${nodeId}: ${value}`);

          // ✅ Save to MongoDB
          await OpcuaData.create({ nodeId, value, timestamp });

          // ✅ Emit via Socket.IO
          this.io.emit("new-node-data", { nodeId, value, timestamp });
        });
      }
    } catch (error) {
      console.error("❌ Error creating subscription:", error.message);
      this.reconnect();
    }
  }

  async reconnect() {
    console.log("🔄 Reconnecting in 5 seconds...");
    setTimeout(() => this.connect(), 5000);
  }
}
export const saveAndEmitNodeData = async (nodeId, device, value) => {
  const doc = new NodeData({ nodeId, device, value, timestamp: new Date() });
  await doc.save();
  io.emit("node-update", doc); // ✅ Emit update to all clients
};
let opcServiceInstance;

export const startOPCService = (io) => {
  const endpointUrl = process.env.OPCUA_ENDPOINT || "opc.tcp://localhost:4840";
  const nodeIds = process.env.NODE_IDS ? process.env.NODE_IDS.split(",") : ["ns=2;s=Demo.Dynamic.Scalar.Float"];
  opcServiceInstance = new OPCUAService(endpointUrl, nodeIds, io);
  return opcServiceInstance.connect();
};

export const stopOPCService = async () => {
  if (opcServiceInstance && opcServiceInstance.client) {
    await opcServiceInstance.client.disconnect();
    console.log("OPC UA service stopped");
  }
};
