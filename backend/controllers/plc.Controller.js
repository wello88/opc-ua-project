import PlcModel from "../models/Plc.js";

// ✅ Get all PLCs with their status and nodes
export const getAllPLCs = async (req, res) => {
  try {
    const plcs = await PlcModel.find().lean();
    res.status(200).json(plcs);
  } catch (error) {
    console.error("Error fetching PLCs:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// ✅ Get specific PLC by ID
export const getPLCById = async (req, res) => {
  try {
    const { plcId } = req.params;
    const plc = await PlcModel.findOne({ plcId });
    
    if (!plc) {
      return res.status(404).json({ message: "PLC not found" });
    }
    
    res.status(200).json(plc);
  } catch (error) { 
    console.error("Error fetching PLC:", error);
    res.status(500).json({ message: "Server Error" });
  }
};


// ✅ Update PLC status
export const updatePLCStatus = async (req, res) => {
  try {
    const { plcId } = req.params;
    const { status } = req.body;
    
    if (!["on", "off"].includes(status)) {
      return res.status(400).json({ message: "Status must be 'on' or 'off'" });
    }
    const plcExist = await PlcModel.findOne({ plcId });
    if (!plcExist) {
      return res.status(404).json({ message: "PLC not found" });
    }

    const plc = await PlcModel.findOneAndUpdate(
      { plcId },
      { status },
      { new: true, upsert: true }
    );
    
    // Emit status change to all clients
    if (req.io) {
      req.io.emit("plc-status", { plcId, status });
    }
    
    res.status(200).json(plc);
  } catch (error) {
    console.error("Error updating PLC status:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// ✅ Update specific node value in a PLC
export const updatePLCNode = async (req, res) => {
  try {
    const { plcId, nodeId } = req.params;
    const { value,name } = req.body;
    
    const timestamp = new Date();
    
    const plc = await PlcModel.findOneAndUpdate(
      { plcId, "nodes.nodeId": nodeId },
      { 
        $set: { 
          "nodes.$.value": value, 
          "nodes.$.name": name,
          "nodes.$.timestamp": timestamp 
        } 
      },
      { new: true }
    );
    
    if (!plc) {
      return res.status(404).json({ message: "PLC or Node not found" });
    }
    
    // Emit node update to all clients
    if (req.io) {
      req.io.emit("plc-node-update", { plcId, nodeId, value,name, timestamp });
    }
    
    res.status(200).json(plc);
  } catch (error) {
    console.error("Error updating PLC node:", error);
    res.status(500).json({ message: "Server Error" });
  }
};



// ✅ Create or register a new PLC
export const createPLC = async (req, res) => {
  try {
    const { plcId, name, endpoint, nodes } = req.body;
    
    if (!plcId || !name || !endpoint) {
      return res.status(400).json({ 
        message: "plcId, name, and endpoint are required" 
      });
    }
    
    const existingPLC = await PlcModel.findOne({ plcId });
    if (existingPLC) {
      return res.status(409).json({ message: "PLC already exists" });
    }

    const plc = new PlcModel({
      plcId,
      name,
      endpoint,
      status: "off",
      nodes: nodes || []
    });
    
    await plc.save();
    
    // Emit new PLC to all clients
    if (req.io) {
      req.io.emit("plc-created", plc);
    }
    
    res.status(201).json(plc);
  } catch (error) {
    console.error("Error creating PLC:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

//delete plc
export const deletePLC = async (req, res) => {
  try {
    const { plcId } = req.params;
    const plc = await PlcModel.findOneAndDelete({ plcId });
    if (!plc) {
      return res.status(404).json({ message: "PLC not found" });
    }
    // Emit PLC deletion to all clients
    if (req.io) {
      req.io.emit("plc-deleted", { plcId });
    }
    res.status(200).json({ message: "PLC deleted" });
  } catch (error) {
    console.error("Error deleting PLC:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Add a new node to an existing PLC
export const addNodeToPLC = async (req, res) => {
  try {
    const { plcId } = req.params;
    const { nodeId, name,value } = req.body;
    if (!nodeId || !name) {
      return res.status(400).json({ message: "nodeId and name are required" });
    }
    const plc = await PlcModel.findOneAndUpdate(
      { plcId },
      { $push: { nodes: { nodeId, name, value, timestamp: Date.now() } } },
      { new: true }
    );
    if (!plc) {
      return res.status(404).json({ message: "PLC not found" });
    }
    res.status(200).json(plc);
  } catch (error) {
    console.error("Error adding node to PLC:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
    
//get nodes of a plc
export const getPLCNodes = async (req, res) => {
  try {
    const { plcId } = req.params;
    const plc = await PlcModel.findOne({ plcId }).lean();
    if (!plc) {
      return res.status(404).json({ message: "PLC not found" });
    }
    res.status(200).json(plc.nodes);
  } catch (error) {
    console.error("Error fetching PLC nodes:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
