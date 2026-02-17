// Bookmark List — shows all of the user's bookmarks with real-time updates.
// Real-time handles cross-tab sync. The parent manages the state directly
// for instant feedback when you add or delete from the same tab.

"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Bookmark } from "@/lib/types";

interface BookmarkListProps {
  userId: string;
  bookmarks: Bookmark[];
  onBookmarkDeleted: (id: string) => void;
  onRealtimeInsert: (bookmark: Bookmark) => void;
  onRealtimeDelete: (id: string) => void;
}

export default function BookmarkList({
  userId,
  bookmarks,
  onBookmarkDeleted,
  onRealtimeInsert,
  onRealtimeDelete,
}: BookmarkListProps) {
  useEffect(() => {
    const supabase = createClient();

    // Subscribe to real-time changes for cross-tab sync
    const channel = supabase
      .channel("bookmarks-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          onRealtimeInsert(payload.new as Bookmark);
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          onRealtimeDelete(payload.old.id);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, onRealtimeInsert, onRealtimeDelete]);

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from("bookmarks").delete().eq("id", id);

    if (error) {
      console.error("Delete failed:", error);
      alert("Could not delete that bookmark. Please try again.");
    } else {
      onBookmarkDeleted(id);
    }
  };

  if (bookmarks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-12 text-center">
        <div className="text-4xl">📭</div>
        <p className="mt-3 text-sm text-gray-500">
          No bookmarks yet. Add your first one above!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {bookmarks.map((bookmark) => (
        <div
          key={bookmark.id}
          className="group flex items-start justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md"
        >
          <div className="min-w-0 flex-1">
            <h3 className="font-medium text-gray-900 truncate">
              {bookmark.title}
            </h3>
            <a
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block truncate text-sm text-indigo-600 hover:text-indigo-800 hover:underline"
            >
              {bookmark.url}
            </a>
            <p className="mt-1.5 text-xs text-gray-400">
              Added{" "}
              {new Date(bookmark.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          </div>

          <button
            onClick={() => handleDelete(bookmark.id)}
            className="ml-3 flex-shrink-0 rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
            title="Delete this bookmark"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
