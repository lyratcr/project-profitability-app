/** A base64 image data URI from hr.employee_photos (JPEG or PNG today, 2026-12-09). */
const PHOTO_URI = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;

/** The value as an `<img src>` when it is a base64 image data URI; anything else is null, so the initials stay. */
export function photoUri(value: unknown): string | null {
    return typeof value === "string" && PHOTO_URI.test(value) ? value : null;
}
