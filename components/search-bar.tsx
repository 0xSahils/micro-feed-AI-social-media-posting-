"use client";
import React from "react";

export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [local, setLocal] = React.useState(value);

  React.useEffect(() => setLocal(value), [value]);

  React.useEffect(() => {
    const t = setTimeout(() => onChange(local), 300);
    return () => clearTimeout(t);
  }, [local, onChange]);

  return (
    <input
      type="search"
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      placeholder="Search posts..."
      style={{ width: "100%", padding: 8, background: "var(--panel)", color: "var(--fg)", border: "1px solid var(--border)", borderRadius: 8 }}
    />
  );
}