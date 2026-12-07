export interface SuperAdminPromotionUserDto {
  id: string;
  fullName: string;
  email: string | null;
  isActive: boolean;
  isSuperAdmin: boolean;
  isPromoter: boolean;
  isPromotionManager: boolean;
}
