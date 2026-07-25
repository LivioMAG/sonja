import { supabase } from '../lib/supabase-client.js';
export async function saveContact(participantId,countryCode,nationalNumber,phoneE164){const {error}=await supabase().from('participant_contacts').upsert({participant_id:participantId,country_code:countryCode,national_number:nationalNumber,phone_e164:phoneE164});if(error)throw new Error(error.message);}
