import { supabase } from '../../lib/supabase';

export async function clearTestDb() {
  // Clear all test data
  await Promise.all([
    supabase.from('songs').delete().match({ id: 'test-song-1' }),
    supabase.from('playlists').delete().match({ id: 'test-playlist-1' })
  ]);
}
