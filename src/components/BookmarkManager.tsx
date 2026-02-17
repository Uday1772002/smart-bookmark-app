// BookmarkManager — the glue between the form and the list.
// It manages the shared bookmark state so when you add a bookmark,
// it shows up instantly without waiting for real-time or a page refresh.
// Real-time still works on top of this for cross-tab sync.

"use client";

import { useState, useCallback } from "react";
import AddBookmarkForm from "./AddBookmarkForm";
import BookmarkList from "./BookmarkList";
import type { Bookmark } from "@/lib/types";

interface BookmarkManagerProps {
  userId: string;
  initialBookmarks: Bookmark[];
}

export default function BookmarkManager({
  userId,
  initialBookmarks,
}: BookmarkManagerProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);

  // Called by the form after a successful insert — adds the bookmark to the list right away
  const handleBookmarkAdded = useCallback((newBookmark: Bookmark) => {
    setBookmarks((prev) => {
      if (prev.some((b) => b.id === newBookmark.id)) return prev;
      return [newBookmark, ...prev];
    });
  }, []);

  // Called by the list when a bookmark is deleted — removes it from state immediately
  const handleBookmarkDeleted = useCallback((deletedId: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== deletedId));
  }, []);

  // Called by real-time when a new bookmark arrives (e.g. from another tab)
  const handleRealtimeInsert = useCallback((newBookmark: Bookmark) => {
    setBookmarks((prev) => {
      if (prev.some((b) => b.id === newBookmark.id)) return prev;
      return [newBookmark, ...prev];
    });
  }, []);

  // Called by real-time when a bookmark is deleted (e.g. from another tab)
  const handleRealtimeDelete = useCallback((deletedId: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== deletedId));
  }, []);

  return (
    <>
      <AddBookmarkForm userId={userId} onBookmarkAdded={handleBookmarkAdded} />
      <BookmarkList
        userId={userId}
        bookmarks={bookmarks}
        onBookmarkDeleted={handleBookmarkDeleted}
        onRealtimeInsert={handleRealtimeInsert}
        onRealtimeDelete={handleRealtimeDelete}
      />
    </>
  );
}
