"use client";

interface AchievementListEditorProps {
  achievements: string[];
  onChange: (achievements: string[]) => void;
}

export function AchievementListEditor({ achievements, onChange }: AchievementListEditorProps) {
  function updateAt(index: number, value: string) {
    const next = [...achievements];
    next[index] = value;
    onChange(next);
  }

  function removeAt(index: number) {
    onChange(achievements.filter((_, i) => i !== index));
  }

  function add() {
    onChange([...achievements, ""]);
  }

  return (
    <div className="space-y-2">
      {achievements.map((achievement, index) => (
        <div key={index} className="flex gap-2">
          <input
            value={achievement}
            onChange={(e) => updateAt(index, e.target.value)}
            placeholder="e.g. Cut deploy time by 40%"
            className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="button"
            onClick={() => removeAt(index)}
            className="rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        + Add achievement
      </button>
    </div>
  );
}
