import { useCallback, useState } from "react";
import { TableContainer } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { StickyHorizontalScrollbar } from "./StickyHorizontalScrollbar";

interface TableRegionProps {
  /** id of an existing visible heading used as the region's accessible name. */
  labelId?: string;
  /** Explicit accessible name; used only when no `labelId` is provided. */
  label?: string;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
  /**
   * Opt-in sticky table header. The region only pins its header cells when it
   * is itself the vertical scrollport, so a value here also bounds the region
   * to that height and lets the body scroll under the pinned header. Omit it
   * (the default) to keep the current unbounded, page-scrolled behaviour, so
   * no existing table changes its scroll or layout.
   */
  stickyMaxHeight?: string | number;
  /**
   * Mirror the region's horizontal scrollbar as a viewport-level sticky bar
   * once the region's own scrollbar has scrolled below the fold. Pass `false`
   * to keep the legacy behaviour (the native scrollbar only). Always
   * suppressed when `stickyMaxHeight` is set: there the region is its own
   * vertical scrollport, so its scrollbar never leaves the bottom edge.
   */
  stickyHorizontalScrollbar?: boolean;
}

export function TableRegion({
  labelId,
  label,
  children,
  sx,
  stickyMaxHeight,
  stickyHorizontalScrollbar = true,
}: TableRegionProps) {
  const named = Boolean(labelId) || Boolean(label);
  const sticky = stickyMaxHeight !== undefined;

  const [scrollElement, setScrollElement] = useState<HTMLElement | null>(null);
  const handleContainerRef = useCallback((node: HTMLElement | null) => {
    setScrollElement(node);
  }, []);

  const containerSx: SxProps<Theme> = [
    { overflowX: "auto" },
    ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
    ...(named
      ? [
          {
            "&:focus-visible": {
              outline: "2px solid",
              outlineOffset: 2,
              outlineColor: "primary.main",
            },
          },
        ]
      : []),
    ...(sticky
      ? [
          {
            maxHeight: stickyMaxHeight,
            // Mirrors MUI's own `stickyHeader` declarations so the header
            // works whether or not the inner table opts in as well.
            "& .MuiTable-root": { borderCollapse: "separate" },
            "& .MuiTableCell-head": {
              position: "sticky",
              top: 0,
              zIndex: 2,
            },
          },
        ]
      : []),
  ];

  return (
    <>
      <TableContainer
        ref={handleContainerRef}
        role={named ? "region" : undefined}
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : label}
        tabIndex={named ? 0 : undefined}
        sx={containerSx}
      >
        {children}
      </TableContainer>
      <StickyHorizontalScrollbar
        scrollElement={scrollElement}
        disabled={stickyHorizontalScrollbar === false || sticky}
      />
    </>
  );
}
