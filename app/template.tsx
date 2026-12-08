import type { ReactNode } from "react";

/**
 * Nagre-render ulit ito sa bawat paglipat ng page, kaya may fade-up
 * transition ang bawat route (login → dashboard, atbp.).
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-fade-up">{children}</div>;
}