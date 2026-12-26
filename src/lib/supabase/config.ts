export function getSupabaseUrl(): string | undefined {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  return url && url.length > 0 && !url.includes('your-project-ref') ? url : undefined;
}

export function getSupabaseAnonKey(): string | undefined {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return key && key.length > 0 && !key.includes('your-supabase-anon-key') ? key : undefined;
}

export const isSupabaseConfigured: boolean = Boolean(
  getSupabaseUrl() && getSupabaseAnonKey()
);
