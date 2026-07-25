const chf = new Intl.NumberFormat('de-CH',{style:'currency',currency:'CHF',minimumFractionDigits:2});
export const formatCHF=value=>chf.format(Number(value)).replace('CHF ','CHF ');
export const formatDate=value=>new Intl.DateTimeFormat('de-CH',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Europe/Zurich'}).format(new Date(`${value}T12:00:00Z`));
export const formatTime=value=>String(value).slice(0,5);
export const escapeHtml=value=>String(value??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
