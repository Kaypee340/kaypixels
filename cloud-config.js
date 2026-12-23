// Paste from Supabase: Project Settings > API. Use the public "anon" key, NEVER the service_role key.
const CLOUD = { url: '', key: '' };
const db = CLOUD.url && window.supabase ? window.supabase.createClient(CLOUD.url, CLOUD.key) : null;
const FOLDERS = { portraits: 'Portrait', events: 'Event', lifestyle: 'Brand and lifestyle' };
const listPhotos = async folder => {
  const { data, error } = await db.storage.from('photos').list(folder, { limit: 200, sortBy: { column: 'created_at', order: 'desc' } });
  if (error) throw error;
  return data.filter(f => !f.name.startsWith('.')).map(f => ({ path: `${folder}/${f.name}`, url: db.storage.from('photos').getPublicUrl(`${folder}/${f.name}`).data.publicUrl }));
};
