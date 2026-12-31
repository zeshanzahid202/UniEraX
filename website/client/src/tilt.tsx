// Static container wrapper (pointer 3D tilt and cursor glare removed per founder design lock).

import type { ReactNode } from "react";

export function Tilt({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  scale?: number;
}) {
  return <div className={className}>{children}</div>;
}
