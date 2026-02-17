// Bookmarks page — the heart of the app.
// Server Component that checks auth, loads initial bookmarks,
// then hands off to BookmarkManager for all the interactive stuff.

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BookmarkManager from "@/components/BookmarkManager";
import LogoutButton from "@/components/LogoutButton";
import type { Bookmark } from "@/lib/types";

export default async function BookmarksPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: bookmarks } = await supabase
    .from("bookmarks")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔖</span>
            <h1 className="text-xl font-bold text-gray-900">Smart Bookmark</h1>
          </div>
          <div className="flex items-center gap-3">
            {user.user_metadata?.avatar_url && (
              <img
                src={user.user_metadata.avatar_url}
                alt="Profile"
                className="h-8 w-8 rounded-full"
                referrerPolicy="no-referrer"
              />
            )}
            <span className="hidden text-sm text-gray-600 sm:inline">
              {user.user_metadata?.full_name || user.email}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <BookmarkManager
          userId={user.id}
          initialBookmarks={(bookmarks as Bookmark[]) || []}
        />
      </main>
    </div>
  );
}
