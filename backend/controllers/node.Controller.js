import NodeData from "../models/Node.Data.js";

// ✅ Get all latest values for all nodes
export const getAllLatest = async (req, res) => {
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
    const latest = await NodeData.aggregate(pipeline);
    res.status(200).json(latest);
  } catch (error) {
    console.error("Error fetching latest nodes:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// ✅ Get latest value for a specific node
export const getLatestByNode = async (req, res) => {
  try {
    const { nodeId } = req.params;
    const latest = await NodeData.findOne({ nodeId }).sort({ timestamp: -1 }).lean();
    if (!latest) return res.status(404).json({ message: "Node not found" });
    
    // Emit to all clients if io is available
    if (req.io) {
      req.io.emit("new-node-data", latest);
    }
    res.status(200).json(latest);
  } catch (error) {
    console.error("Error fetching node:", error);
    res.status(500).json({ message: "Server Error" });
  }
};


//get latest by device name:
 export const getLatestByDevice = async (req, res) => {
  try {
    const { device } = req.params;
    const latest = await NodeData.findOne({ device }).sort({ timestamp: -1 }).lean();
    if (!latest) return res.status(404).json({ message: "Device not found" });
    res.status(200).json(latest);
  } catch (error) {
    console.error("Error fetching device:", error);
    res.status(500).json({ message: "Server Error" });
  }
};


// ✅ Get historical data for nodeId with optional time range
export const getDataRange = async (req, res) => {
  try {
    const { nodeId } = req.params;
    const { from, to, limit = 100 } = req.query;

    const query = { nodeId };
    if (from || to) query.timestamp = {};
    if (from) query.timestamp.$gte = new Date(from);
    if (to) query.timestamp.$lte = new Date(to);

    const data = await NodeData.find(query)
      .sort({ timestamp: -1 })
      .limit(Number(limit))
      .lean();

    res.status(200).json(data);
  } catch (error) {
    console.error("Error fetching data range:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// ✅ Add new data manually
export const addNodeData = async (req, res) => {
  try {
    const { nodeId, device, value } = req.body;
    if (!nodeId || !device || value === undefined) {
      return res.status(400).json({ message: "nodeId, device and value are required" });
    }
    const doc = new NodeData({ nodeId, device, value, timestamp: new Date() });
    await doc.save();

    // Emit new data to all clients
    if (req.io) {
      req.io.emit("new-node-data", doc);
    }

    res.status(201).json(doc);
  } catch (error) {
    console.error("Error adding node data:", error);
    res.status(500).json({ message: "Server Error" });
  }
};




// ✅ Delete old data
export const deleteOldData = async (req, res) => {
  try {
    const { before } = req.query;
    if (!before) return res.status(400).json({ message: "before query param required" });

    const result = await NodeData.deleteMany({ timestamp: { $lt: new Date(before) } });
    res.status(200).json({ deleted: result.deletedCount });
  } catch (error) {
    console.error("Error deleting old data:", error);
    res.status(500).json({ message: "Server Error" });
  }
};



export const getAllDataRealtime = async (req, res) => {
  try {
    const { io } = req; // we pass io via middleware
    const allData = await NodeData.find().sort({ timestamp: -1 }).lean();

    // emit to all connected clients
    if (io) {
      io.emit("all-data", allData);
    }

    res.status(200).json(allData);
  } catch (error) {
    console.error("Error fetching all data realtime:", error);
    res.status(500).json({ message: "Server Error" });
  }
};


//get all data for a specific device

export const getAllDataByDevice = async (req, res) => {
  try {
    const { device } = req.params;
    const data = await NodeData.find({ device }).sort({ timestamp: -1 }).lean();
    if (!data || data.length === 0) {
      return res.status(404).json({ message: "No data found for this device" });
    } else {
      res.status(200).json(data);
    }
  } catch (error) {
    console.error("Error fetching data by device:", error);
    res.status(500).json({ message: "Server Error" });
  }
};