import DarkMode from "@mui/icons-material/DarkMode";
import LightMode from "@mui/icons-material/LightMode";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  ButtonBase,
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

import { NotificationsMenu } from "./NotificationsMenu";
import { useAppSettings } from "../../providers/AppSettingsContext";
import { useTranslation } from "../../i18n";
import { primitives, semantic, targetSizes } from "../../theme/tokens";
import { MOBILE_DRAWER_ID, shellFocusRing } from "../shellLayout";
import {
  authStore,
  useAuthStore,
} from "../../../features/auth/store/authStore";
import { useMyProfilePhoto } from "../../../features/profile/hooks/useMyProfilePhoto";
import { useObjectUrl } from "../../../utils/useObjectUrl";

interface TopBarProps {
  onMenuClick: () => void;
  onSearchOpen: () => void;
  mobileOpen: boolean;
}

const TOUCH_TARGET = targetSizes.touch;

export function TopBar({
  onMenuClick,
  onSearchOpen,
  mobileOpen,
}: TopBarProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isRtl = theme.direction === "rtl";
  const headerSurface =
    theme.palette.mode === "dark"
      ? semantic.surface.dark.header
      : semantic.surface.light.header;
  const restingBorder =
    theme.palette.mode === "dark"
      ? primitives.slate[500]
      : theme.palette.divider;
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { data: photo } = useMyProfilePhoto();
  const photoUrl = useObjectUrl(photo);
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

  const themeActionLabel =
    themeMode === "light"
      ? t("common.darkMode")
      : t("common.lightMode");

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backgroundColor: headerSurface,
          color: "text.primary",
          borderBottom: `1px solid ${restingBorder}`,
          // The banner sits below the temporary mobile drawer (and its
          // backdrop) so the drawer header/close control is never covered.
          // The permanent sidebar never overlaps the header column, so the
          // standard appBar layer is sufficient for the docked variant.
          zIndex: theme.zIndex.appBar,
        }}
      >
        <Toolbar
          sx={{
            gap: 1,
            minHeight: { xs: 56, sm: 64 },
            px: { xs: 2, sm: 3, md: 4, xl: 5 },
            ...shellFocusRing,
          }}
        >
          {isMobile && (
            <Tooltip title={t("shell.openMenu")} arrow>
              <IconButton
                color="inherit"
                aria-label={t("shell.openMenu")}
                aria-haspopup="dialog"
                aria-expanded={mobileOpen}
                aria-controls={MOBILE_DRAWER_ID}
                edge="start"
                onClick={onMenuClick}
                sx={{
                  width: TOUCH_TARGET,
                  height: TOUCH_TARGET,
                  me: 0.5,
                }}
              >
                <MenuIcon />
              </IconButton>
            </Tooltip>
          )}

          {/* Search trigger */}
          <ButtonBase
            onClick={onSearchOpen}
            aria-label={t("common.search")}
            sx={{
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
              gap: 1,
              px: 1.5,
              py: 0.75,
              minHeight: TOUCH_TARGET,
              borderRadius: 2,
              borderStyle: "solid",
              borderWidth: 1,
              borderColor: restingBorder,
              textAlign: "start",
              minWidth: 240,
              maxWidth: 360,
              flex: 1,
              color: "text.secondary",
              "&:hover": {
                borderColor: "text.secondary",
                backgroundColor: "action.hover",
              },
              "&:focus-visible": {
                borderColor: "text.secondary",
              },
              transition: "all 0.15s ease",
            }}
          >
            <SearchIcon fontSize="small" />
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: "0.8125rem",
                flex: 1,
                textAlign: "start",
              }}
            >
              {t("commandPalette.placeholder")}
            </Typography>
            <Box
              component="kbd"
              sx={{
                px: 0.5,
                py: 0.25,
                borderRadius: 0.5,
                border: 1,
                borderColor: restingBorder,
                fontSize: "0.6875rem",
                fontFamily: "monospace",
                color: "text.secondary",
                lineHeight: 1,
              }}
            >
              ⌘K
            </Box>
          </ButtonBase>

          <Box sx={{ flexGrow: 1 }} />

          {/* Mobile search button */}
          {isMobile && (
            <Tooltip title={t("common.search")} arrow>
              <IconButton
                onClick={onSearchOpen}
                aria-label={t("common.search")}
                sx={{
                  width: TOUCH_TARGET,
                  height: TOUCH_TARGET,
                  color: "text.secondary",
                }}
              >
                <SearchIcon />
              </IconButton>
            </Tooltip>
          )}

          <Tooltip
            title={
              language === "en"
                ? t("common.arabic")
                : t("common.english")
            }
            arrow
          >
            <Button
              onClick={handleToggleLanguage}
              size="small"
              aria-label={
                language === "en"
                  ? t("common.arabic")
                  : t("common.english")
              }
              sx={{
                textTransform: "none",
                color: "text.secondary",
                minWidth: "auto",
                minHeight: TOUCH_TARGET,
                px: 1.5,
                fontSize: "0.8125rem",
                fontWeight: 500,
              }}
            >
              {language === "ar" ? "عربي" : "EN"}
            </Button>
          </Tooltip>

          <Tooltip title={themeActionLabel} arrow>
            <IconButton
              onClick={toggleTheme}
              aria-label={themeActionLabel}
              sx={{
                width: TOUCH_TARGET,
                height: TOUCH_TARGET,
                color: "text.secondary",
              }}
            >
              {themeMode === "light" ? <DarkMode /> : <LightMode />}
            </IconButton>
          </Tooltip>

          <NotificationsMenu />

          <Tooltip title={currentUser?.fullName ?? ""} arrow>
            <IconButton
              onClick={handleProfileMenuOpen}
              aria-label={
                currentUser?.fullName ?? t("myProfile.title")
              }
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              sx={{
                width: TOUCH_TARGET,
                height: TOUCH_TARGET,
                ms: 0.25,
              }}
            >
              <Avatar
                src={photoUrl ?? undefined}
                alt={t("employee.profilePhoto.alt", {
                  name: currentUser?.fullName ?? "",
                })}
                sx={{
                  width: 34,
                  height: 34,
                  fontSize: "0.8125rem",
                  // 6C-B: raw brand primary so the white initials keep
                  // 6.29:1 — on the dark-lifted `primary.main` (#9E99F1)
                  // white is 2.54:1.
                  bgcolor: semantic.brand.primary,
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
          horizontal: isRtl ? "left" : "right",
          vertical: "top",
        }}
        anchorOrigin={{
          horizontal: isRtl ? "left" : "right",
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
          onClick={() => {
            handleProfileMenuClose();
            navigate("/profile");
          }}
        >
          {t("myProfile.title")}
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
