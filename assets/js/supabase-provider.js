// Supabase Provider
// Initializes the Supabase client if credentials are present

let supabaseClient = null;

function initSupabase() {
    if (typeof SUPABASE_CONFIG !== 'undefined' && SUPABASE_CONFIG.URL && !SUPABASE_CONFIG.URL.includes('your-project-id')) {
        if (typeof supabase !== 'undefined') {
            try {
                // Using the global 'supabase' object from the CDN script
                supabaseClient = supabase.createClient(SUPABASE_CONFIG.URL, SUPABASE_CONFIG.ANON_KEY);
                console.log('✅ Supabase client initialized');
            } catch (e) {
                console.error('Failed to initialize Supabase:', e);
            }
        } else {
            console.warn('⚠️ Supabase JS library not loaded. Check index.html script tags.');
        }
    } else {
        console.log('ℹ️ Supabase credentials missing/default. Using LocalStorage mode.');
    }
    window.supabaseClient = supabaseClient;
}

// Auto-initialize when script loads
initSupabase();
