import mongoose from "mongoose";

const nodeDataSchema = new mongoose.Schema(
  {
    nodeId: { type: String, required: true, index: true },
    device: { type: String, required: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    timestamp: { type: Date, required: true }
  },
  { timestamps: true }
);

export default mongoose.model("NodeData", nodeDataSchema);
