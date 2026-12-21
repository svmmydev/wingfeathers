"use client";

import Image, { type ImageProps } from "next/image";

export function ProtectedImage({ className, ...props }: ImageProps) {
  return (
    <Image
      {...props}
      draggable={false}
      alt={props.alt ?? ""}
      onContextMenu={(event) => event.preventDefault()}
      className={`${className ?? ""} select-none [-webkit-touch-callout:none]`}
    />
  );
}
