import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

console.log("Supabase URL:", process.env.SUPABASE_URL);
console.log("Supabase Key (truncated):", process.env.SUPABASE_SERVICE_ROLE ? process.env.SUPABASE_SERVICE_ROLE.substring(0, 15) + "..." : "undefined");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE
);

async function test() {
  try {
    const { data, error } = await supabase.from('contacts').select('*').limit(1);
    if (error) {
      console.error("Supabase Error:", error);
    } else {
      console.log("Connection successful! Contacts:", data);
    }
  } catch (err) {
    console.error("Exception occurred:", err);
  }
}

test();
