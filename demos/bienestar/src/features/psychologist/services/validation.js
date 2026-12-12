export function validateTemporaryPassword(value) {
  if (typeof value !== 'string' || value.length < 12 || new TextEncoder().encode(value).length > 72) throw new Error('Usá una contraseña ficticia de entre 12 y 72 caracteres.');
  return value;
}
export function needsRepresentative(birth, program) {
  if (program === 'bienestar_kids') return true;
  const date = new Date(`${birth}T12:00:00`); const today = new Date();
  let age = today.getFullYear()-date.getFullYear();
  if (today.getMonth()<date.getMonth() || (today.getMonth()===date.getMonth() && today.getDate()<date.getDate())) age--;
  return age<18;
}
export function validateInvitation(input) {
  const full_name=String(input.full_name || '').trim(); const email=String(input.email || '').trim().toLowerCase();
  if(full_name.length<2) throw new Error('Escribí un nombre ficticio de al menos dos caracteres.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Revisá el formato del correo de ejemplo.');
  const birth=new Date(`${input.date_of_birth}T12:00:00`);
  if(!Number.isFinite(birth.getTime()) || birth>new Date()) throw new Error('Revisá la fecha de nacimiento ficticia.');
  const service_line=input.service_line==='bienestar_kids' ? 'bienestar_kids':'bienestar';
  if(needsRepresentative(input.date_of_birth,service_line) && (!input.guardian_name || !input.guardian_email)) throw new Error('Completá los datos ficticios del representante.');
  return { full_name,email,date_of_birth:input.date_of_birth,service_line,guardian_name:input.guardian_name || '',guardian_email:input.guardian_email || '',guardian_relationship:input.guardian_relationship || '' };
}
