import { parsePhoneNumberFromString } from 'libphonenumber-js';
export const isE164=value=>/^\+[1-9]\d{7,14}$/.test(value);
export function normalizePhone(countryCode,nationalNumber){
 const cc=String(countryCode).trim(); if(!/^\+[1-9]\d{0,3}$/.test(cc)) throw new Error('Die Ländervorwahl ist ungültig.');
 const raw=String(nationalNumber).replace(/[^\d]/g,'').replace(/^0+/,'');
 const phone=parsePhoneNumberFromString(`${cc}${raw}`); if(!phone?.isValid()||!isE164(phone.number)) throw new Error('Bitte eine gültige Telefonnummer eingeben.'); return phone.number;
}
