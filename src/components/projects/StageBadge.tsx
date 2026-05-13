import type { Stage } from "@/lib/types";
import { cn } from "@/lib/utils";

const map: Record<Stage, string> = {
  "Design Selection Done": "bg-stage-design/15 text-stage-design border-stage-design/30",
  "Sample Submitted": "bg-stage-sample/15 text-stage-sample border-stage-sample/40",
  "Mock Up Done": "bg-stage-mockup/15 text-stage-mockup border-stage-mockup/40",
  "Supply On Going": "bg-stage-supply/15 text-stage-supply border-stage-supply/40",
};

export function StageBadge({ stage, className }: { stage: Stage; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap",
        map[stage],
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {stage}
    </span>
  );
}
