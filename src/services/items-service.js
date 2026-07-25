import { supabase } from '../lib/supabase-client.js';
const run=async p=>{const {data,error}=await p;if(error)throw new Error(error.message);return data;};
export const addItem=(room_id,title,note)=>run(supabase().from('bring_items').insert({room_id,title,note}));
export const editItem=(id,values)=>run(supabase().from('bring_items').update(values).eq('id',id));
export const deleteItem=id=>run(supabase().from('bring_items').delete().eq('id',id));
export const claimItem=id=>run(supabase().rpc('claim_bring_item',{p_item_id:id}));
export const unclaimItem=id=>run(supabase().rpc('unclaim_bring_item',{p_item_id:id}));
