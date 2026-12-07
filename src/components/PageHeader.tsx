import {
  Box,
  Breadcrumbs as MuiBreadcrumbs,
  Link,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

import { typeScale } from "../app/theme/tokens";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

type PageHeaderVariant = "page" | "section";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  breadcrumbsLabel?: string;
  actions?: React.ReactNode;
  variant?: PageHeaderVariant;
  titleId?: string;
}

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  breadcrumbsLabel,
  actions,
  variant = "page",
  titleId,
}: PageHeaderProps) {
  const isPage = variant === "page";
  const titleType = isPage ? typeScale.pageTitle : typeScale.section;

  return (
    <Box sx={{ mb: 3 }}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <MuiBreadcrumbs
          sx={{ mb: 1.5 }}
          aria-label={breadcrumbsLabel}
          separator={<Box sx={{ color: "text.secondary", fontSize: "0.75rem" }}>/</Box>}
        >
          {breadcrumbs.map((item, index) => {
            const isLast = index === breadcrumbs.length - 1;

            if (isLast || !item.to) {
              return (
                <Typography
                  key={index}
                  variant="body2"
                  sx={{
                    color: isLast ? "text.primary" : "text.secondary",
                    fontWeight: isLast ? 500 : 400,
                  }}
                >
                  {item.label}
                </Typography>
              );
            }

            return (
              <Link
                key={index}
                component={RouterLink}
                to={item.to}
                variant="body2"
                sx={{
                  color: "text.secondary",
                  textDecoration: "none",
                  "&:hover": {
                    color: "primary.main",
                    textDecoration: "underline",
                  },
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </MuiBreadcrumbs>
      )}

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant={isPage ? "h4" : "h6"}
            component={isPage ? "h1" : "h2"}
            id={titleId}
            sx={{
              fontWeight: titleType.fontWeight,
              fontSize: titleType.fontSize,
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="body2"
              sx={{
                mt: 0.5,
                color: "text.secondary",
                fontSize: typeScale.body.fontSize,
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        {actions && (
          <Box
            sx={{
              display: "flex",
              gap: 1,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            {actions}
          </Box>
        )}
      </Box>
    </Box>
  );
}
