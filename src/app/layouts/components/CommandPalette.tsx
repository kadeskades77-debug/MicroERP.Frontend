import {
  Box,
  Dialog,
  DialogContent,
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
import { useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "../../i18n";

interface CommandItem {
  id: string;
  label: string;
  path: string;
  section: string;
  icon: React.ReactNode;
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
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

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
      },
      {
        id: "employee-documents",
        label: t("employeeDocuments.title"),
        path: "/employees",
        section: t("navSections.documents"),
        icon: "📄",
      },
      {
        id: "deleted-employees",
        label: t("employee.deletedTitle"),
        path: "/employees/deleted",
        section: t("navSections.organization"),
        icon: "🗑",
      },
      {
        id: "create-employee",
        label: t("employee.create"),
        path: "/employees/new",
        section: t("navSections.organization"),
        icon: "➕",
      },
    ],
    [t],
  );

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (!query) return true;
      const q = query.toLowerCase();
      return (
        item.label.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q)
      );
    });
  }, [items, query]);

  const grouped = useMemo(() => {
    return filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
      if (!acc[item.section]) acc[item.section] = [];
      acc[item.section].push(item);
      return acc;
    }, {});
  }, [filtered]);

  const flatItems = filtered;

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
            border: `1px solid ${theme.palette.divider}`,
          },
        },
      }}
    >
      <Box sx={{ p: 2, pb: 0 }}>
        <TextField
          inputRef={inputRef}
          fullWidth
          placeholder={t("commandPalette.placeholder")}
          value={query}
          onChange={handleQueryChange}
          onKeyDown={handleKeyDown}
          slotProps={{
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
          <List dense disablePadding>
            {Object.entries(grouped).map(([section, sectionItems]) => (
              <Box key={section}>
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
