/**
 * Focuses the first field marked `aria-invalid="true"` after a failed
 * react-hook-form submit, scrolling it into view when appropriate.
 */
export function focusFirstFormError(): void {
  window.requestAnimationFrame(() => {
    const element = document.querySelector<HTMLElement>(
      '[aria-invalid="true"]',
    );
    if (!element) return;
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block: "center", behavior: "smooth" });
  });
}
