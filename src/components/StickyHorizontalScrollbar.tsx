import { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";

export interface StickyHorizontalScrollbarProps {
  /**
   * The real horizontal scrollport this component mirrors — the region's own
   * `TableContainer`. The region stays the authoritative surface for focus,
   * keyboard scrolling and screen readers; this is only a duplicate
   * affordance pinned to the viewport.
   */
  scrollElement: HTMLElement | null;
  /**
   * Suppress the proxy entirely. Used by explicit opt-outs and by regions
   * that are already their own vertical scrollport (`stickyMaxHeight`), where
   * the native scrollbar never leaves the region's bottom edge.
   */
  disabled?: boolean;
}

interface RegionEntry {
  scrollElement: HTMLElement;
  /** The region scrolls horizontally (`scrollWidth > clientWidth`). */
  overflow: boolean;
  /** The region is at least partly inside the viewport. */
  inViewport: boolean;
  /** The region's own bottom edge — and its native scrollbar — is below the fold. */
  belowFold: boolean;
  /** Every condition above: this region currently wants a proxy. */
  eligible: boolean;
}

/*
 * One proxy per page. A page may stack several regions and two fixed
 * scrollbars must never overlap, so every enabled instance registers here and
 * only the winner renders. Eligibility and the winner are recomputed from
 * IntersectionObserver / ResizeObserver callbacks — never from a scroll
 * handler, which only mirrors `scrollLeft`.
 */
const registry = new Map<number, RegionEntry>();
const subscribers = new Set<() => void>();
let winnerId: number | null = null;
let nextId = 0;

function subscribe(subscriber: () => void): () => void {
  subscribers.add(subscriber);
  return () => {
    subscribers.delete(subscriber);
  };
}

function reconcile(): void {
  const viewportBottom = window.innerHeight;
  let bestId: number | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const [id, entry] of registry) {
    if (!entry.eligible) continue;
    // Among eligible regions the one whose bottom edge is nearest the
    // viewport bottom owns the proxy; its scrollbar is the one out of reach.
    const bottom = entry.scrollElement.getBoundingClientRect().bottom;
    const distance = Math.abs(bottom - viewportBottom);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestId = id;
    }
  }

  winnerId = bestId;
  subscribers.forEach((notify) => notify());
}

export function StickyHorizontalScrollbar({
  scrollElement,
  disabled = false,
}: StickyHorizontalScrollbarProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const proxyRef = useRef<HTMLDivElement | null>(null);
  const idRef = useRef(0);

  const [eligible, setEligible] = useState(false);
  const [isWinner, setIsWinner] = useState(false);
  const [geometry, setGeometry] = useState<{
    left: number;
    width: number;
  } | null>(null);
  const [contentWidth, setContentWidth] = useState(0);

  const show = !disabled && eligible && isWinner && geometry !== null;

  useEffect(() => {
    return subscribe(() => {
      const entry = registry.get(idRef.current);
      setEligible(Boolean(entry?.eligible));
      setIsWinner(winnerId === idRef.current);
    });
  }, []);

  useEffect(() => {
    if (disabled || !scrollElement) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const region = scrollElement;
    const id = ++nextId;
    idRef.current = id;

    const entry: RegionEntry = {
      scrollElement: region,
      overflow: false,
      inViewport: false,
      belowFold: false,
      eligible: false,
    };
    registry.set(id, entry);

    const publish = () => {
      entry.eligible = entry.overflow && entry.inViewport && entry.belowFold;
      reconcile();
    };

    // Geometry only: physical viewport coordinates for a fixed overlay. Read
    // here (observer callbacks, which run with a clean layout) and never from
    // the scroll handler below.
    const applyGeometry = (rect: DOMRect) => {
      setGeometry((previous) =>
        previous &&
        Math.abs(previous.left - rect.left) < 0.5 &&
        Math.abs(previous.width - rect.width) < 0.5
          ? previous
          : { left: rect.left, width: rect.width },
      );
    };

    let observedContent: Element | null = region.firstElementChild;
    let contentObserver: ResizeObserver | null = null;

    const measure = () => {
      entry.overflow = region.scrollWidth - region.clientWidth > 1;
      applyGeometry(region.getBoundingClientRect());
      const width = region.scrollWidth;
      setContentWidth((previous) => (previous === width ? previous : width));

      // The table can change width while the region box does not (column
      // hiding, breakpoint switches), so follow the content element too.
      const content = region.firstElementChild;
      if (content && content !== observedContent && contentObserver) {
        if (observedContent) contentObserver.unobserve(observedContent);
        observedContent = content;
        contentObserver.observe(content);
      }
      publish();
    };

    const regionObserver = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          entry.inViewport = record.isIntersecting;
          if (record.isIntersecting) applyGeometry(record.boundingClientRect);
        }
        publish();
      },
      { threshold: 0 },
    );
    regionObserver.observe(region);

    const sentinelObserver = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          // The sentinel sits on the region's bottom edge: while it is out of
          // the viewport the native scrollbar is below the fold, which is the
          // only moment this proxy is worth showing.
          entry.belowFold = !record.isIntersecting;
        }
        publish();
      },
      { threshold: 0 },
    );
    sentinelObserver.observe(sentinel);

    contentObserver = new ResizeObserver(measure);
    contentObserver.observe(region);
    if (observedContent) contentObserver.observe(observedContent);

    // The winner is chosen from viewport geometry, so re-run it when the
    // viewport itself changes size (the observers already re-run on layout).
    const handleViewportResize = () => reconcile();
    window.addEventListener("resize", handleViewportResize);

    return () => {
      regionObserver.disconnect();
      sentinelObserver.disconnect();
      contentObserver?.disconnect();
      window.removeEventListener("resize", handleViewportResize);
      registry.delete(id);
      if (winnerId === id) winnerId = null;
      reconcile();
      if (idRef.current === id) idRef.current = 0;
    };
  }, [scrollElement, disabled]);

  useEffect(() => {
    const region = scrollElement;
    const proxy = proxyRef.current;
    if (disabled || !region || !proxy) return;

    // Raw `scrollLeft` copies between two scrollers that share the document
    // direction: correct in LTR and RTL alike, with no direction maths and no
    // `scrollWidth - clientWidth` heuristics. The epsilon guard drops the echo
    // of our own write instead of bouncing it back.
    const syncToProxy = () => {
      if (Math.abs(region.scrollLeft - proxy.scrollLeft) < 1) return;
      proxy.scrollLeft = region.scrollLeft;
    };
    const syncToRegion = () => {
      if (Math.abs(proxy.scrollLeft - region.scrollLeft) < 1) return;
      region.scrollLeft = proxy.scrollLeft;
    };

    region.addEventListener("scroll", syncToProxy, { passive: true });
    proxy.addEventListener("scroll", syncToRegion, { passive: true });

    return () => {
      region.removeEventListener("scroll", syncToProxy);
      proxy.removeEventListener("scroll", syncToRegion);
    };
  }, [scrollElement, disabled]);

  // Adopt the region's current offset as soon as the proxy becomes visible.
  useEffect(() => {
    const region = scrollElement;
    const proxy = proxyRef.current;
    if (!show || !region || !proxy) return;
    if (Math.abs(proxy.scrollLeft - region.scrollLeft) >= 1) {
      proxy.scrollLeft = region.scrollLeft;
    }
  }, [show, scrollElement]);

  if (disabled) return null;

  return (
    <>
      {/*
        Zero-visual sentinel pinned to the region's bottom edge (1px box with
        a matching negative margin = no flow change). Its intersection state
        is how the proxy knows the native scrollbar has left the viewport.
      */}
      <Box
        ref={sentinelRef}
        aria-hidden="true"
        component="div"
        sx={{ height: "1px", marginBottom: "-1px", width: "100%" }}
      />
      {/*
        Physical `left`/`width` on purpose: this is a viewport-fixed overlay
        positioned from `getBoundingClientRect()`, so it must stay physical in
        RTL as well — mirroring it would misalign it against the region.
        See docs/design-system/rtl.md ("What is deliberately physical").
      */}
      <Box
        ref={proxyRef}
        aria-hidden="true"
        component="div"
        sx={{
          position: "fixed",
          // Vertical anchor. Without an inset, a fixed box falls back to its
          // static (document) position — which, by construction, sits below
          // the fold exactly when this proxy is shown. The horizontal insets
          // stay in the measured `left`/`width` style below.
          bottom: 0,
          overflowX: "auto",
          overflowY: "hidden",
          height: "18px",
          boxSizing: "border-box",
          borderTop: 1,
          borderColor: "divider",
          backgroundColor: "background.paper",
          // Below modal/snackbar layers, on the TopBar layer.
          zIndex: (theme) => theme.zIndex.appBar,
          display: show ? "block" : "none",
        }}
        style={
          geometry ? { left: geometry.left, width: geometry.width } : undefined
        }
      >
        <Box
          component="div"
          sx={{ height: "1px" }}
          style={{ width: contentWidth }}
        />
      </Box>
    </>
  );
}
