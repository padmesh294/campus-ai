
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase URL or publishable key is missing. Check your .env file.');
}

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
export async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from('task')
    .select('id')
    .limit(1);

  if (error) {
    console.error('Supabase connection error:', error.message);
    return false;
  }

  console.log('CAMPUS AI connected to Supabase!', data);
  return true;
}