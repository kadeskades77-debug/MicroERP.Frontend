import {
  AppBar,
  Avatar,
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAppSettings } from "../../providers/AppSettingsContext";
import { useTranslation } from "../../i18n";
import {
  authStore,
  useAuthStore,
} from "../../../features/auth/store/authStore";

interface TopBarProps {
  onMenuClick: () => void;
  onSearchOpen: () => void;
}

export function TopBar({ onMenuClick, onSearchOpen }: TopBarProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const {
    language,
    themeMode,
    setLanguage,
    toggleTheme,
  } = useAppSettings();
  const { t } = useTranslation();

  const [anchorEl, setAnchorEl] =
    useState<null | HTMLElement>(null);
  const isMenuOpen = Boolean(anchorEl);

  const handleProfileMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
  ) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleProfileMenuClose();
    authStore.logout();
    navigate("/login", { replace: true });
  };

  const handleToggleLanguage = () => {
    const next = language === "en" ? "ar" : "en";
    setLanguage(next);
  };

  const initials = currentUser?.fullName
    ? currentUser.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          backgroundColor: "background.paper",
          color: "text.primary",
          borderBottom: `1px solid ${theme.palette.divider}`,
          zIndex: theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar
          sx={{
            gap: 1,
            minHeight: { xs: 56, md: 64 },
            px: { xs: 1.5, md: 3 },
          }}
        >
          {isMobile && (
            <IconButton
              color="inherit"
              aria-label="menu"
              edge="start"
              onClick={onMenuClick}
              sx={{ mr: 0.5 }}
            >
              <Box component="span" sx={{ fontSize: "1.25rem", lineHeight: 1 }}>
                ☰
              </Box>
            </IconButton>
          )}

          {/* Search trigger */}
          <Box
            onClick={onSearchOpen}
            sx={{
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
              gap: 1,
              px: 1.5,
              py: 0.75,
              borderRadius: 2,
              border: 1,
              borderColor: "divider",
              cursor: "pointer",
              minWidth: 240,
              maxWidth: 360,
              flex: 1,
              "&:hover": {
                borderColor: "text.secondary",
                backgroundColor: "action.hover",
              },
              transition: "all 0.15s ease",
            }}
          >
            <Typography sx={{ color: "text.secondary", fontSize: "0.9rem" }}>
              🔍
            </Typography>
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: "0.8125rem",
                flex: 1,
              }}
            >
              {t("commandPalette.placeholder")}
            </Typography>
            <Box
              sx={{
                display: { sm: "none", md: "flex" },
                gap: 0.25,
              }}
            >
              <Box
                component="kbd"
                sx={{
                  px: 0.5,
                  py: 0.25,
                  borderRadius: 0.5,
                  border: 1,
                  borderColor: "divider",
                  fontSize: "0.6875rem",
                  fontFamily: "monospace",
                  color: "text.secondary",
                  lineHeight: 1,
                }}
              >
                ⌘K
              </Box>
            </Box>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {/* Mobile search button */}
          {isMobile && (
            <IconButton
              onClick={onSearchOpen}
              sx={{ color: "text.secondary" }}
              aria-label="search"
            >
              🔍
            </IconButton>
          )}

          <Tooltip
            title={
              language === "en"
                ? t("common.arabic")
                : t("common.english")
            }
          >
            <Button
              onClick={handleToggleLanguage}
              size="small"
              sx={{
                textTransform: "none",
                color: "text.secondary",
                minWidth: "auto",
                px: 1.5,
                fontSize: "0.8125rem",
                fontWeight: 500,
              }}
            >
              {language === "en" ? "عربي" : "EN"}
            </Button>
          </Tooltip>

          <Tooltip
            title={
              themeMode === "light"
                ? t("common.darkMode")
                : t("common.lightMode")
            }
          >
            <IconButton
              onClick={toggleTheme}
              size="small"
              sx={{ color: "text.secondary" }}
              aria-label="toggle theme"
            >
              {themeMode === "light" ? "🌙" : "☀️"}
            </IconButton>
          </Tooltip>

          <Tooltip title={currentUser?.fullName ?? ""}>
            <IconButton
              onClick={handleProfileMenuOpen}
              size="small"
              sx={{ ml: 0.25 }}
              aria-label="profile menu"
            >
              <Avatar
                sx={{
                  width: 34,
                  height: 34,
                  fontSize: "0.8125rem",
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  fontWeight: 600,
                }}
              >
                {initials}
              </Avatar>
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={anchorEl}
        open={isMenuOpen}
        onClose={handleProfileMenuClose}
        transformOrigin={{
          horizontal: "right",
          vertical: "top",
        }}
        anchorOrigin={{
          horizontal: "right",
          vertical: "bottom",
        }}
        slotProps={{
          paper: {
            sx: { mt: 1, minWidth: 200 },
          },
        }}
      >
        <MenuItem disabled sx={{ opacity: 1 }}>
          <Box>
            <Typography
              variant="body2"
              sx={{ fontWeight: 500 }}
            >
              {currentUser?.fullName}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
            >
              {currentUser?.email}
            </Typography>
          </Box>
        </MenuItem>
        <MenuItem
          onClick={handleLogout}
          sx={{ color: "error.main" }}
        >
          {t("common.logout")}
        </MenuItem>
      </Menu>
    </>
  );
}
