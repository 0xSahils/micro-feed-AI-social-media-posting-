import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Microfeed",
  description: "A tiny micro feed with Next.js + Supabase",
};

import { SiteHeader } from "@/components/site-header";
import { BottomNav } from "@/components/bottom-nav";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={bodyStyle as React.CSSProperties}>
        <SiteHeader />
        <div style={containerStyle as React.CSSProperties}>{children}</div>
        <BottomNav />
      </body>
    </html>
  );
}

// Dark mix theme via CSS variables
const bodyStyle = {
  fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
  margin: 0,
  color: "var(--fg)",
  background: "var(--bg)",
  // define variables on body for easy theming
  ['--bg' as any]: "#0f1115",
  ['--panel' as any]: "#151924",
  ['--fg' as any]: "#e6e6e6",
  ['--muted' as any]: "#a0a6b0",
  ['--border' as any]: "#2a2f3a",
  ['--btn-bg' as any]: "#1e2533",
  ['--btn-alt-bg' as any]: "#1b4b2e",
} as const;

const containerStyle = {
  maxWidth: 720,
  margin: "0 auto",
  padding: "72px 16px 72px", // top+bottom padding to avoid fixed bars
};