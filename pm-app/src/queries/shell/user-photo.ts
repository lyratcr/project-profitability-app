import query from "./user-photo.dax?raw";

/** Raw output column names of user-photo.dax. */
export const userPhotoColumns = {
    photo: "[Photo]",
} as const;

/**
 * Header: the signed-in user's photo (hr.employee_photos, loaded by Alejandro, 2026-12-09) as a 96x96
 * `data:image/...;base64` URI. One row, or none when the user has no photo (has_photo = 0 comes as a blank URI).
 */
export function userPhoto() {
    return { connection: "profitmodel", query } as const;
}
