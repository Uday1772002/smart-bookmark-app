// Root page — just redirects users where they need to go.
// Logged in? Go to bookmarks. Not logged in? Go to login.

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/bookmarks");
  } else {
    redirect("/login");
  }
}
