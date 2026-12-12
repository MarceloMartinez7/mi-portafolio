import { demoData, writeDemo } from '../../workspace/data';
import { validateInvitation, validateTemporaryPassword } from './validation';
export { needsRepresentative } from './validation';
export async function loadPatientAccounts(_demo,therapistId='demo-psychologist') {
  const data=demoData();
  return data.patients.filter(patient=>patient.therapist_id===therapistId).map(patient=>({ id:null,patient_id:patient.id,full_name:patient.display_name,email:`${patient.id}@example.invalid`,credentials_ready_at:'2026-01-01T00:00:00Z',password_change_required:false,...data.invitations?.find(row=>row.patient_id===patient.id),simulated:true }));
}
export async function createPatientAccount(_demo,input,password,actorId='demo-psychologist') {
  const patient=validateInvitation(input); validateTemporaryPassword(password);
  const data=demoData(); if((data.invitations||[]).some(row=>row.email===patient.email)) throw new Error('Ese correo ya aparece en esta demo.');
  const id=crypto.randomUUID(); data.invitations||=[];
  data.patients.unshift({ id,display_name:patient.full_name,role:patient.service_line==='bienestar_kids' ? 'child_patient':'patient',status:'active',therapist_id:input.assigned_psychologist_id||actorId });
  data.invitations.unshift({ ...patient,id:crypto.randomUUID(),patient_id:id,created_at:new Date().toISOString(),credentials_ready_at:new Date().toISOString(),password_change_required:true,simulated:true });
  writeDemo(data); return {ok:true,patient_id:id};
}
export async function resetPatientPassword(_demo,patientId,password) {
  validateTemporaryPassword(password); const data=demoData(); const patient=data.patients.find(row=>row.id===patientId);
  if(!patient) throw new Error('Persona de ejemplo no encontrada.');
  data.invitations||=[]; let account=data.invitations.find(row=>row.patient_id===patientId);
  if(!account) {account={id:crypto.randomUUID(),patient_id:patientId,full_name:patient.display_name,email:`${patient.id}@example.invalid`};data.invitations.push(account);}
  account.password_change_required=true;account.credentials_ready_at=new Date().toISOString();writeDemo(data);return {ok:true};
}
export async function setFollowupStatus(_demo,patientId,status) {
  if(!['active','paused'].includes(status)) throw new Error('Estado inválido.');
  const data=demoData();const patient=data.patients.find(row=>row.id===patientId);if(!patient)throw new Error('Persona de ejemplo no encontrada.');
  patient.status=status;writeDemo(data);return {ok:true};
}
