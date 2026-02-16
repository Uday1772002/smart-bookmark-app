// Types for our bookmark data.
// Keeping it simple — a bookmark is just a URL, a title, and some metadata.

export interface Bookmark {
  id: string;
  user_id: string;
  url: string;
  title: string;
  created_at: string;
}

// What we need from the user when creating a new bookmark
// (we don't ask for id, user_id, or created_at — those are handled automatically)
export interface BookmarkInsert {
  url: string;
  title: string;
}
