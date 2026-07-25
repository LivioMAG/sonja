import { formatCHF,formatDate,formatTime } from './formatters.js';
export function createReminderMessage({name,title,eventDate,eventTime,items=[],openAmount=0}){const parts=[`Hallo ${name}, Erinnerung an «${title}»: ${formatDate(eventDate)} um ${formatTime(eventTime)} Uhr.`];if(items.length)parts.push(`Bitte mitbringen: ${items.join(' und ')}.`);if(Number(openAmount)>0)parts.push(`Noch zu bezahlen: ${formatCHF(openAmount)}.`);return parts.join(' ');}
export const webhookPayload=(phone_number,message)=>({phone_number,message});
