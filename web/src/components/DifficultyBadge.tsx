// 난이도 뱃지 (쉬움 · 보통 · 어려움 · 휴식년)
import { Lock } from "lucide-react";
import { DIFFICULTY_LABEL, type Oreum } from "@/lib/oreum";
import { difficultyBg, difficultyText } from "./ui";

export function DifficultyBadge({ oreum }: { oreum: Pick<Oreum, "difficulty" | "restricted"> }) {
  if (oreum.restricted) {
    return (
      <span className="inline-flex items-center gap-1 rounded-pill bg-restricted px-2.5 py-0.5 font-display text-caption text-soil-900">
        <Lock size={12} strokeWidth={2.5} aria-hidden="true" />
        <span className="optical-center">휴식년</span>
      </span>
    );
  }
  return (
    <span className={`inline-block shrink-0 whitespace-nowrap rounded-pill px-2.5 py-0.5 font-display text-caption ${difficultyBg[oreum.difficulty]} ${difficultyText[oreum.difficulty]}`}>
      <span className="optical-center">{DIFFICULTY_LABEL[oreum.difficulty]}</span>
    </span>
  );
}
