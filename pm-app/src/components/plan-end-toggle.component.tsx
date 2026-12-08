import type { ReactElement } from "react";
import type { PlanEndVerdict } from "@/lib/plan-end-verdict";

export type PlanEndView = "revenue" | "hours";

interface PlanEndToggleProps {
    value: PlanEndView;
    onChange: (next: PlanEndView) => void;
    /** Each view's answer; null shows the label alone (Fixed Fee, still loading, or an error the card shows). */
    revenue: PlanEndVerdict | null;
    hours: PlanEndVerdict | null;
}

/**
 * P6 act 4 (Ion, 2026-12-08): one card, Revenue to plan end or Pace to plan end. Each button carries its view's
 * answer (a dot and words, never colour alone), so the hours flag stays in sight while the PM reads the revenue.
 */
export function PlanEndToggle({ value, onChange, revenue, hours }: PlanEndToggleProps): ReactElement {
    const options: { view: PlanEndView; label: string; verdict: PlanEndVerdict | null }[] = [
        { view: "revenue", label: "Revenue", verdict: revenue },
        { view: "hours", label: "Hours", verdict: hours },
    ];
    return (
        <div className="ax-seg ax-seg-verdict" role="group" aria-label="Show revenue or hours to plan end">
            {options.map(({ view, label, verdict }) => (
                <button key={view} type="button" aria-pressed={value === view} onClick={() => onChange(view)}>
                    <span className="ax-seg-label">{label}</span>
                    {verdict && (
                        <span className="ax-seg-verdict-text">
                            <span className={`ax-dot ax-dot-${verdict.tone}`} aria-hidden="true" />
                            {verdict.text}
                        </span>
                    )}
                </button>
            ))}
        </div>
    );
}
