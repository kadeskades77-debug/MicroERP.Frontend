export const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
export const ALLOWED_PHOTO_EXTENSIONS = [".jpg", ".jpeg", ".png"];
export const ALLOWED_PHOTO_CONTENT_TYPES = ["image/jpeg", "image/png"];
export const PHOTO_ACCEPT_ATTR =
  ".jpg,.jpeg,.png,image/jpeg,image/png";

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
