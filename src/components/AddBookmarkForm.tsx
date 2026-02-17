// Add Bookmark Form — a clean little form for saving new bookmarks.
// After a successful save, it tells the parent so the list updates immediately.

"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Bookmark } from "@/lib/types";

interface AddBookmarkFormProps {
  userId: string;
  onBookmarkAdded: (bookmark: Bookmark) => void;
}

export default function AddBookmarkForm({
  userId,
  onBookmarkAdded,
}: AddBookmarkFormProps) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!url.trim() || !title.trim()) {
      setError("Please fill in both the URL and title.");
      return;
    }

    setSaving(true);

    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("bookmarks")
      .insert({
        url: url.trim(),
        title: title.trim(),
        user_id: userId,
      })
      .select()
      .single();

    if (insertError) {
      setError("Couldn't save that bookmark. Please try again.");
      console.error("Insert error:", insertError);
    } else if (data) {
      onBookmarkAdded(data as Bookmark);
      setUrl("");
      setTitle("");
    }

    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mb-8">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Add a new bookmark
        </h2>

        {error && (
          <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            disabled={saving}
          />
          <input
            type="url"
            placeholder="URL — e.g. https://react.dev"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            disabled={saving}
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Bookmark"}
          </button>
        </div>
      </div>
    </form>
  );
}
