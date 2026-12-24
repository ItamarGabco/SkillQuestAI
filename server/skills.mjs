import { Router } from "express";
import mongoose from "mongoose";
import Skill from "../models/Skill.js";
import QuestAttempt from "../models/QuestAttempt.js";
import { skillNameFilter } from "../lib/learningNames.js";
import { requireAuth } from "./auth.mjs";
import { parseSkill } from "./skillInput.mjs";

const router = Router();
router.use(requireAuth);

router.param("id", (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    res.status(400).json({ error: "מזהה סקיל לא תקין" });
    return;
  }
  next();
});

function scope(req) {
  return { _id: req.params.id, userId: req.user.id };
}

function missingSkill(res) {
  return res.status(404).json({ error: "הסקיל לא נמצא" });
}

function duplicateSkill(res) {
  return res.status(409).json({ error: "סקיל בשם זה כבר קיים" });
}

function hasHistory(skill) {
  return QuestAttempt.exists({
    userId: skill.userId,
    $or: [{ skillId: skill._id }, { skillName: skill.name }],
  });
}

router.get("/", async (req, res) => {
  const skills = await Skill.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
  res.json({ skills });
});

router.get("/:id", async (req, res) => {
  const skill = await Skill.findOne(scope(req)).lean();
  if (!skill) return missingSkill(res);
  res.json({ skill });
});

router.post("/", async (req, res) => {
  const { values, error } = parseSkill(req.body);
  if (error) return res.status(400).json({ error });

  const userId = req.user.id;
  if (await Skill.exists({ userId, ...skillNameFilter(values.name) })) return duplicateSkill(res);
  const skill = await Skill.create({ userId, category: "כללי", ...values });
  res.status(201).json({ skill });
});

router.patch("/:id", async (req, res) => {
  const { values, error } = parseSkill(req.body, true);
  if (error) return res.status(400).json({ error });

  const filter = scope(req);
  const current = await Skill.findOne(filter).lean();
  if (!current) return missingSkill(res);

  if (values.name && values.name !== current.name) {
    if (await hasHistory(current)) {
      return res.status(409).json({ error: "לא ניתן לשנות שם סקיל עם היסטוריית תרגול" });
    }
    if (await Skill.exists({
      userId: filter.userId, _id: { $ne: current._id }, ...skillNameFilter(values.name),
    })) return duplicateSkill(res);
    // Starting an attempt changes the count before it commits.
    filter.totalQuests = current.totalQuests === undefined ? { $exists: false } : current.totalQuests;
    filter.name = current.name;
  } else {
    delete values.name;
    delete values.nameKey;
  }

  const updated = await Skill.findOneAndUpdate(filter, { $set: values }, { returnDocument: 'after', runValidators: true });
  if (!updated) return res.status(409).json({ error: "הסקיל השתנה. רענן ונסה שוב." });
  res.json({ skill: updated });
});

router.delete("/:id", async (req, res) => {
  const filter = scope(req);
  const skill = await Skill.findOne(filter).lean();
  if (!skill) return missingSkill(res);
  if (await hasHistory(skill)) {
    return res.status(409).json({ error: "לא ניתן למחוק סקיל עם היסטוריית תרגול" });
  }

  const removed = await Skill.deleteOne({
    ...filter,
    totalQuests: skill.totalQuests === undefined ? { $exists: false } : skill.totalQuests,
    name: skill.name,
  });
  if (!removed.deletedCount) return res.status(409).json({ error: "הסקיל השתנה. רענן ונסה שוב." });
  res.status(204).end();
});

export default router;
