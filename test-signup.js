import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing env vars");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkEmailConfirm() {
  const randomEmail = `test_${Date.now()}@example.com`;
  const { data, error } = await supabase.auth.signUp({
    email: randomEmail,
    password: 'Password123!',
    options: { data: { full_name: 'Test User' } }
  });

  if (error) {
    console.error("Error signing up:", error.message);
    process.exit(1);
  }

  // If session is null but user exists, email confirmation is REQUIRED.
  // If session is present, email confirmation is OFF.
  if (data.session === null && data.user) {
    console.log("CONFIRMATION_REQUIRED_ON");
  } else if (data.session) {
    console.log("CONFIRMATION_REQUIRED_OFF");
  } else {
    console.log("UNKNOWN", JSON.stringify(data));
  }
}

checkEmailConfirm();
