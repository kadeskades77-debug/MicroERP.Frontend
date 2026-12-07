import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  InputAdornment,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useCallback, useEffect, useId, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { hasAllPermissions, permissions } from "../../authorization";
import { useTranslation } from "../../i18n";
import { primitives } from "../../theme/tokens";
import { useAuthStore } from "../../../features/auth/store/authStore";

interface CommandItem {
  id: string;
  label: string;
  path: string;
  section: string;
  icon: React.ReactNode;
  permission?: readonly string[];
}

interface CommandPaletteProps {
  open: boolean;
  query: string;
  selectedIndex: number;
  onQueryChange: (query: string) => void;
  onSelectedIndexChange: (index: number) => void;
  onClose: () => void;
}

export function CommandPalette({
  open,
  query,
  selectedIndex,
  onQueryChange,
  onSelectedIndexChange,
  onClose,
}: CommandPaletteProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const handleInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      node?.focus();
    },
    [],
  );

  const instanceId = useId().replace(/[^\w-]/g, "");
  const titleId = `command-palette-title-${instanceId}`;
  const listboxId = `command-palette-listbox-${instanceId}`;
  const getOptionId = (id: string) =>
    `command-palette-option-${instanceId}-${id}`;

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  const items: CommandItem[] = useMemo(
    () => [
      {
        id: "dashboard",
        label: t("navigation.dashboard"),
        path: "/dashboard",
        section: t("navSections.navigation"),
        icon: "📊",
      },
      {
        id: "employees",
        label: t("navigation.employees"),
        path: "/employees",
        section: t("navSections.organization"),
        icon: "👥",
        permission: [permissions.employee.view],
      },
      {
        id: "employee-documents",
        label: t("employeeDocuments.title"),
        path: "/employees",
        section: t("navSections.documents"),
        icon: "📄",
        permission: [
          permissions.employeeDocuments.view,
          permissions.employee.view,
        ],
      },
      {
        id: "deleted-employees",
        label: t("employee.deletedTitle"),
        path: "/employees/deleted",
        section: t("navSections.organization"),
        icon: "🗑",
        permission: [permissions.employee.delete],
      },
      {
        id: "create-employee",
        label: t("employee.create"),
        path: "/employees/new",
        section: t("navSections.organization"),
        icon: "➕",
        permission: [permissions.employee.create],
      },
      {
        id: "evaluation-overview",
        label: t("navigation.evaluationOverview"),
        path: "/employee-evaluations/overview",
        section: t("navSections.evaluation"),
        icon: "📈",
        permission: [permissions.employeeEvaluation.view],
      },
      {
        id: "employee-evaluations",
        label: t("navigation.employeeEvaluations"),
        path: "/employee-evaluations",
        section: t("navSections.evaluation"),
        icon: "📋",
        permission: [permissions.employeeEvaluation.view],
      },
    ],
    [t],
  );

  const filtered = useMemo(() => {
    const userPermissions = currentUser?.permissions;

    return items.filter((item) => {
      if (
        item.permission &&
        !hasAllPermissions(userPermissions, item.permission)
      ) {
        return false;
      }

      if (!query) return true;
      const q = query.toLowerCase();
      return (
        item.label.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q)
      );
    });
  }, [items, query, currentUser?.permissions]);

  const grouped = useMemo(() => {
    return filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
      if (!acc[item.section]) acc[item.section] = [];
      acc[item.section].push(item);
      return acc;
    }, {});
  }, [filtered]);

  const flatItems = filtered;
  const activeItem = flatItems[selectedIndex];

  const handleSelect = useCallback(
    (path: string) => {
      onClose();
      navigate(path);
    },
    [navigate, onClose],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = Math.min(selectedIndex + 1, flatItems.length - 1);
        onSelectedIndexChange(next);
        const list = listRef.current;
        if (list) {
          const commandItems = list.querySelectorAll("[data-command-item]");
          commandItems[next]?.scrollIntoView({ block: "nearest" });
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const next = Math.max(selectedIndex - 1, 0);
        onSelectedIndexChange(next);
        const list = listRef.current;
        if (list) {
          const commandItems = list.querySelectorAll("[data-command-item]");
          commandItems[next]?.scrollIntoView({ block: "nearest" });
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (flatItems[selectedIndex]) {
          handleSelect(flatItems[selectedIndex].path);
        }
      }
    },
    [flatItems, selectedIndex, handleSelect, onClose, onSelectedIndexChange],
  );

  const handleQueryChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onQueryChange(e.target.value);
      onSelectedIndexChange(0);
    },
    [onQueryChange, onSelectedIndexChange],
  );

  return (
    <Dialog
      open={open}
      aria-labelledby={titleId}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      fullScreen={isMobile}
      slotProps={{
        paper: {
          sx: {
            borderRadius: isMobile ? 0 : 3,
            maxHeight: isMobile ? "100%" : 480,
            overflow: "hidden",
            border: `1px solid ${
              theme.palette.mode === "dark"
                ? primitives.slate[500]
                : theme.palette.divider
            }`,
          },
        },
      }}
    >
      <DialogTitle
        id={titleId}
        sx={{
          position: "absolute",
          width: 1,
          height: 1,
          p: 0,
          m: -1,
          overflow: "hidden",
          clipPath: "inset(50%)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        {t("commandPalette.title")}
      </DialogTitle>
      <Box sx={{ p: 2, pb: 0 }}>
        <TextField
          inputRef={handleInputRef}
          fullWidth
          placeholder={t("commandPalette.placeholder")}
          value={query}
          onChange={handleQueryChange}
          onKeyDown={handleKeyDown}
          slotProps={{
            htmlInput: {
              "data-command-palette-input": "",
              role: "combobox",
              "aria-expanded": open,
              "aria-controls": flatItems.length > 0 ? listboxId : undefined,
              "aria-activedescendant": activeItem
                ? getOptionId(activeItem.id)
                : undefined,
              "aria-autocomplete": "list",
            },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Typography
                    sx={{ color: "text.secondary", fontSize: "1.1rem" }}
                  >
                    🔍
                  </Typography>
                </InputAdornment>
              ),
            },
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
              fontSize: "0.9375rem",
            },
          }}
        />
      </Box>

      <Divider sx={{ mt: 1 }} />

      <DialogContent sx={{ p: 1, pt: 1, overflowY: "auto" }} ref={listRef}>
        {flatItems.length === 0 ? (
          <Box
            sx={{
              py: 6,
              textAlign: "center",
              color: "text.secondary",
            }}
          >
            <Typography variant="body2">
              {t("commandPalette.noResults")}
            </Typography>
          </Box>
        ) : (
          <List
            dense
            disablePadding
            role="listbox"
            id={listboxId}
            aria-label={t("commandPalette.title")}
          >
            {Object.entries(grouped).map(([section, sectionItems]) => (
              <Box key={section} role="group" aria-label={section}>
                {section && (
                  <Typography
                    variant="overline"
                    sx={{
                      px: 1.5,
                      pt: 1.5,
                      pb: 0.5,
                      display: "block",
                      color: "text.secondary",
                    }}
                  >
                    {section}
                  </Typography>
                )}
                {sectionItems.map((item) => {
                  const globalIndex = flatItems.indexOf(item);
                  return (
                    <ListItemButton
                      key={item.id}
                      id={getOptionId(item.id)}
                      role="option"
                      aria-selected={globalIndex === selectedIndex}
                      data-command-item
                      selected={globalIndex === selectedIndex}
                      onClick={() => handleSelect(item.path)}
                      sx={{
                        borderRadius: 1.5,
                        mx: 0.5,
                        mb: 0.25,
                        py: 0.75,
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 32,
                          fontSize: "1rem",
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        slotProps={{
                          primary: {
                            sx: {
                              fontSize: "0.875rem",
                              fontWeight: globalIndex === selectedIndex ? 600 : 400,
                            },
                          },
                        }}
                      />
                    </ListItemButton>
                  );
                })}
              </Box>
            ))}
          </List>
        )}
      </DialogContent>

      <Divider />

      <Box
        sx={{
          px: 2,
          py: 1,
          display: "flex",
          gap: 2,
          alignItems: "center",
        }}
      >
        <Typography variant="caption" color="text.secondary">
          {t("commandPalette.hint")}
        </Typography>
      </Box>
    </Dialog>
  );
}
