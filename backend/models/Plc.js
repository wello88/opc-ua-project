import mongoose from "mongoose";

const plcSchema = new mongoose.Schema({
  plcId: { type: String, required: true, unique: true },
  name: String,
  endpoint: String,
  status: { type: String, enum: ["on", "off"], default: "off" },
  nodes: [
    {
      nodeId: String,
      name: String,
      value: mongoose.Schema.Types.Mixed,
      timestamp: Date
    }
  ]
});

export default mongoose.model("PLC", plcSchema);