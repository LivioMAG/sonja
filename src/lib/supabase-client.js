import { createClient } from '@supabase/supabase-js';
let client;export const initialiseSupabase=config=>(client=createClient(config.url,config.key,{auth:{persistSession:true,autoRefreshToken:true}}));export const supabase=()=>{if(!client)throw new Error('Supabase ist nicht initialisiert.');return client;};
