import { Router } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  getAllPLCs,
  getPLCById,
  updatePLCStatus,
  updatePLCNode,
  createPLC,
  deletePLC,
  addNodeToPLC,
  getPLCNodes
} from "../controllers/plc.Controller.js";

const Plcrouter = Router();

// Handle __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to PLC config file
const plcConfigPath = path.join(__dirname, "../plcConfig.json");

// Database-based PLC routes
Plcrouter.get("/", getAllPLCs);
Plcrouter.get("/:plcId", getPLCById);
Plcrouter.post("/", createPLC);
Plcrouter.put("/:plcId/status", updatePLCStatus);
Plcrouter.put("/:plcId/nodes/:nodeId", updatePLCNode);
Plcrouter.delete("/:plcId",deletePLC);
Plcrouter.post("/add-node-to-plc/:plcId",addNodeToPLC)
Plcrouter.put("/update-plc-nodes/:plcId/:nodeId",updatePLCNode);
Plcrouter.get("/get-plc-by-id/:plcId",getPLCNodes);

// Configuration file route (for setup/configuration purposes)
Plcrouter.get("/config/file", (req, res) => {
  try {
    if (!fs.existsSync(plcConfigPath)) {
      return res.status(404).json({ error: "PLC configuration file not found" });
    }

    const plcConfig = JSON.parse(fs.readFileSync(plcConfigPath, "utf-8"));
    res.json(plcConfig);
  } catch (error) {
    console.error("Error reading PLC config:", error);
    res.status(500).json({ error: "Failed to load PLC configuration" });
  }
});

// Simulator control routes
Plcrouter.get("/simulator/status", (req, res) => {
  try {
    const status = req.plcSimulator ? req.plcSimulator.getStatus() : { isRunning: false };
    res.json(status);
  } catch (error) {
    console.error("Error getting simulator status:", error);
    res.status(500).json({ error: "Failed to get simulator status" });
  }
});

Plcrouter.post("/simulator/start", (req, res) => {
  try {
    if (!req.plcSimulator) {
      return res.status(400).json({ error: "Simulator not available" });
    }
    
    req.plcSimulator.start();
    res.json({ message: "Simulator started", status: req.plcSimulator.getStatus() });
  } catch (error) {
    console.error("Error starting simulator:", error);
    res.status(500).json({ error: "Failed to start simulator" });
  }
});

Plcrouter.post("/simulator/stop", (req, res) => {
  try {
    if (!req.plcSimulator) {
      return res.status(400).json({ error: "Simulator not available" });
    }
    
    req.plcSimulator.stop();
    res.json({ message: "Simulator stopped", status: req.plcSimulator.getStatus() });
  } catch (error) {
    console.error("Error stopping simulator:", error);
    res.status(500).json({ error: "Failed to stop simulator" });
  }
});

export default Plcrouter;
