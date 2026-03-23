// ============================================
// SUPABASE CONFIGURATION
// Replace with your actual Supabase project credentials
// ============================================

const SUPABASE_URL = 'https://hqwoxmrkgbrbdgbnicon.supabase.co';       // e.g. https://xyzcompany.supabase.co
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhxd294bXJrZ2JyYmRnYm5pY29uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNjQzNjksImV4cCI6MjA4OTg0MDM2OX0.PsgvKvyH95iz8R7qHiPXLo3HxRV4zsqRWR-JUAUbSSs'; // e.g. eyJhbGciOiJIUzI1NiIs...

// Initialize Supabase client (use var so it's globally accessible across script tags)
var supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
