import mongoose from "mongoose";

const objectId = mongoose.Schema.Types.ObjectId;
const answerSchema = new mongoose.Schema({
  questionId: objectId,
  choice: { type: Number, min: 0, max: 3 },
  question: { type: String, required: true, trim: true },
  concept: { type: String, required: true, trim: true },
  correct: { type: Boolean, required: true },
  answeredAt: { type: Date, default: Date.now },
}, { _id: false });

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  concept: { type: String, required: true },
  options: { type: [String], required: true },
  correctIndex: { type: Number, required: true, min: 0, max: 3 },
  explanation: { type: String, required: true },
});

const questAttemptSchema = new mongoose.Schema({
  userId: { type: objectId, ref: "User", required: true, index: true },
  skillId: { type: objectId, ref: "Skill" },
  skillName: { type: String, required: true, trim: true, maxLength: 80 },
  category: { type: String, maxLength: 50 },
  requestId: String,
  verified: { type: Boolean, default: false },
  difficulty: {
    type: String,
    enum: ["beginner", "intermediate", "advanced"],
    required: true,
  },
  status: {
    type: String,
    enum: ["in_progress", "completed"],
    default: "in_progress",
  },
  questions: { type: [questionSchema], select: false, default: [] },
  answers: { type: [answerSchema], default: [] },
  correctAnswers: { type: Number, default: 0, min: 0 },
  totalAnswers: { type: Number, default: 0, min: 0 },
  xpEarned: { type: Number, default: 0, min: 0 },
  scorePercent: { type: Number, default: null },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null },
}, { timestamps: true });

questAttemptSchema.index(
  { userId: 1, requestId: 1 },
  { unique: true, partialFilterExpression: { requestId: { $type: "string" } } },
);
questAttemptSchema.index({ userId: 1, skillName: 1, status: 1, completedAt: -1 });
questAttemptSchema.index({ userId: 1, status: 1, completedAt: -1 });

export default mongoose.models.QuestAttempt ||
  mongoose.model("QuestAttempt", questAttemptSchema);
