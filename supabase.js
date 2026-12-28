
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   SUPABASE CONNECTION
========================================== */

const SUPABASE_URL =
    "https://cuhcyvlyhpmmspcxsliu.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "YOUR_EXISTING_PUBLISHABLE_KEY";

if (!window.supabase) {
    console.error("Supabase library failed to load.");
} else {
    window.supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY,
        {
            auth: {
                autoRefreshToken: true,
                persistSession: true,
                detectSessionInUrl: true
            }
        }
    );

    console.log("Zenvora Supabase connection initialized.");
}
