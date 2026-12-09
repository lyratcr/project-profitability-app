import { useContext, useState, type ReactElement } from "react";
import { User } from "lucide-react";
import { AuthContext } from "@/hooks/auth.context";
import { useSemanticModelQuery } from "@/hooks/use-semantic-model-query";
import { initials } from "@/lib/initials";
import { photoUri } from "@/lib/photo-uri";
import type { SeasonId } from "@/lib/season";
import { cell } from "@/lib/query-table";
import { userPhoto, userPhotoColumns, userProfile, userProfileColumns } from "@/queries/shell";
import { SantaHat } from "./season-decor.component";

/**
 * Signed-in user, top right of the PM app header (Ion, 2026-11-16, option A): the Auxis `ax-avatar` circle with the
 * user's initials, and their name and UKG job title next to it (gold.app_user_profile, filtered to the viewer's own
 * row). While the profile loads, or when a user has none, the circle shows a person icon and the email.
 *
 * The employee photo (hr.employee_photos, Alejandro, 2026-12-09) fills the circle when the user has one. It comes from its
 * own query, so a missing or failed photo never hides the name: the initials stay until the photo arrives, and come back
 * when the user has no photo, the value is not an image data URI, or the image fails to load.
 */
export function UserAvatar({ season = null }: { season?: SeasonId | null } = {}): ReactElement | null {
    // Read the context directly so the header still renders where there is no AuthProvider (tests, previews).
    const email = useContext(AuthContext)?.session?.user?.email ?? null;
    const config = userProfile();
    const { data } = useSemanticModelQuery({ connection: config.connection, query: email ? config.query : "" });
    const photoConfig = userPhoto();
    const { data: photoData } = useSemanticModelQuery({ connection: photoConfig.connection, query: email ? photoConfig.query : "" });
    // The photo that failed to load, so the circle falls back to the initials instead of a broken image.
    const [brokenPhoto, setBrokenPhoto] = useState<string | null>(null);
    if (!email) return null;

    const table = data?.status === "success" && data.table.rows.length > 0 ? data.table : null;
    const name = table ? cell(table, userProfileColumns.displayName) : null;
    const title = table ? cell(table, userProfileColumns.jobTitle) : null;
    const displayName = typeof name === "string" && name.trim() !== "" ? name.trim() : null;
    const jobTitle = typeof title === "string" && title.trim() !== "" ? title.trim() : null;
    const photoTable = photoData?.status === "success" && photoData.table.rows.length > 0 ? photoData.table : null;
    const loaded = photoTable ? photoUri(cell(photoTable, userPhotoColumns.photo)) : null;
    const photo = loaded !== null && loaded !== brokenPhoto ? loaded : null;

    return (
        <div className="flex items-center gap-2" title={email}>
            <span className="hidden max-w-[240px] text-right leading-tight md:block">
                <span className="block truncate text-300 font-semibold text-[var(--ink)]">{displayName ?? email}</span>
                {jobTitle && <span className="block truncate text-200 text-muted-foreground">{jobTitle}</span>}
            </span>
            {/* The circle sits in a wrapper so a seasonal hat can sit on its right (Christmas, Ion, 2026-12-08). */}
            <span className="relative inline-flex shrink-0">
                <span className="ax-avatar ax-user-avatar" role="img" aria-label={`Signed in as ${displayName ?? email}`}>
                    {photo ? (
                        <img className="ax-user-photo" src={photo} alt="" onError={() => setBrokenPhoto(photo)} />
                    ) : displayName ? (
                        initials(displayName)
                    ) : (
                        <User className="icon-size-200" aria-hidden="true" />
                    )}
                </span>
                {season === "christmas" && <SantaHat />}
            </span>
        </div>
    );
}
