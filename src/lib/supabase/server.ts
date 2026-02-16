// Supabase server client — used in Server Components, Route Handlers, and Server Actions.
// We need to handle cookies carefully here so Supabase can manage sessions server-side.

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // This can happen when called from a Server Component.
            // It's fine — the middleware will handle refreshing the session.
          }
        },
      },
    },
  );
}
