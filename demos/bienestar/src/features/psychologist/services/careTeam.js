import { demoData,writeDemo } from '../../workspace/data';
export const demoTeam=[{id:'demo-psychologist',full_name:'Profesional de ejemplo 01'},{id:'demo-psychologist-2',full_name:'Profesional de ejemplo 02'}];
export async function loadCareTeam() {return demoTeam;}
export async function loadAssignments() {return demoData().patients.map(patient=>({patient_id:patient.id,full_name:patient.display_name,service_line:patient.role==='child_patient'?'bienestar_kids':'bienestar',status:patient.status||'active',therapist_id:patient.therapist_id,therapist_name:demoTeam.find(row=>row.id===patient.therapist_id)?.full_name}));}
export async function assignPsychologist(_demo,patientId,therapistId,previousId,actorId='demo-psychologist') {
  const data=demoData();const patient=data.patients.find(row=>row.id===patientId);
  if(!patient||!demoTeam.some(row=>row.id===therapistId))throw new Error('Persona o profesional de ejemplo no disponible.');
  if(patient.therapist_id!==previousId)throw new Error('La asignación cambió. Actualizá la lista.');
  if(actorId!=='demo-admin'&&patient.therapist_id!==actorId)throw new Error('La asignación cambió. Actualizá la lista.');
  patient.therapist_id=therapistId;writeDemo(data);
}
