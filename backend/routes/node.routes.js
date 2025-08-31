import { Router } from "express";
import {
  getAllLatest,
  getLatestByNode,
  getDataRange,
  addNodeData,
  deleteOldData,
  getAllDataRealtime,
  getLatestByDevice,
  getAllDataByDevice
} from "../controllers/node.Controller.js";

const router = Router();

// All routes start with /api/nodes
router.get("/latest", getAllLatest); 
router.get("/:nodeId/latest", getLatestByNode); 
router.get("/:nodeId/history", getDataRange); 
router.post("/", addNodeData); 
router.delete("/cleanup", deleteOldData); 
router.get("/realtime", getAllDataRealtime);
router.get("/LatestByDevice/:device", getLatestByDevice);
router.get("/allDataByDevice/:device",getAllDataByDevice)




export default router;
