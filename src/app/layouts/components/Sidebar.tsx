import AccessTime from "@mui/icons-material/AccessTime";
import AccountBalance from "@mui/icons-material/AccountBalance";
import AccountTree from "@mui/icons-material/AccountTree";
import AdminPanelSettings from "@mui/icons-material/AdminPanelSettings";
import Assessment from "@mui/icons-material/Assessment";
import Assignment from "@mui/icons-material/Assignment";
import AttachFile from "@mui/icons-material/AttachFile";
import Balance from "@mui/icons-material/Balance";
import Business from "@mui/icons-material/Business";
import Category from "@mui/icons-material/Category";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import Close from "@mui/icons-material/Close";
import ConfirmationNumber from "@mui/icons-material/ConfirmationNumber";
import CreditCard from "@mui/icons-material/CreditCard";
import Dashboard from "@mui/icons-material/Dashboard";
import Description from "@mui/icons-material/Description";
import EventAvailable from "@mui/icons-material/EventAvailable";
import EventNote from "@mui/icons-material/EventNote";
import FileDownload from "@mui/icons-material/FileDownload";
import History from "@mui/icons-material/History";
import Inventory from "@mui/icons-material/Inventory";
import LocalShipping from "@mui/icons-material/LocalShipping";
import MoneyOff from "@mui/icons-material/MoneyOff";
import People from "@mui/icons-material/People";
import PeopleAlt from "@mui/icons-material/PeopleAlt";
import Payments from "@mui/icons-material/Payments";
import PersonSearch from "@mui/icons-material/PersonSearch";
import PointOfSale from "@mui/icons-material/PointOfSale";
import Policy from "@mui/icons-material/Policy";
import Receipt from "@mui/icons-material/Receipt";
import ReceiptLong from "@mui/icons-material/ReceiptLong";
import RequestQuote from "@mui/icons-material/RequestQuote";
import Schedule from "@mui/icons-material/Schedule";
import Security from "@mui/icons-material/Security";
import Settings from "@mui/icons-material/Settings";
import Shield from "@mui/icons-material/Shield";
import ShoppingCart from "@mui/icons-material/ShoppingCart";
import Star from "@mui/icons-material/Star";
import Storefront from "@mui/icons-material/Storefront";
import Work from "@mui/icons-material/Work";
import Warehouse from "@mui/icons-material/Warehouse";
import {
  Avatar,
  Box,
  Collapse,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Fragment, useState, useMemo, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

import { hasAllPermissions } from "../../authorization";
import { useTranslation } from "../../i18n";
import { primitives, semantic } from "../../theme/tokens";
import {
  COLLAPSED_WIDTH,
  DRAWER_WIDTH,
  HEADER_HEIGHT,
  MOBILE_DRAWER_ID,
  MOBILE_HEADER_HEIGHT,
  NAV_ACTIVE_RADIUS,
  SHELL_TOUCH_TARGET,
  shellFocusRing,
} from "../shellLayout";
import { useAuthStore } from "../../../features/auth/store/authStore";
import { useMyProfilePhoto } from "../../../features/profile/hooks/useMyProfilePhoto";
import { useObjectUrl } from "../../../utils/useObjectUrl";
import {
  createNavigationConfig,
  type NavItem,
  type NavigationConfig,
} from "../../navigation";

const TOUCH_TARGET = SHELL_TOUCH_TARGET;

function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.path === "/employees") {
    return pathname.startsWith("/employees");
  }
  if (item.path === "/tickets") {
    return pathname.startsWith("/tickets");
  }
  if (item.path === "/recruitment/vacancies") {
    return pathname.startsWith("/recruitment/vacancies");
  }
  if (item.path === "/recruitment/candidates") {
    return pathname.startsWith("/recruitment/candidates");
  }
  if (item.path === "/recruitment/applications") {
    return pathname.startsWith("/recruitment/applications");
  }
  if (item.path === "/recruitment/interviews") {
    return pathname.startsWith("/recruitment/interviews");
  }
  if (item.path === "/recruitment/offers") {
    return pathname.startsWith("/recruitment/offers");
  }
  if (item.path === "/recruitment/reports") {
    return pathname.startsWith("/recruitment/reports");
  }
  if (item.path === "/attendance/overtime") {
    // The Overtime group header and its "All Overtime" child share this path.
    // The group header is a container and never carries the highlight; the
    // child owns the landing page plus every sub-route beneath it
    // (`/pending`, `/unpaid`, `/:id`, `/:id/edit`, `/new`,
    // `/employee/:employeeId`). A boundary-aware prefix match keeps
    // `/attendance/overtimeX` from matching by accident.
    if (item.children && item.children.length > 0) {
      return false;
    }

    return pathname === item.path || pathname.startsWith(`${item.path}/`);
  }
  if (item.path === "/employee-evaluations") {
    // Boundary-aware: matches the list landing page plus sibling routes
    // (`/new`, `/:id`, `/:id/edit`). Longer exact siblings
    // (`/employee-evaluations/overview`, `/employee-evaluations/reports`)
    // still win via longest-match resolution in resolveActiveNavChain.
    return (
      pathname === item.path || pathname.startsWith(`${item.path}/`)
    );
  }
  return pathname === item.path;
}

/**
 * The chain of navigation items that represents the current page, ordered
 * deepest-first: `[leaf, …, top-level group]`.
 *
 * The winner is the longest match, with ties (a parent and child declaring
 * the same path, e.g. `/attendance` and its "Overview" child) resolved to the
 * deeper, page-level link. Both `aria-current="page"` and `Mui-selected` are
 * derived from this one result, so exactly one link is highlighted and the
 * two can never disagree. Permission-hidden items are skipped; their
 * children are still visited because the shell renders those children
 * directly when the parent is hidden.
 *
 * Returns `null` when nothing matches.
 */
function resolveActiveNavChain(
  config: NavigationConfig,
  pathname: string,
  canSee: (item: NavItem) => boolean,
): NavItem[] | null {
  const parents = new Map<NavItem, NavItem | null>();
  const state: {
    best: NavItem | null;
    bestLength: number;
    bestDepth: number;
  } = { best: null, bestLength: -1, bestDepth: -1 };

  const visit = (items: NavItem[], depth: number, parent: NavItem | null) => {
    for (const item of items) {
      parents.set(item, parent);

      if (canSee(item) && isNavItemActive(item, pathname)) {
        const length = item.path.length;

        if (
          state.best === null ||
          length > state.bestLength ||
          (length === state.bestLength && depth > state.bestDepth)
        ) {
          state.best = item;
          state.bestLength = length;
          state.bestDepth = depth;
        }
      }

      if (item.children) {
        visit(item.children, depth + 1, item);
      }
    }
  };

  for (const section of config.sections) {
    visit(section.items, 1, null);
  }

  const chain: NavItem[] = [];
  let cursor = state.best;

  while (cursor !== null) {
    chain.push(cursor);
    cursor = parents.get(cursor) ?? null;
  }

  return chain.length > 0 ? chain : null;
}

interface SidebarProps {
  mobileOpen: boolean;
  collapsed: boolean;
  onMobileClose: () => void;
  onToggleCollapse: () => void;
}

const iconMap = {
  Dashboard,
  People,
  Business,
  Work,
  AccountTree,
  EventNote,
  Balance,
  Policy,
  Star,
  AccessTime,
  Description,
  AttachFile,
  Receipt,
  Payments,
  ReceiptLong,
  Inventory,
  Warehouse,
  ShoppingCart,
  LocalShipping,
  Storefront,
  PointOfSale,
  PeopleAlt,
  AccountBalance,
  MoneyOff,
  CreditCard,
  AdminPanelSettings,
  Security,
  Shield,
  Category,
  History,
  Settings,
  ConfirmationNumber,
  Assessment,
  Assignment,
  EventAvailable,
  PersonSearch,
  RequestQuote,
  Schedule,
  FileDownload,
};

export function Sidebar({
  mobileOpen,
  collapsed,
  onMobileClose,
  onToggleCollapse,
}: SidebarProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));
  const isDesktop = !isMobile && !isTablet;
  const isRtl = theme.direction === "rtl";
  const location = useLocation();
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();
  const { data: photo } = useMyProfilePhoto();
  const photoUrl = useObjectUrl(photo);

  /** Icon rail: tablet is always collapsed; desktop follows the toggle. */
  const railCollapsed = !isMobile && (collapsed || isTablet);
  const showLabels = !railCollapsed;
  const tooltipPlacement = isRtl ? "left" : "right";
  const shellSurface =
    theme.palette.mode === "dark"
      ? semantic.surface.dark.sidebar
      : semantic.surface.light.sidebar;
  const restingBorder =
    theme.palette.mode === "dark"
      ? primitives.slate[500]
      : theme.palette.divider;

  const mainNavLabelColor =
    theme.palette.mode === "dark"
      ? theme.palette.text.primary
      : theme.palette.text.secondary;

  // All expandable groups start collapsed; `toggleSection` flips entries on
  // demand (no persistence, in-memory only). Missing keys read as collapsed.
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [expandedNavItems, setExpandedNavItems] = useState<Record<string, boolean>>({});

  const navConfig = useMemo(() => createNavigationConfig(iconMap), []);

  const initials = currentUser?.fullName
    ? currentUser.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  const toggleSection = (labelKey: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [labelKey]: !prev[labelKey],
    }));
  };

  const canSeeItem = (item: NavItem) => {
    if (!item.permission) return true;
    const requiredPermissions =
      typeof item.permission === "string"
        ? [item.permission]
        : item.permission;
    return hasAllPermissions(currentUser?.permissions, requiredPermissions);
  };

  const activeNavChain = resolveActiveNavChain(
    navConfig,
    location.pathname,
    canSeeItem,
  );

  const toggleNavItem = (path: string) => {
    setExpandedNavItems((prev) => ({
      ...prev,
      [path]: !prev[path],
    }));
  };

  const renderExpandAction = (item: NavItem) => {
    const isNavOpen = expandedNavItems[item.path] === true;
    const label = isNavOpen
      ? t("shell.hideSubItems")
      : t("shell.showSubItems");

    return (
      <Tooltip title={label} placement={tooltipPlacement} arrow>
        <IconButton
          size="small"
          aria-label={label}
          aria-expanded={isNavOpen}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            toggleNavItem(item.path);
          }}
          sx={{
            width: TOUCH_TARGET,
            height: TOUCH_TARGET,
            flexShrink: 0,
            borderRadius: `${NAV_ACTIVE_RADIUS}px`,
            color: "text.secondary",
            me: 1,
            "&:hover": {
              backgroundColor: "action.hover",
            },
          }}
        >
          <Box
            component="span"
            sx={{
              display: "inline-flex",
              fontSize: "0.75rem",
              transform: isNavOpen ? "rotate(0deg)" : "rotate(-90deg)",
              transition: "transform 0.2s",
            }}
          >
            ▾
          </Box>
        </IconButton>
      </Tooltip>
    );
  };

  const renderNavItem = (
    item: NavItem,
    options?: { child?: boolean; expandAction?: ReactNode },
  ) => {
    // Exactly one link is highlighted: the deepest match when labels are
    // shown, or the top-level ancestor when the rail is collapsed and the
    // children are not rendered at all.
    const isActiveLink = showLabels
      ? activeNavChain?.[0] === item
      : (activeNavChain?.includes(item) ?? false);

    const isMainGroupLabel = Boolean(options?.expandAction);

    return (
    <Tooltip
      key={item.path}
      title={railCollapsed ? t(item.labelKey) : ""}
      placement={tooltipPlacement}
      arrow
    >
      <Box
        component="li"
        // LM-07: 4px vertical gap (was 2px) so a focused item's ring
        // (2px outline + 2px offset = 4px footprint) lands in the gap on the
        // sidebar surface instead of overlapping a neighbouring selected pill.
        sx={{ display: "flex", alignItems: "center", mx: 0.5, mb: 0.5 }}
      >
        <ListItemButton
          component={Link}
          to={item.path}
          disabled={item.disabled}
          selected={isActiveLink}
          onClick={onMobileClose}
          aria-label={railCollapsed ? t(item.labelKey) : undefined}
          aria-current={isActiveLink ? "page" : undefined}
          sx={{
            flex: 1,
            minWidth: 0,
            borderRadius: `${NAV_ACTIVE_RADIUS}px`,
            mx: 0,
            mb: 0,
            py: 1,
            ps: railCollapsed ? 0 : options?.child ? 4 : 2.5,
            pe: railCollapsed ? 0 : options?.expandAction ? 1 : 1.5,
            justifyContent: railCollapsed ? "center" : "initial",
            minHeight: TOUCH_TARGET,
            "&.Mui-selected": {
              // 6C-B: raw brand primary (not the dark-lifted `primary.main`)
              // so white keeps 6.29:1 — on the lifted #9E99F1 white is 2.54:1.
              backgroundColor: semantic.brand.primary,
              color: "primary.contrastText",
              "&:hover": {
                backgroundColor: "primary.dark",
              },
              "& .MuiListItemIcon-root": {
                color: "primary.contrastText",
              },
              "& .MuiListItemText-primary": {
                fontWeight: 600,
                color: "primary.contrastText",
              },
            },
            "&:hover": {
              backgroundColor: "action.hover",
            },
            "&.Mui-disabled": {
              // Dim only the icon/label so disabled items stay de-emphasised,
              // but keep the container (and its badge) at full opacity — a
              // parent opacity crushed the "Coming Soon" badge below AA.
              opacity: 1,
              "& .MuiListItemIcon-root, & .MuiListItemText-root": {
                opacity: 0.5,
              },
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: railCollapsed ? 0 : 36,
              justifyContent: "center",
              color: "text.secondary",
            }}
          >
            <item.icon fontSize="small" />
          </ListItemIcon>
          {showLabels && (
            <ListItemText
              primary={t(item.labelKey)}
              slotProps={{
                primary: {
                  sx: {
                    fontSize: isMainGroupLabel
                      ? "0.9375rem"
                      : "0.8125rem",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    ...(options?.child
                      ? {}
                      : { color: mainNavLabelColor }),
                  },
                },
              }}
            />
          )}
          {showLabels && item.disabled && (
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontSize: "0.625rem",
                bgcolor: "action.hover",
                px: 0.75,
                py: 0.25,
                borderRadius: 1,
                flexShrink: 0,
              }}
            >
              {t("common.comingSoon")}
            </Typography>
          )}
        </ListItemButton>
        {options?.expandAction}
      </Box>
    </Tooltip>
    );
  };

  const drawerContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
        ...shellFocusRing,
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: showLabels ? "space-between" : "center",
          px: showLabels ? 2.5 : 1,
          height: { xs: MOBILE_HEADER_HEIGHT, sm: HEADER_HEIGHT },
          flexShrink: 0,
          borderBottom: 1,
          borderColor: restingBorder,
        }}
      >
        {showLabels ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: 2,
                bgcolor: semantic.brand.primary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "primary.contrastText",
                fontWeight: 700,
                fontSize: "0.875rem",
                flexShrink: 0,
              }}
            >
              M
            </Box>
            <Typography
              variant="h6"
              noWrap
              sx={{
                fontWeight: 700,
                letterSpacing: "-0.02em",
                fontSize: "1.0625rem",
              }}
            >
              {t("common.appName")}
            </Typography>
          </Box>
        ) : (
          !isDesktop && (
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: 2,
                bgcolor: semantic.brand.primary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "primary.contrastText",
                fontWeight: 700,
                fontSize: "0.875rem",
                flexShrink: 0,
              }}
            >
              M
            </Box>
          )
        )}

        {isMobile && (
          <Tooltip title={t("shell.closeMenu")} placement={tooltipPlacement} arrow>
            <IconButton
              aria-label={t("shell.closeMenu")}
              onClick={onMobileClose}
              sx={{
                width: TOUCH_TARGET,
                height: TOUCH_TARGET,
                color: "text.secondary",
                "&:hover": {
                  backgroundColor: "action.hover",
                },
              }}
            >
              <Close />
            </IconButton>
          </Tooltip>
        )}

        {isDesktop && (
          <Tooltip
            title={collapsed ? t("shell.expandSidebar") : t("shell.collapseSidebar")}
            placement={tooltipPlacement}
            arrow
          >
            <IconButton
              onClick={onToggleCollapse}
              aria-label={
                collapsed
                  ? t("shell.expandSidebar")
                  : t("shell.collapseSidebar")
              }
              aria-controls="app-sidebar-navigation"
              aria-expanded={!collapsed}
              sx={{
                width: TOUCH_TARGET,
                height: TOUCH_TARGET,
                color: "text.secondary",
                "&:hover": {
                  backgroundColor: "action.hover",
                },
              }}
            >
              <ChevronLeft
                sx={{
                  transform:
                    collapsed !== isRtl
                      ? "rotate(180deg)"
                      : "none",
                  transition: "transform 0.2s",
                  fontSize: "1.25rem",
                }}
              />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* Navigation */}
      <Box
        component="nav"
        id="app-sidebar-navigation"
        aria-label={t("shell.mainNavigation")}
        sx={{
          flexGrow: 1,
          overflowY: "auto",
          overflowX: "hidden",
          px: 1,
          pt: 0.5,
          pb: 2,
        }}
      >
        {navConfig.sections.map((section) => {
          const visibleItems = section.items.filter(
            (item) => canSeeItem(item) || (item.children ?? []).some(canSeeItem),
          );

          if (visibleItems.length === 0) return null;

          const isExpanded =
            railCollapsed || expandedSections[section.labelKey] === true;
          const hasSectionLabel = section.labelKey !== "";

          if (!hasSectionLabel) {
            return (
              <List key={section.labelKey} dense disablePadding sx={{ mb: 1 }}>
                {visibleItems.map((item) => renderNavItem(item))}
              </List>
            );
          }

          return (
            <Box key={section.labelKey} sx={{ mb: 0.5 }}>
              {showLabels && (
                <ListItemButton
                  onClick={() => toggleSection(section.labelKey)}
                  aria-expanded={isExpanded}
                  sx={{
                    borderRadius: 2,
                    mx: 0.5,
                    py: 0.75,
                    px: 1.5,
                    mb: 0.25,
                    minHeight: 40,
                  }}
                >
                  <ListItemText
                    primary={t(section.labelKey)}
                    slotProps={{
                      primary: {
                        sx: {
                          // Matches the Dashboard nav label typography
                          // (theme body1: direction-resolved fontFamily,
                          // fontWeight 400, normal letter-spacing) while
                          // sitting 2px larger (10px -> 12px) and uppercase.
                          // CSS uppercase leaves Arabic script untouched.
                          fontSize: "0.75rem",
                          fontWeight: 400,
                          textTransform: "uppercase",
                          color: "text.secondary",
                        },
                      },
                    }}
                  />
                  <Collapse
                    orientation="horizontal"
                    in={isExpanded}
                    timeout={200}
                  >
                    <Box
                      component="span"
                      sx={{
                        transform: isExpanded ? "rotate(0deg)" : "rotate(-90deg)",
                        transition: "transform 0.2s",
                        display: "inline-block",
                        fontSize: "0.75rem",
                        color: "text.secondary",
                      }}
                    >
                      ▾
                    </Box>
                  </Collapse>
                </ListItemButton>
              )}

              <Collapse
                in={isExpanded}
                timeout={200}
                sx={{
                  "& .MuiCollapse-wrapper": {
                    overflow: "visible",
                  },
                }}
              >
                <List dense disablePadding>
                  {visibleItems.map((item) => {
                    const childItems = (item.children ?? []).filter(canSeeItem);
                    const hasChildren = childItems.length > 0;
                    const showChildToggle =
                      hasChildren && showLabels;
                    const isNavOpen = expandedNavItems[item.path] === true;

                    if (!canSeeItem(item)) {
                      return childItems.map((child) => renderNavItem(child));
                    }

                    return (
                      <Fragment key={item.path}>
                        {renderNavItem(
                          item,
                          showChildToggle
                            ? { expandAction: renderExpandAction(item) }
                            : undefined,
                        )}
                        {showChildToggle && (
                          <Collapse in={isNavOpen} timeout={200}>
                            <List dense disablePadding>
                              {childItems.map((child) =>
                                renderNavItem(child, { child: true }),
                              )}
                            </List>
                          </Collapse>
                        )}
                      </Fragment>
                    );
                  })}
                </List>
              </Collapse>
            </Box>
          );
        })}
      </Box>

      {/* User section */}
      {showLabels && (
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderTop: 1,
            borderColor: restingBorder,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Avatar
            src={photoUrl ?? undefined}
            alt={t("employee.profilePhoto.alt", {
              name: currentUser?.fullName ?? "",
            })}
            sx={{
              width: 32,
              height: 32,
              fontSize: "0.75rem",
              fontWeight: 600,
              bgcolor: "primary.light",
              color: "primary.dark",
            }}
          >
            {initials}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                fontSize: "0.8125rem",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {currentUser?.fullName}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontSize: "0.6875rem",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                display: "block",
              }}
            >
              {currentUser?.email}
            </Typography>
          </Box>
        </Box>
      )}

      {railCollapsed && (
        <Box
          sx={{
            py: 1.5,
            display: "flex",
            justifyContent: "center",
            borderTop: 1,
            borderColor: restingBorder,
          }}
        >
          <Tooltip title={currentUser?.fullName ?? ""} placement={tooltipPlacement} arrow>
            <Avatar
              src={photoUrl ?? undefined}
              alt={t("employee.profilePhoto.alt", {
                name: currentUser?.fullName ?? "",
              })}
              sx={{
                width: 32,
                height: 32,
                fontSize: "0.75rem",
                fontWeight: 600,
                bgcolor: "primary.light",
                color: "primary.dark",
              }}
            >
              {initials}
            </Avatar>
          </Tooltip>
        </Box>
      )}
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        anchor="left"
        ModalProps={{ keepMounted: true }}
        slotProps={{
          paper: {
            id: MOBILE_DRAWER_ID,
            // MUI renders the temporary paper as role="dialog" with
            // aria-modal="true"; the dialog still needs an accessible name.
            "aria-label": t("shell.navigationMenu"),
          },
        }}
        sx={{
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            backgroundColor: shellSurface,
          },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  const drawerWidth = railCollapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        transition: theme.transitions.create("width", {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          overflowX: "hidden",
          backgroundColor: shellSurface,
          transition: theme.transitions.create("width", {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          borderInlineEnd: `1px solid ${restingBorder}`,
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}
