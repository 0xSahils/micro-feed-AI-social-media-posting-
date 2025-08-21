export type Cursor = string | null;

// We use ISO timestamp string as cursor based on created_at.
export function encodeCursor(createdAt: string): string {
  return createdAt; // already ISO string
}

export function decodeCursor(cursor: string): string {
  return cursor;
}