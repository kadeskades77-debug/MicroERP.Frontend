import { useLayoutEffect, useState } from "react";

/**
 * Object URLs are an external browser resource: they must be created
 * after commit and revoked when the blob changes or on unmount.
 *
 * Photo blobs arrive through the authenticated API client (an `<img src>`
 * cannot carry the Authorization header), so surfaces that render them
 * convert the blob here before handing it to the Avatar.
 */
export function useObjectUrl(
  blob: Blob | null | undefined,
): string | null {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useLayoutEffect(() => {
    if (!blob) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setObjectUrl(null);
      return;
    }

    const url = URL.createObjectURL(blob);
    setObjectUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [blob]);

  return objectUrl;
}
