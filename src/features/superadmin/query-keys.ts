export const attendanceSeederKeys = {
  all: ["attendance-seeder"] as const,
  status: () => [...attendanceSeederKeys.all, "status"] as const,
  preflight: () => [...attendanceSeederKeys.all, "preflight"] as const,
} as const;

export const superAdminPromotionKeys = {
  all: ["superadmin", "promotion"] as const,
  users: () => [...superAdminPromotionKeys.all, "users"] as const,
} as const;
