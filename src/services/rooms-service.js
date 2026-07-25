import { supabase } from '../lib/supabase-client.js';
const run=async promise=>{const {data,error}=await promise;if(error)throw new Error(error.message);return data;};
export const previewRoom=code=>run(supabase().rpc('get_room_preview',{p_share_code:code})).then(x=>x?.[0]||null);
export const createRoom=data=>run(supabase().rpc('create_room',data));
export const joinRoom=data=>run(supabase().rpc('join_room',data));
export async function loadRoom(code){const rooms=await run(supabase().from('rooms').select('*').eq('share_code',code).limit(1));if(!rooms[0])return null;const r=rooms[0];const [participants,items,expenses,contributions]=await Promise.all([run(supabase().from('room_participants').select('*').eq('room_id',r.id).order('joined_at')),run(supabase().from('bring_items').select('*').eq('room_id',r.id).order('created_at')),run(supabase().from('expenses').select('*').eq('room_id',r.id).order('created_at')),run(supabase().from('expense_contributions').select('*,room_participants(name)').in('expense_id',(await run(supabase().from('expenses').select('id').eq('room_id',r.id))).map(x=>x.id))) ]);return {...r,participants,items,expenses,contributions};}
export const updateRoom=(id,values)=>run(supabase().from('rooms').update(values).eq('id',id));
export const deleteRoom=id=>run(supabase().from('rooms').delete().eq('id',id));
