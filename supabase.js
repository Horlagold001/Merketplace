
"use strict";

/* ==========================================
   ZENVORA MARKETPLACE
   SUPABASE CONNECTION
========================================== */

const SUPABASE_URL =
    "https://cuhcyvlyhpmmspcxsliu.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_mKLdBBfyILOv61xsrdzg_g_omIhdDva";

const supabaseClient = window.supabase.createClient(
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
