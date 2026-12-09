import type { ReactElement } from "react";

/**
 * Christmas header decorations (Ion, 2026-12-08, mockup version 2): a layer of snow with three drips resting on the app
 * name, and a Santa hat on the right of the user circle. Decorative SVG only (aria-hidden), styled in global.css.
 */
export function SnowCap(): ReactElement {
    return (
        <svg className="ax-season-snow" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true" data-testid="season-snow">
            <path d="M0 14 Q0 3 10 4 Q20 -1 32 4 Q44 0 56 3 Q70 -1 82 4 Q96 0 108 3 Q122 -1 134 4 Q148 0 160 3 Q174 -1 186 4 Q199 3 200 14 L200 15 Q190 15 186 15 Q183 15 182 19 Q180 20 178 18 Q177 15 170 15 L104 15 Q100 15 99 18 Q97 20 95 17 Q94 15 88 15 L36 15 Q32 15 31 19 Q29 20 27 18 Q26 15 20 15 L0 15 Z" />
        </svg>
    );
}

export function SantaHat(): ReactElement {
    return (
        <svg className="ax-season-hat" viewBox="0 0 30 24" aria-hidden="true" data-testid="season-hat">
            <path className="ax-season-hat-red" d="M3 19 Q9 3 22 4 Q28 5 27 13 Q22 9 18 19 Z" />
            <rect className="ax-season-hat-white" x="1" y="16" width="22" height="6" rx="3" />
            <circle className="ax-season-hat-white" cx="27" cy="14" r="3" />
        </svg>
    );
}
