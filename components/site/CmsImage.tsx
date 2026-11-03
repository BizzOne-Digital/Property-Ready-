"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export const PLACEHOLDER = "/placeholder/image.svg";

/** Legacy `/uploads/...` paths and missing/deleted images degrade to a branded placeholder instead of a broken icon. */
export function resolveImage(src: string | null | undefined) {
  if (!src || src.startsWith("/uploads/")) return PLACEHOLDER;
  return src;
}

export function CmsImage({ src, alt, ...rest }: Omit<ImageProps, "src"> & { src: string | null | undefined }) {
  const [failed, setFailed] = useState<string | null>(null);
  const resolved = resolveImage(src);
  const current = failed === resolved ? PLACEHOLDER : resolved;
  return (
    <Image
      {...rest}
      src={current}
      alt={alt}
      unoptimized={current === PLACEHOLDER || rest.unoptimized}
      onError={() => setFailed(resolved)}
    />
  );
}
