import { supabase } from './supabase-client.js';
export async function ensureAnonymousSession(){const {data}=await supabase().auth.getSession();if(data.session)return data.session;const {data:signed,error}=await supabase().auth.signInAnonymously();if(error)throw new Error('Die anonyme Anmeldung ist fehlgeschlagen. Bitte Anonymous Sign-In in Supabase aktivieren.');return signed.session;}
