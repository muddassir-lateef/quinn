import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const origin = requestUrl.origin;

  if (code) {
    const supabase = await createClient();
    
    // Exchange code for session
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error("Auth callback error:", error);
      return NextResponse.redirect(`${origin}/sign-in?error=auth_callback_failed`);
    }

    if (data.user) {
      // Check if user has a profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_completed")
        .eq("id", data.user.id)
        .single();

      // Create profile if it doesn't exist
      if (!profile) {
        const { error: insertError } = await supabase.from("profiles").insert({
          id: data.user.id,
          email: data.user.email!,
          full_name: data.user.user_metadata["full_name"] || data.user.user_metadata["name"] || null,
          avatar_url: data.user.user_metadata["avatar_url"] || data.user.user_metadata["picture"] || null,
          onboarding_completed: false,
        });

        if (insertError) {
          console.error("Error creating profile:", insertError);
        }

        // New user - redirect to onboarding
        return NextResponse.redirect(`${origin}/onboarding`);
      }

      // Existing user - check onboarding status
      if (!profile.onboarding_completed) {
        return NextResponse.redirect(`${origin}/onboarding`);
      }

      // Completed onboarding - go to dashboard
      return NextResponse.redirect(`${origin}/dashboard`);
    }
  }

  // No code or error - redirect to sign in
  return NextResponse.redirect(`${origin}/sign-in`);
}
