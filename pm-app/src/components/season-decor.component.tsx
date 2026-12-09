import { Fragment, type ReactElement, type ReactNode } from "react";

/**
 * Christmas header decorations (Ion, 2026-12-08). Decorative SVG only (aria-hidden), styled in global.css.
 *
 * The snow on the app name is three pieces: a layer with fixed-size rounded corners that hang a little over each end
 * (so they never stretch with the text), and separate drips anchored in the text, so a drip never blends into a letter:
 * one in each space between words and one on the lowercase "m" of "Performance" (Ion's pick, mockup version B). The drips
 * are short, as in the first version: a longer drip reached the letters at the real size (Ion).
 */
const CORNER = "M14 3 Q7 2 4 4 Q0 6 1 11 Q1.5 16 3.5 18 Q5.5 20 7 17.5 Q8 14.5 10 13 Q12 12 14 12";
const BODY_TOP = "M0 3 Q8 1 16 3 Q25 0 34 3 Q43 1 52 3 Q61 0 70 3 Q79 1 88 3 Q95 1 100 3";
const DRIP = "M10 0 Q8 0 7.5 2.5 Q7 5.6 5 5.6 Q3 5.6 2.5 2.5 Q2 0 0 0";

/** Letters that carry a drip, by word: the lowercase "m" of "Performance" (Ion, 2026-12-08). */
const LETTER_DRIPS: Readonly<Record<string, number>> = { Performance: 6 };

function Corner({ side }: { side: "left" | "right" }): ReactElement {
    return (
        <svg className={`ax-season-corner ax-season-corner-${side}`} viewBox="0 0 14 22" aria-hidden="true">
            <path className="ax-season-fill" d={`${CORNER} Z`} />
            <path className="ax-season-line" d={CORNER} />
        </svg>
    );
}

function Drip(): ReactElement {
    return (
        <svg className="ax-season-drip" viewBox="0 0 10 6" aria-hidden="true" data-testid="season-drip">
            <path className="ax-season-fill" d={`M0 -0.6 L10 -0.6 L10 0 ${DRIP.slice(1)} Z`} />
            <path className="ax-season-line" d={DRIP} />
        </svg>
    );
}

/** The snow layer over the whole name, with its two corners. */
function SnowCap(): ReactElement {
    return (
        <span className="ax-season-cap" aria-hidden="true" data-testid="season-snow">
            <Corner side="left" />
            <svg className="ax-season-body" viewBox="0 0 100 22" preserveAspectRatio="none" aria-hidden="true">
                <path className="ax-season-fill" d={`${BODY_TOP} L100 12 L0 12 Z`} />
                <path className="ax-season-line" d={`${BODY_TOP} M0 12 L100 12`} />
            </svg>
            <Corner side="right" />
        </span>
    );
}

function word(text: string): ReactNode {
    const at = LETTER_DRIPS[text];
    if (at === undefined) return text;
    return (
        <>
            {text.slice(0, at)}
            <span className="ax-season-anchor">
                {text[at]}
                <Drip />
            </span>
            {text.slice(at + 1)}
        </>
    );
}

/** The app name under snow: the same text, with a drip in each space between words and on the chosen letters. */
export function SnowyName({ name }: { name: string }): ReactElement {
    return (
        <span className="ax-season-name">
            <SnowCap />
            {name.split(" ").map((part, i) => (
                <Fragment key={i}>
                    {i > 0 && (
                        <span className="ax-season-anchor">
                            {" "}
                            <Drip />
                        </span>
                    )}
                    {word(part)}
                </Fragment>
            ))}
        </span>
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
