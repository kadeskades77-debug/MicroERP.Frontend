import {
  Avatar,
  Box,
  Button,
  Grid,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import {
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
  StatusBadge,
} from "../../../components";
import { EmployeeDocumentsSection } from "../../employee-documents/pages/EmployeeDocumentsSection";
import { useEmployee } from "../hooks/useEmployee";
import { EmployeeStatus } from "../types/employee.types";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getStatusVariant(status: EmployeeStatus) {
  switch (status) {
    case EmployeeStatus.Active:
      return "active" as const;
    case EmployeeStatus.Suspended:
      return "warning" as const;
    case EmployeeStatus.Resigned:
      return "danger" as const;
    case EmployeeStatus.OnLeave:
      return "info" as const;
    default:
      return "default" as const;
  }
}

function getStatusLabel(status: EmployeeStatus, t: (key: string) => string) {
  switch (status) {
    case EmployeeStatus.Active:
      return t("employee.statusActive");
    case EmployeeStatus.OnLeave:
      return t("employee.statusOnLeave");
    case EmployeeStatus.Deactivated:
      return t("employee.statusDeactivated");
    case EmployeeStatus.Suspended:
      return t("employee.statusSuspended");
    case EmployeeStatus.Resigned:
      return t("employee.statusResigned");
    default:
      return "—";
  }
}

interface DetailRowProps {
  label: string;
  value: string;
  span?: number;
}

function DetailRow({ label, value, span = 6 }: DetailRowProps) {
  return (
    <Grid size={{ xs: 12, sm: span }}>
      <Box sx={{ py: 0.5 }}>
        <Typography
          variant="caption"
          sx={{
            color: "text.secondary",
            fontWeight: 500,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            fontSize: "0.6875rem",
            display: "block",
            mb: 0.25,
          }}
        >
          {label}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 500,
            color: "text.primary",
          }}
        >
          {value}
        </Typography>
      </Box>
    </Grid>
  );
}

export function EmployeeDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const employeeId = Number(id);

  const { data, isLoading, isError, error } =
    useEmployee(employeeId);

  const employee = data?.data;

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !employee) {
    return <PageError message={error?.message ?? t("employee.loadError")} />;
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={employee.fullName}
        subtitle={`@${employee.userName}`}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("employee.title"), to: "/employees" },
          { label: employee.fullName },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => navigate("/employees")}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("employee.back")}
            </Button>
            <Button
              variant="contained"
              onClick={() =>
                navigate(`/employees/${employee.id}/edit`)
              }
            >
              {t("employee.edit")}
            </Button>
          </>
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 3,
            mb: 3,
          }}
        >
          <Avatar
            sx={{
              width: 72,
              height: 72,
              fontSize: "1.5rem",
              fontWeight: 700,
              bgcolor: "primary.light",
              color: "primary.dark",
            }}
          >
            {getInitials(employee.fullName)}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {employee.fullName}
              </Typography>
              <StatusBadge
                label={getStatusLabel(employee.status, t)}
                variant={getStatusVariant(employee.status)}
              />
            </Box>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {employee.email ?? "—"} · {employee.phone}
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <DetailRow
            label={t("employee.departmentName")}
            value={employee.departmentName}
          />
          <DetailRow
            label={t("employee.departmentCode")}
            value={employee.departmentCode}
          />
          <DetailRow
            label={t("employee.positionName")}
            value={employee.positionName ?? "—"}
          />
          <DetailRow
            label={t("employee.positionCode")}
            value={employee.positionCode ?? "—"}
          />
          <DetailRow
            label={t("employee.salary")}
            value={employee.salary.toLocaleString()}
          />
          <DetailRow
            label={t("employee.status")}
            value={getStatusLabel(employee.status, t)}
          />
        </Grid>
      </SectionCard>

      <EmployeeDocumentsSection employeeId={employeeId} />
    </Box>
  );
}
