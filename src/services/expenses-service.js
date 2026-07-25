import { supabase } from '../lib/supabase-client.js';
const run=async p=>{const {data,error}=await p;if(error)throw new Error(error.message);return data;};
export const addExpense=(room_id,title,total_amount)=>run(supabase().from('expenses').insert({room_id,title,total_amount}));
export const editExpense=(id,values)=>run(supabase().from('expenses').update(values).eq('id',id));
export const deleteExpense=id=>run(supabase().from('expenses').delete().eq('id',id));
export const contribute=(id,amount)=>run(supabase().rpc('upsert_expense_contribution',{p_expense_id:id,p_amount:amount}));
export const removeContribution=id=>run(supabase().rpc('delete_own_expense_contribution',{p_expense_id:id}));
export const setPaid=(id,paid)=>run(supabase().rpc('set_contribution_paid',{p_contribution_id:id,p_paid:paid}));
