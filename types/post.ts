export type Profile = {
  id: string;
  username: string;
};

export type Post = {
  id: string;
  author_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  author?: Profile | null;
  likedByMe?: boolean;
};

export type PostsPage = {
  items: Post[];
  nextCursor: string | null;
};