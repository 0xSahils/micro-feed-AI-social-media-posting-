"use client";
import React from "react";
import type { Post } from "@/types/post";
import { useLike } from "@/hooks/use-like";
import { useMutatePost } from "@/hooks/use-mutate-post";

export function PostCard({ post, isMine, onChanged }: { post: Post; isMine: boolean; onChanged?: () => void; }) {
  const [local, setLocal] = React.useState<Post>(post);
  const { toggle } = useLike();
  const { edit, remove } = useMutatePost();
  const [isEditing, setIsEditing] = React.useState(false);
  const [value, setValue] = React.useState(post.content);
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => setLocal(post), [post]);

  async function onToggleLike() {
    try { await toggle(local, setLocal); } catch {}
  }

  async function onSave() {
    if (!value.trim()) return;
    setPending(true);
    try {
      await edit(local.id, value.trim());
      setIsEditing(false);
      onChanged?.();
    } finally { setPending(false); }
  }

  async function onDelete() {
    if (!confirm("Delete this post?")) return;
    setPending(true);
    try {
      await remove(local.id);
      onChanged?.();
    } finally { setPending(false); }
  }

  return (
    <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <strong>@{local.author?.username ?? "unknown"}</strong>
          <span style={{ color: "var(--muted)", marginLeft: 8 }}>{new Date(local.created_at).toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onToggleLike} aria-pressed={!!local.likedByMe} style={{ padding: "4px 8px", background: "var(--btn-bg)", color: "var(--btn-fg)", border: "1px solid var(--border)", borderRadius: 6 }}>
            {local.likedByMe ? "♥ Liked" : "♡ Like"}
          </button>
          {isMine && !isEditing && (
            <>
              <button onClick={() => setIsEditing(true)} style={{ padding: "4px 8px" }}>Edit</button>
              <button onClick={onDelete} disabled={pending} style={{ padding: "4px 8px" }}>Delete</button>
            </>
          )}
        </div>
      </div>
      <div style={{ marginTop: 8 }}>
        {isEditing ? (
          <div style={{ display: "grid", gap: 8 }}>
            <textarea value={value} onChange={(e) => setValue(e.target.value)} rows={3} maxLength={280} style={{ background: "transparent", color: "var(--fg)", border: "1px solid var(--border)", borderRadius: 6 }} />
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setIsEditing(false)} disabled={pending} style={{ padding: "4px 8px" }}>Cancel</button>
              <button onClick={onSave} disabled={pending || value.trim().length === 0} style={{ padding: "4px 8px" }}>Save</button>
            </div>
          </div>
        ) : (
          <>
            <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{local.content}</p>
          </>
        )}
      </div>
    </div>
  );
}