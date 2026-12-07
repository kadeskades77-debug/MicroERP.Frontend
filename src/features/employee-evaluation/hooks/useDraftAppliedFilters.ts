import { useCallback, useMemo, useState } from "react";

export function shallowEqual(a: object, b: object): boolean {
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every(
    (key) =>
      Object.is(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key],
      ),
  );
}

export interface DraftAppliedFilters<T extends object> {
  draft: T;
  applied: T;
  isDirty: boolean;
  updateDraft: (patch: Partial<T>) => void;
  setDraft: (value: T) => void;
  replace: (value: T) => void;
  apply: () => void;
  reset: () => void;
}

export function useDraftAppliedFilters<T extends object>(
  initialValue: T,
): DraftAppliedFilters<T> {
  const [initial] = useState(initialValue);
  const [draft, setDraft] = useState<T>(initialValue);
  const [applied, setApplied] = useState<T>(initialValue);

  const updateDraft = useCallback((patch: Partial<T>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const setDraftValue = useCallback((value: T) => {
    setDraft(value);
  }, []);

  const replace = useCallback((value: T) => {
    setDraft(value);
    setApplied(value);
  }, []);

  const apply = useCallback(() => {
    setApplied(draft);
  }, [draft]);

  const reset = useCallback(() => {
    setDraft(initial);
    setApplied(initial);
  }, [initial]);

  const isDirty = useMemo(
    () => !shallowEqual(draft, applied),
    [draft, applied],
  );

  return {
    draft,
    applied,
    isDirty,
    updateDraft,
    setDraft: setDraftValue,
    replace,
    apply,
    reset,
  };
}
