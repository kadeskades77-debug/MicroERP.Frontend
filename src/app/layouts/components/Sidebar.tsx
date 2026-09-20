import AccessTime from "@mui/icons-material/AccessTime";
import AccountBalance from "@mui/icons-material/AccountBalance";
import AccountTree from "@mui/icons-material/AccountTree";
import AdminPanelSettings from "@mui/icons-material/AdminPanelSettings";
import Assessment from "@mui/icons-material/Assessment";
import AttachFile from "@mui/icons-material/AttachFile";
import Balance from "@mui/icons-material/Balance";
import Business from "@mui/icons-material/Business";
import Category from "@mui/icons-material/Category";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import CreditCard from "@mui/icons-material/CreditCard";
import Dashboard from "@mui/icons-material/Dashboard";
import Description from "@mui/icons-material/Description";
import EventNote from "@mui/icons-material/EventNote";
import FileDownload from "@mui/icons-material/FileDownload";
import History from "@mui/icons-material/History";
import Inventory from "@mui/icons-material/Inventory";
import LocalShipping from "@mui/icons-material/LocalShipping";
import MoneyOff from "@mui/icons-material/MoneyOff";
import People from "@mui/icons-material/People";
import PeopleAlt from "@mui/icons-material/PeopleAlt";
import Payments from "@mui/icons-material/Payments";
import PointOfSale from "@mui/icons-material/PointOfSale";
import Policy from "@mui/icons-material/Policy";
import Receipt from "@mui/icons-material/Receipt";
import ReceiptLong from "@mui/icons-material/ReceiptLong";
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
import ExpandMore from "@mui/icons-material/ExpandMore";
import { useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";

import { hasPermission } from "../../authorization";
import { useTranslation } from "../../i18n";
import { useAuthStore } from "../../../features/auth/store/authStore";
import { createNavigationConfig, type NavItem } from "../../navigation";

const DRAWER_WIDTH = 260;
const COLLAPSED_WIDTH = 72;
const HEADER_HEIGHT = 64;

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
  FileDownload,
  Assessment,
  Description,
  AttachFile,
  Receipt,
  Payments,
  ReceiptLong,
  Schedule,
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
};

export function Sidebar({
  mobileOpen,
  collapsed,
  onMobileClose,
  onToggleCollapse,
}: SidebarProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const location = useLocation();
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    "": true,
    "navSections.organization": true,
    "navSections.timeAndLeave": true,
    "navSections.documents": true,
    "navSections.payroll": true,
    "navSections.operations": false,
    "navSections.finance": false,
    "navSections.administration": false,
  });

  const [expandedParents, setExpandedParents] = useState<Record<string, boolean>>({
    "navigation.leave": true,
    "navigation.attendance": true,
    "attendance.devicesTitle": true,
    "navigation.reports": true,
  });

  const navConfig = useMemo(() => createNavigationConfig(iconMap), []);

  const initials = currentUser?.fullName
    ? currentUser.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  const isActive = (item: NavItem) => {
    if (item.children && item.children.length > 0) {
      return item.children.some(
        (child) =>
          location.pathname === child.path ||
          (child.path !== "/" && location.pathname.startsWith(child.path + "/"))
      );
    }
    if (item.path === "/employees") {
      return location.pathname.startsWith("/employees");
    }
    return location.pathname === item.path;
  };

  const isChildActive = (child: NavItem) => {
    if (child.path === "/employees") {
      return location.pathname.startsWith("/employees");
    }
    return location.pathname === child.path;
  };

  const toggleSection = (labelKey: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [labelKey]: !prev[labelKey],
    }));
  };

  const toggleParent = (labelKey: string) => {
    setExpandedParents((prev) => ({
      ...prev,
      [labelKey]: !prev[labelKey],
    }));
  };

  const drawerContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed && !isMobile ? "center" : "space-between",
          px: collapsed && !isMobile ? 0 : 2.5,
          height: HEADER_HEIGHT,
          flexShrink: 0,
        }}
      >
        {(!collapsed || isMobile) && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: 2,
                bgcolor: "primary.main",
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
        )}

        {!isMobile && (
          <IconButton
            onClick={onToggleCollapse}
            size="small"
            sx={{
              color: "text.secondary",
              "&:hover": {
                backgroundColor: "action.hover",
              },
            }}
          >
            <ChevronLeft
              sx={{
                transform: collapsed ? "rotate(180deg)" : "none",
                transition: "transform 0.2s",
                fontSize: "1.25rem",
              }}
            />
          </IconButton>
        )}
      </Box>

      {/* Navigation */}
      <Box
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
          const visibleItems = section.items.filter((item) => {
            if (!item.permission) return true;
            return hasPermission(currentUser?.permissions, item.permission);
          });

          if (visibleItems.length === 0) return null;

          const isExpanded = expandedSections[section.labelKey] !== false;
          const hasSectionLabel = section.labelKey !== "";

          if (!hasSectionLabel) {
            return (
              <List key={section.labelKey} dense disablePadding sx={{ mb: 1 }}>
                {visibleItems.map((item) => (
                  <Tooltip
                    key={item.path}
                    title={collapsed && !isMobile ? item.labelKey : ""}
                    placement="right"
                    arrow
                  >
                    <ListItemButton
                      component={Link}
                      to={item.path}
                      disabled={item.disabled}
                      selected={isActive(item)}
                      onClick={onMobileClose}
                      sx={{
                        borderRadius: 2,
                        mb: 0.25,
                        mx: 0.5,
                        py: 1,
                        px: collapsed && !isMobile ? 0 : 2,
                        justifyContent: collapsed && !isMobile ? "center" : "initial",
                        minHeight: 40,
                        "&.Mui-selected": {
                          backgroundColor: "primary.main",
                          color: "primary.contrastText",
                          "&:hover": {
                            backgroundColor: "primary.dark",
                          },
                          "& .MuiListItemIcon-root": {
                            color: "primary.contrastText",
                          },
                          "& .MuiListItemText-primary": {
                            fontWeight: 600,
                          },
                        },
                        "&:hover": {
                          backgroundColor: "action.hover",
                        },
                        "&.Mui-disabled": {
                          opacity: 0.5,
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: collapsed && !isMobile ? 0 : 36,
                          justifyContent: "center",
                          color: "text.secondary",
                        }}
                      >
                        <item.icon fontSize="small" />
                      </ListItemIcon>
                      {(!collapsed || isMobile) && (
                        <ListItemText
                          primary={t(item.labelKey)}
                          slotProps={{
                            primary: {
                              sx: { fontSize: "0.8125rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
                            },
                          }}
                        />
                      )}
                      {(!collapsed || isMobile) && item.disabled && (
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
                  </Tooltip>
                ))}
              </List>
            );
          }

          return (
            <Box key={section.labelKey} sx={{ mb: 0.5 }}>
              {(!collapsed || isMobile) && (
                <ListItemButton
                  onClick={() => toggleSection(section.labelKey)}
                  sx={{
                    borderRadius: 2,
                    mx: 0.5,
                    py: 0.75,
                    px: 1.5,
                    mb: 0.25,
                    minHeight: 32,
                  }}
                >
                  <ListItemText
                    primary={t(section.labelKey)}
                    slotProps={{
                      primary: {
                        sx: {
                          variant: "overline",
                          fontSize: "0.625rem",
                          color: "text.secondary",
                          fontWeight: 600,
                          letterSpacing: "0.08em",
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
                    const hasChildren = item.children && item.children.length > 0;
                    const isParentExpanded = expandedParents[item.labelKey] !== false;

                    if (hasChildren) {
                      const visibleChildren = item.children!.filter((child) => {
                        if (!child.permission) return true;
                        return hasPermission(currentUser?.permissions, child.permission);
                      });

                      return (
                        <Box key={item.labelKey}>
                          <Tooltip
                            title={collapsed && !isMobile ? t(item.labelKey) : ""}
                            placement="right"
                            arrow
                          >
                            <ListItemButton
                              disabled={item.disabled}
                              selected={isActive(item)}
                              onClick={(e) => {
                                e.preventDefault();
                                if (collapsed && !isMobile) {
                                  toggleParent(item.labelKey);
                                } else {
                                  toggleParent(item.labelKey);
                                }
                                onMobileClose();
                              }}
                              sx={{
                                borderRadius: 2,
                                mb: 0.25,
                                mx: 0.5,
                                py: 1,
                                pl: collapsed && !isMobile ? 0 : 2.5,
                                pr: collapsed && !isMobile ? 0 : 1.5,
                                justifyContent: collapsed && !isMobile ? "center" : "initial",
                                minHeight: 38,
                                "&.Mui-selected": {
                                  backgroundColor: "action.hover",
                                  "&:hover": {
                                    backgroundColor: "action.hover",
                                  },
                                },
                                "&:hover": {
                                  backgroundColor: "action.hover",
                                },
                                "&.Mui-disabled": {
                                  opacity: 0.5,
                                },
                              }}
                            >
                              <ListItemIcon
                                sx={{
                                  minWidth: collapsed && !isMobile ? 0 : 36,
                                  justifyContent: "center",
                                  color: isActive(item) ? "primary.main" : "text.secondary",
                                }}
                              >
                                <item.icon fontSize="small" />
                              </ListItemIcon>
                              {(!collapsed || isMobile) && (
                                <ListItemText
                                  primary={t(item.labelKey)}
                                  slotProps={{
                                    primary: {
                                      sx: {
                                        fontSize: "0.8125rem",
                                        fontWeight: isActive(item) ? 600 : 400,
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                      },
                                    },
                                  }}
                                />
                              )}
                              {(!collapsed || isMobile) && (
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.5,
                                  }}
                                >
                                  {item.disabled && (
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
                                  <ExpandMore
                                    sx={{
                                      fontSize: "1rem",
                                      color: "text.secondary",
                                      transform: isParentExpanded ? "rotate(0deg)" : "rotate(-90deg)",
                                      transition: "transform 0.2s",
                                    }}
                                  />
                                </Box>
                              )}
                            </ListItemButton>
                          </Tooltip>

                          <Collapse in={isParentExpanded} timeout={200}>
                            <List dense disablePadding>
                              {visibleChildren.map((child) => (
                                <Tooltip
                                  key={child.path}
                                  title={collapsed && !isMobile ? t(child.labelKey) : ""}
                                  placement="right"
                                  arrow
                                >
                                  <ListItemButton
                                    component={Link}
                                    to={child.path}
                                    disabled={child.disabled}
                                    selected={isChildActive(child)}
                                    onClick={onMobileClose}
                                    sx={{
                                      borderRadius: 2,
                                      mb: 0.25,
                                      mx: 0.5,
                                      py: 0.75,
                                      pl: collapsed && !isMobile ? 0 : 4.5,
                                      pr: collapsed && !isMobile ? 0 : 1.5,
                                      justifyContent: collapsed && !isMobile ? "center" : "initial",
                                      minHeight: 34,
                                      "&.Mui-selected": {
                                        backgroundColor: "primary.main",
                                        color: "primary.contrastText",
                                        "&:hover": {
                                          backgroundColor: "primary.dark",
                                        },
                                        "& .MuiListItemIcon-root": {
                                          color: "primary.contrastText",
                                        },
                                        "& .MuiListItemText-primary": {
                                          fontWeight: 600,
                                        },
                                      },
                                      "&:hover": {
                                        backgroundColor: "action.hover",
                                      },
                                      "&.Mui-disabled": {
                                        opacity: 0.5,
                                      },
                                    }}
                                  >
                                    <ListItemIcon
                                      sx={{
                                        minWidth: collapsed && !isMobile ? 0 : 28,
                                        justifyContent: "center",
                                        color: "text.secondary",
                                      }}
                                    >
                                      <child.icon fontSize="small" />
                                    </ListItemIcon>
                                    {(!collapsed || isMobile) && (
                                      <ListItemText
                                        primary={t(child.labelKey)}
                                        slotProps={{
                                          primary: {
                                            sx: {
                                              fontSize: "0.8125rem",
                                              overflow: "hidden",
                                              textOverflow: "ellipsis",
                                              whiteSpace: "nowrap",
                                            },
                                          },
                                        }}
                                      />
                                    )}
                                    {(!collapsed || isMobile) && child.disabled && (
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
                                </Tooltip>
                              ))}
                            </List>
                          </Collapse>
                        </Box>
                      );
                    }

                    return (
                      <Tooltip
                        key={item.path}
                        title={collapsed && !isMobile ? t(item.labelKey) : ""}
                        placement="right"
                        arrow
                      >
                        <ListItemButton
                          component={Link}
                          to={item.path}
                          disabled={item.disabled}
                          selected={isActive(item)}
                          onClick={onMobileClose}
                          sx={{
                            borderRadius: 2,
                            mb: 0.25,
                            mx: 0.5,
                            py: 1,
                            pl: collapsed && !isMobile ? 0 : 2.5,
                            pr: collapsed && !isMobile ? 0 : 1.5,
                            justifyContent: collapsed && !isMobile ? "center" : "initial",
                            minHeight: 38,
                            "&.Mui-selected": {
                              backgroundColor: "primary.main",
                              color: "primary.contrastText",
                              "&:hover": {
                                backgroundColor: "primary.dark",
                              },
                              "& .MuiListItemIcon-root": {
                                color: "primary.contrastText",
                              },
                              "& .MuiListItemText-primary": {
                                fontWeight: 600,
                              },
                            },
                            "&:hover": {
                              backgroundColor: "action.hover",
                            },
                            "&.Mui-disabled": {
                              opacity: 0.5,
                            },
                          }}
                        >
                          <ListItemIcon
                            sx={{
                              minWidth: collapsed && !isMobile ? 0 : 36,
                              justifyContent: "center",
                              color: "text.secondary",
                            }}
                          >
                            <item.icon fontSize="small" />
                          </ListItemIcon>
                          {(!collapsed || isMobile) && (
                            <ListItemText
                              primary={t(item.labelKey)}
                              slotProps={{
                                primary: {
                                  sx: { fontSize: "0.8125rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
                                },
                              }}
                            />
                          )}
                          {(!collapsed || isMobile) && item.disabled && (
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
                      </Tooltip>
                    );
                  })}
                </List>
              </Collapse>
            </Box>
          );
        })}
      </Box>

      {/* User section */}
      {(!collapsed || isMobile) && (
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderTop: 1,
            borderColor: "divider",
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Avatar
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

      {collapsed && !isMobile && (
        <Box
          sx={{
            py: 1.5,
            display: "flex",
            justifyContent: "center",
            borderTop: 1,
            borderColor: "divider",
          }}
        >
          <Tooltip title={currentUser?.fullName ?? ""} placement="right" arrow>
            <Avatar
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
        ModalProps={{ keepMounted: true }}
        sx={{
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
          },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  const drawerWidth = collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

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
          transition: theme.transitions.create("width", {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          borderInlineEnd: `1px solid ${theme.palette.divider}`,
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}

export { DRAWER_WIDTH, COLLAPSED_WIDTH, HEADER_HEIGHT };
