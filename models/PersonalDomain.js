import mongoose from "mongoose";

const personalDomainSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, maxLength: 50 },
  nameKey: { type: String, required: true },
}, { timestamps: true });

personalDomainSchema.index({ userId: 1, nameKey: 1 }, { unique: true });

export default mongoose.models.PersonalDomain ||
  mongoose.model("PersonalDomain", personalDomainSchema);
