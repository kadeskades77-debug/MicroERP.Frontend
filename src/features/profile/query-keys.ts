export const myProfileKeys = {
  all: ["myProfile"] as const,
  detail: () => [...myProfileKeys.all, "detail"] as const,
  photo: () => [...myProfileKeys.all, "photo"] as const,
} as const;
