import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ["user", "assistant"], required: true },
  text: { type: String, required: true, maxLength: 2400 },
  requestId: { type: String, required: true },
}, { _id: false });

const mentorChatSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  scope: { type: String, required: true, maxLength: 100 },
  messages: { type: [messageSchema], default: [] },
}, { timestamps: true });

mentorChatSchema.index({ userId: 1, scope: 1 }, { unique: true });

export default mongoose.models.MentorChat || mongoose.model("MentorChat", mentorChatSchema);
