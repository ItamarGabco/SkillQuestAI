"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSkillRecommendationsAction } from "@/actions/ai";
import SkillCategoryGrid from "@/components/SkillCategoryGrid";
import { skillCategories } from "@/lib/skillCategories";
import RecentSkills from "./play/RecentSkills";
import RecommendedSkills from "./play/RecommendedSkills";
import QuestPlayer from "./play/QuestPlayer";
import PersonalDomains from "./play/PersonalDomains";

export default function SkillCategoryPicker({
  initialSkill = null,
  initialCategoryId = null,
  recentSkills = [],
  personalDomains = [],
}) {
  const [category, setCategory] = useState(null);
  const [selectedSkill, setSelectedSkill] = useState(initialSkill);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const request = useRef(0);

  const selectCategory = useCallback(async (nextCategory) => {
    const currentRequest = ++request.current;
    setCategory(nextCategory);
    setSelectedSkill(null);
    setRecommendations([]);
    setError("");
    setLoading(true);
    try {
      const result = await getSkillRecommendationsAction(nextCategory.name);
      if (request.current !== currentRequest) return;
      if (result.error) setError(result.error);
      else setRecommendations(result.skills);
    } catch {
      if (request.current === currentRequest) setError("טעינת ההמלצות נכשלה. אפשר לנסות שוב.");
    } finally {
      if (request.current === currentRequest) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const world = skillCategories.find((item) => item.id === initialCategoryId);
    if (!world) return;
    // Defer the action until the route has mounted.
    const task = setTimeout(() => void selectCategory(world), 0);
    return () => {
      clearTimeout(task);
      request.current += 1;
    };
  }, [initialCategoryId, selectCategory]);

  function chooseWorlds() {
    request.current += 1;
    setCategory(null);
    setSelectedSkill(null);
    setLoading(false);
    setError("");
    setRecommendations([]);
    window.history.replaceState(null, "", "/play");
  }

  function chooseSkills() {
    window.history.replaceState(null, "", "/play");
    if (category) {
      setSelectedSkill(null);
      return;
    }
    const previous = [...skillCategories, ...personalDomains]
      .find((item) => item.name === selectedSkill?.category);
    if (previous) void selectCategory(previous);
    else chooseWorlds();
  }

  if (selectedSkill) {
    return <QuestPlayer skill={selectedSkill} onSkill={chooseSkills} onCategory={chooseWorlds} />;
  }

  if (category) {
    return (
      <section aria-busy={loading}>
        <button type="button" onClick={chooseWorlds} className="font-semibold text-orange-300">
          חזרה לבחירת תחום
        </button>
        <h2 className="mt-3 text-3xl font-bold">{category.name}</h2>
        {loading && <p role="status" className="mt-5 text-orange-200">מכינים המלצות לתחום שבחרת…</p>}
        {error && (
          <div className="mt-5 rounded-xl bg-red-950/40 p-4">
            <p role="alert" className="text-red-200">{error}</p>
            <button type="button" onClick={() => selectCategory(category)} className="mt-3 font-bold text-orange-300">
              נסה שוב
            </button>
          </div>
        )}
        {!loading && !error && recommendations.length === 0 && (
          <p className="mt-5 text-zinc-300">לא נמצאו סקילס מתאימים. אפשר לבחור תחום נוסף.</p>
        )}
        {recommendations.length > 0 && (
          <RecommendedSkills
            recommendations={recommendations}
            onSelect={(skill) => setSelectedSkill({ ...skill, category: category.name })}
          />
        )}
      </section>
    );
  }

  return (
    <section>
      {recentSkills.length > 0 && <RecentSkills skills={recentSkills} />}
      <h2 className="mb-4 text-2xl font-bold">במה תרצה להתפתח?</h2>
      <SkillCategoryGrid onSelect={selectCategory} />
      <PersonalDomains initialDomains={personalDomains} onSelect={selectCategory} />
    </section>
  );
}
