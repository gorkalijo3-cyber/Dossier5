// Corrige los errores habituales al copiar la URL de Supabase.
export function cleanUrl(raw=''){
  let u=raw.trim().replace(/^["']|["']$/g,'');
  const panel=u.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/);
  if(panel)return`https://${panel[1]}.supabase.co`;
  u=u.replace(/\/(rest|auth)\/v1.*$/,'').replace(/\/+$/,'');
  return u&&!/^https?:\/\//.test(u)?'https://'+u:u;
}
