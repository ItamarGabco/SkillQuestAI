import mongoose from "mongoose";

const aiRequestSchema = new mongoose.Schema({
  _id: String,
  owner: String,
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});
aiRequestSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.AiRequest ||
  mongoose.model("AiRequest", aiRequestSchema);

