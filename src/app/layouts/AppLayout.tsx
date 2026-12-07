import { Box } from "@mui/material";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import {
  Outlet,
  useLocation,
  useNavigationType,
} from "react-router-dom";

import { useTranslation } from "../i18n";
import {
  createNavigationConfig,
  type NavItem,
  type NavigationConfig,
} from "../navigation";
import { Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { CommandPalette } from "./components/CommandPalette";
import { useSidebarCollapsed } from "./hooks/useSidebarCollapsed";
import {
  HEADER_HEIGHT,
  MOBILE_HEADER_HEIGHT,
} from "./shellLayout";

interface NavPathLabel {
  path: string;
  labelKey: string;
}

function collectNavPathLabels(
  config: NavigationConfig,
): NavPathLabel[] {
  const entries: NavPathLabel[] = [];

  const visit = (items: NavItem[]) => {
    for (const item of items) {
      entries.push({
        path: item.path,
        labelKey: item.labelKey,
      });
      if (item.children) {
        visit(item.children);
      }
    }
  };

  for (const section of config.sections) {
    visit(section.items);
  }

  return entries;
}

function resolvePageTitle(
  pathname: string,
  entries: NavPathLabel[],
  t: (key: string) => string,
): string {
  let bestPath = "";
  let bestLabelKey = "";

  for (const entry of entries) {
    const matches =
      pathname === entry.path ||
      pathname.startsWith(`${entry.path}/`);

    if (matches && entry.path.length > bestPath.length) {
      bestPath = entry.path;
      bestLabelKey = entry.labelKey;
    }
  }

  return bestLabelKey ? t(bestLabelKey) : "";
}

const visuallyHiddenSx = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchSelectedIndex, setSearchSelectedIndex] = useState(0);

  const location = useLocation();
  const navigationType = useNavigationType();
  const { t } = useTranslation();

  const navEntries = useMemo(
    () => collectNavPathLabels(createNavigationConfig({})),
    [],
  );
  const pageTitle = useMemo(
    () =>
      resolvePageTitle(
        location.pathname,
        navEntries,
        t,
      ),
    [location.pathname, navEntries, t],
  );
  const fullTitle = useMemo(
    () =>
      pageTitle
        ? `${pageTitle} · ${t("common.appName")}`
        : t("common.appName"),
    [pageTitle, t],
  );

  const mainRef = useRef<HTMLElement>(null);
  const activePathRef = useRef<string | null>(null);
  const scrollPositionsRef = useRef(
    new Map<string, number>(),
  );
  const [announcement, setAnnouncement] = useState("");

  useLayoutEffect(() => {
    document.title = fullTitle;
  }, [fullTitle]);

  useLayoutEffect(() => {
    const previousPath = activePathRef.current;
    activePathRef.current = location.pathname;

    if (
      previousPath === null ||
      previousPath === location.pathname
    ) {
      return;
    }

    const savedTop =
      navigationType === "POP"
        ? scrollPositionsRef.current.get(location.pathname)
        : undefined;

    window.scrollTo({ top: savedTop ?? 0, left: 0 });
    mainRef.current?.focus({ preventScroll: true });
    setAnnouncement((previous) =>
      previous === fullTitle
        ? `${fullTitle}\u00A0`
        : fullTitle,
    );
  }, [location.pathname, navigationType, fullTitle]);

  useEffect(() => {
    const handleScroll = () => {
      const path = activePathRef.current;
      if (path !== null) {
        scrollPositionsRef.current.set(
          path,
          window.scrollY,
        );
      }
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });
    return () =>
      window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSkipLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      mainRef.current?.focus();
    },
    [],
  );

  const handleMobileToggle = () => {
    setMobileOpen((prev) => !prev);
  };

  const handleMobileClose = () => {
    setMobileOpen(false);
  };

  const handleToggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  const handleSearchOpen = useCallback(() => {
    setSearchOpen(true);
    setSearchQuery("");
    setSearchSelectedIndex(0);
    setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>(
        '[data-command-palette-input]',
      );
      input?.focus();
    }, 50);
  }, []);

  const handleSearchClose = useCallback(() => {
    setSearchOpen(false);
    setSearchQuery("");
    setSearchSelectedIndex(0);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => {
          if (!prev) {
            setSearchQuery("");
            setSearchSelectedIndex(0);
          }
          return !prev;
        });
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
      }}
    >
      <Box
        component="a"
        href="#main-content"
        onClick={handleSkipLinkClick}
        sx={{
          position: "absolute",
          top: 8,
          insetInlineStart: 8,
          zIndex: (theme) => theme.zIndex.modal + 1,
          px: 2,
          py: 1.25,
          bgcolor: "background.paper",
          color: "text.primary",
          border: 1,
          borderColor: "divider",
          borderRadius: 1,
          fontWeight: 600,
          fontSize: "0.875rem",
          lineHeight: 1.5,
          textDecoration: "none",
          // D-2: no numeric width/height here — MUI maps `width: 1` to 100%,
          // and with `insetInlineStart: 8` that made the absolute box extend
          // 8px past the viewport (documentElement.scrollWidth = clientWidth
          // + 8 on every page). Auto (shrink-to-fit) plus clip-path keeps the
          // link hidden at rest without contributing horizontal overflow;
          // the :focus rule below restores the visible expanded state.
          overflow: "hidden",
          clipPath: "inset(50%)",
          whiteSpace: "nowrap",
          "&:focus": {
            width: "auto",
            height: "auto",
            overflow: "visible",
            clipPath: "none",
            whiteSpace: "normal",
            boxShadow: (theme) => theme.shadows[3],
          },
        }}
      >
        {t("common.skipToContent")}
      </Box>
      <Box
        component="span"
        aria-live="polite"
        aria-atomic="true"
        sx={visuallyHiddenSx}
      >
        {announcement}
      </Box>
      <Sidebar
        mobileOpen={mobileOpen}
        collapsed={collapsed}
        onMobileClose={handleMobileClose}
        onToggleCollapse={handleToggleCollapse}
      />

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          minWidth: 0,
        }}
      >
        <TopBar
          onMenuClick={handleMobileToggle}
          onSearchOpen={handleSearchOpen}
          mobileOpen={mobileOpen}
        />

        <Box
          component="main"
          ref={mainRef}
          id="main-content"
          tabIndex={-1}
          sx={{
            flexGrow: 1,
            p: { xs: 2, sm: 3, md: 4, xl: 5 },
            backgroundColor: "background.default",
            scrollMarginTop: {
              xs: MOBILE_HEADER_HEIGHT,
              sm: HEADER_HEIGHT,
            },
          }}
        >
          <Outlet />
        </Box>
      </Box>

      <CommandPalette
        open={searchOpen}
        query={searchQuery}
        selectedIndex={searchSelectedIndex}
        onQueryChange={setSearchQuery}
        onSelectedIndexChange={setSearchSelectedIndex}
        onClose={handleSearchClose}
      />
    </Box>
  );
}
