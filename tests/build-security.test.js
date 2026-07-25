import {it,expect} from 'vitest';import {readFile} from 'node:fs/promises';import {glob} from 'node:fs/promises';
it('Frontendquellen enthalten keine privaten Konfigurationswerte',async()=>{let joined='';for await(const file of glob(['src/**/*.{js,css}','public/**/*']))joined+=await readFile(file,'utf8');expect(joined).not.toMatch(/SUPABASE_SERVICE_ROLE_KEY|CRON_SECRET|WEBHOOK_KEY=/);});
