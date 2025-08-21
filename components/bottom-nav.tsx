"use client";
import React from "react";
import Link from "next/link";

export function BottomNav() {
  return (
    <nav style={bar as React.CSSProperties}>
      <div style={inner as React.CSSProperties}>
        <Link href="/" style={item as React.CSSProperties}>Home</Link>
        <a href="#composer" style={item as React.CSSProperties}>Compose</a>
        <Link href="/login" style={item as React.CSSProperties}>Login</Link>
      </div>
    </nav>
  );
}

const bar = {
  position: "fixed",
  bottom: 0,
  left: 0,
  right: 0,
  height: 56,
  background: "var(--panel)",
  borderTop: "1px solid var(--border)",
  zIndex: 20,
};

const inner = {
  maxWidth: 720,
  margin: "0 auto",
  height: "100%",
  padding: "0 16px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-around",
};

const item = {
  color: "var(--fg)",
  textDecoration: "none",
  padding: "8px 12px",
  borderRadius: 6,
};