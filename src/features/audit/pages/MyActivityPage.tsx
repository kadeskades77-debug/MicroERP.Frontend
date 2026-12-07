import { useState } from "react";

import {
  Box,
  Chip,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDateTime, useTranslation } from "../../../app/i18n";
import { AccessDenied, EmptyState, LoadingSkeleton, PageError, PageHeader, PageShell, SectionCard, TableRegion } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useMyActivity } from "../hooks/useMyActivity";

const PAGE_SIZE = 20;

export function MyActivityPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { currentUser } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.profile.myActivity,
  );

  const [pageNumber, setPageNumber] = useState(1);

  const activity = useMyActivity(pageNumber, PAGE_SIZE, canView);

  const pagedData = activity.data?.success ? activity.data.data : null;
  const items = pagedData?.items ?? [];
  const totalPages = pagedData?.totalPages ?? 1;

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("myActivity.title")}
          subtitle={t("myActivity.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("myActivity.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("myActivity.title")}
        subtitle={t("myActivity.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("myActivity.title") },
        ]}
      />

      <SectionCard
        title={t("myActivity.recordsTitle")}
        titleComponent="h2"
        noPadding
      >
        {activity.isLoading && (
          <Box sx={{ p: 3 }}>
            <LoadingSkeleton rows={10} columns={4} />
          </Box>
        )}

        {activity.isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={getApiErrorMessage(
                activity.error,
                t("myActivity.loadError"),
              )}
            />
          </Box>
        )}

        {!activity.isLoading &&
          !activity.isError &&
          activity.data &&
          !activity.data.success && (
            <Box sx={{ p: 3 }}>
              <PageError
                message={activity.data.message || t("myActivity.loadError")}
              />
            </Box>
          )}

        {!activity.isLoading &&
          !activity.isError &&
          activity.data?.success &&
          items.length === 0 && (
            <EmptyState
              title={t("myActivity.empty")}
              description={t("myActivity.emptyDescription")}
            />
          )}

        {!activity.isLoading &&
          !activity.isError &&
          activity.data?.success &&
          items.length > 0 && (
            <>
              <TableRegion label={t("myActivity.recordsTitle")}>
                <Table
                  size="small"
                  aria-label={t("myActivity.recordsTitle")}
                  sx={{ minWidth: { xs: 500, sm: 700 } }}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell>{t("myActivity.dateTime")}</TableCell>
                      <TableCell>{t("myActivity.action")}</TableCell>
                      <TableCell>{t("myActivity.entity")}</TableCell>
                      {!isMobile && (
                        <TableCell>{t("myActivity.entityId")}</TableCell>
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {items.map((log) => (
                      <TableRow key={log.id} hover>
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ whiteSpace: "nowrap" }}
                          >
                            {formatDateTime(log.createdOn)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={log.action}
                            size="small"
                            color={
                              log.action === "Delete"
                                ? "error"
                                : log.action === "Create"
                                  ? "success"
                                  : log.action === "Update"
                                    ? "primary"
                                    : "default"
                            }
                            variant="outlined"
                            sx={{ fontWeight: 500 }}
                          />
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2">
                            {log.entityName}
                          </Typography>
                        </TableCell>

                        {!isMobile && (
                          <TableCell>
                            <Typography
                              variant="body2"
                              sx={{ color: "text.secondary" }}
                            >
                              {log.entityId ?? "—"}
                            </Typography>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableRegion>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  p: 2,
                  borderTop: 1,
                  borderColor: "divider",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("myActivity.totalRecords", {
                    count: String(pagedData?.totalCount ?? 0),
                  })}
                </Typography>

                {totalPages > 1 && (
                  <Pagination
                    count={totalPages}
                    page={pageNumber}
                    onChange={(_event, newPage) => setPageNumber(newPage)}
                    color="primary"
                    size={isMobile ? "small" : "medium"}
                  />
                )}
              </Box>
            </>
          )}
      </SectionCard>
    </PageShell>
  );
}
