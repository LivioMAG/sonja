import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json'}});
Deno.serve(async request=>{
 const cronSecret=Deno.env.get('CRON_SECRET');if(!cronSecret||request.headers.get('x-cron-secret')!==cronSecret)return json({error:'Nicht autorisiert.'},401);
 const webhookUrl=Deno.env.get('WEBHOOK_URL'),key=Deno.env.get('WEBHOOK_KEY')||'',keyHeader=Deno.env.get('WEBHOOK_KEY_HEADER')||'x-api-key';
 if(!webhookUrl||!/^https:\/\//.test(webhookUrl)||!/^[A-Za-z0-9-]+$/.test(keyHeader))return json({error:'Webhook ist nicht gültig konfiguriert.'},500);
 const db=createClient(Deno.env.get('SUPABASE_URL'),Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),{auth:{persistSession:false}});
 const {data:deliveries,error}=await db.rpc('reserve_due_reminder_deliveries',{p_limit:100});if(error){console.error('Reservierung fehlgeschlagen',error.message);return json({error:'Erinnerungen konnten nicht reserviert werden.'},500);}
 const results=await Promise.allSettled((deliveries||[]).map(async delivery=>{let success=false,status=null,responseText=null,errorMessage=null;try{const headers={'Content-Type':'application/json','X-Idempotency-Key':delivery.idempotency_key};if(key)headers[keyHeader]=key;const response=await fetch(webhookUrl,{method:'POST',headers,body:JSON.stringify({phone_number:delivery.phone_e164,message:delivery.message}),signal:AbortSignal.timeout(7000)});status=response.status;responseText=(await response.text()).slice(0,1000);success=response.ok;if(!success)errorMessage=`Webhook antwortete mit HTTP ${status}.`;}catch(error){errorMessage=error?.name==='TimeoutError'?'Webhook-Zeitüberschreitung.':'Webhook-Aufruf fehlgeschlagen.';}const {error:saveError}=await db.rpc('complete_reminder_delivery',{p_delivery_id:delivery.id,p_success:success,p_webhook_status:status,p_webhook_response:responseText,p_error_message:errorMessage});if(saveError)throw saveError;return success;}));
 const sent=results.filter(x=>x.status==='fulfilled'&&x.value).length;return json({processed:results.length,sent,failed:results.length-sent});
});
