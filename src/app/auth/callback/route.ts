// This route handles the OAuth redirect from Google/Supabase.
// After the user signs in with Google, Supabase redirects here with a code.
// We exchange that code for a session, then send the user to the main app.

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Success! Send them to the bookmarks page
      return NextResponse.redirect(`${origin}/bookmarks`);
    }
  }

  // Something went wrong — send them back to the login page
  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
