"use client";

import type { SkillResponse } from "@/lib/api/types";

interface SkillMultiSelectProps {
  skills: SkillResponse[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

export function SkillMultiSelect({ skills, selectedIds, onChange }: SkillMultiSelectProps) {
  function toggle(id: number) {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((existing) => existing !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  }

  if (skills.length === 0) {
    return <p className="text-sm text-slate-500">No skills yet — add some under Skills first.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill) => {
        const selected = selectedIds.includes(skill.id);
        return (
          <button
            type="button"
            key={skill.id}
            onClick={() => toggle(skill.id)}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              selected
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-300 text-slate-700 hover:border-slate-400"
            }`}
          >
            {skill.name}
          </button>
        );
      })}
    </div>
  );
}
