import type { KeyboardEvent } from "react";

export function rowKeyboardProps(
  onActivate: () => void,
  label?: string,
) {
  return {
    tabIndex: 0,
    ...(label ? { "aria-label": label } : {}),
    onKeyDown: (event: KeyboardEvent<HTMLTableRowElement>) => {
      if (event.target !== event.currentTarget) {
        return;
      }

      if (event.key !== "Enter" && event.key !== " ") {
        return;
      }

      event.preventDefault();
      onActivate();
    },
  };
}
