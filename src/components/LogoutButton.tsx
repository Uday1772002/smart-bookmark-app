// Logout button — signs the user out and sends them back to the login page.
// It's a separate component because it needs to be a client component (uses onClick),
// but the parent bookmarks page is a server component.

"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <button
      onClick={handleLogout}
      className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 transition-colors hover:bg-gray-100"
    >
      Sign out
    </button>
  );
}
