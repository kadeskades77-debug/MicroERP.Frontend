import { Avatar } from "@mui/material";

import { useTranslation } from "../../../app/i18n";
import { typeScale } from "../../../app/theme/tokens";
import { useObjectUrl } from "../../../utils/useObjectUrl";
import { useEmployeeProfilePhoto } from "../hooks/useEmployeeProfilePhoto";
import { getInitials } from "../utils/photoUtils";

interface EmployeeAvatarProps {
  employeeId: number;
  fullName: string;
}

export function EmployeeAvatar({
  employeeId,
  fullName,
}: EmployeeAvatarProps) {
  const { t } = useTranslation();
  const { data: photo } = useEmployeeProfilePhoto(employeeId);
  const photoUrl = useObjectUrl(photo);

  return (
    <Avatar
      src={photoUrl ?? undefined}
      alt={t("employee.profilePhoto.alt", { name: fullName })}
      sx={{
        width: 36,
        height: 36,
        fontSize: "0.8125rem",
        fontWeight: typeScale.label.fontWeight,
        bgcolor: "primary.light",
        color: "primary.dark",
      }}
    >
      {getInitials(fullName)}
    </Avatar>
  );
}
