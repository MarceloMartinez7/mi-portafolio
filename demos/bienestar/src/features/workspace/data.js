import { recordPayload } from './recordModel';
import { diaryPayload } from './diaryModel';
import { calendarAppointments, demoCalendar } from '../psychologist/services/agendaCalendar';
export { emotions, emotionFor, localDay, localDateTime, dateLabel } from './recordModel';
const daysAgo = (days, hour = 9) => { const date = new Date(); date.setDate(date.getDate() - days); date.setHours(hour, 15, 0, 0); return date.toISOString(); };
const patients = [
  { id: 'demo-adulto-1', display_name: 'Persona de ejemplo 01', role: 'patient', initials: 'PM', color: 'rose' },
  { id: 'demo-infantil-1', display_name: 'Explorador de ejemplo 01', role: 'child_patient', initials: 'MG', color: 'blue' },
  { id: 'demo-adulto-2', display_name: 'Persona de ejemplo 02', role: 'patient', initials: 'VL', color: 'green' },
  { id: 'demo-infantil-2', display_name: 'Explorador de ejemplo 02', role: 'child_patient', initials: 'SM', color: 'yellow' },
  { id: 'demo-adulto-3', display_name: 'Persona de ejemplo 03', role: 'patient', initials: 'AR', color: 'purple' },
  { id: 'demo-adulto-4', display_name: 'Persona de ejemplo 04', role: 'patient', initials: 'LT', color: 'rose' },
];
function seed() {
  const entries = patients.flatMap((patient, p) => Array.from({ length: 7 }, (_, i) => ({
    id: `sample-${p}-${i}`, patient_id: patient.id,
    emotions: [['calma'], ['alegría', 'esperanza'], ['ansiedad', 'miedo'], ['calma'], ['tristeza'], ['alegría'], ['frustración']][(i + p) % 7],
    intensity: [6, 8, 0, 6, 7, 5, 4][i],
    context: patient.role === 'child_patient' ? 'Estaba en casa con mi familia después de la escuela.' : 'Estaba en el trabajo y tenía varias tareas pendientes.',
    associated_thought: patient.role === 'child_patient' ? 'Pensé que quería contar lo que me pasó.' : 'Pensé que necesitaba hacer una cosa a la vez.',
    behavior: 'Me tomé un momento y hablé con alguien de confianza.',
    coping_strategy: 'Escribir lo que siento y pedir compañía.',
    current_feeling: 'Ahora me siento más acompañado y puedo seguir con mi día.',
    recorded_at: daysAgo(i, 9 + p), created_at: daysAgo(i, 9 + p),
  })));
  return { patients, entries, diaries: [{ id: 'diary-sample-1', patient_id: 'demo-adulto-1', title: 'Un pequeño avance', content: 'Hoy organicé mis tareas y reservé un momento para descansar. Este texto es un ejemplo ficticio para explorar el diario.', created_at: daysAgo(1), written_at: daysAgo(1) }, { id: 'diary-sample-2', patient_id: 'demo-infantil-1', title: 'Un día de colores', content: 'En esta historia de ejemplo jugué, aprendí algo nuevo y conté cómo me sentía.', created_at: daysAgo(2), written_at: daysAgo(2) }], notes: [], appointments: [
    { id: 'appointment-1', patient_id: patients[0].id, starts_at: daysAgo(0, 10), duration: 50, mode: 'Presencial' },
    { id: 'appointment-2', patient_id: patients[1].id, starts_at: daysAgo(0, 14), duration: 45, mode: 'Videollamada' },
    { id: 'appointment-3', patient_id: patients[2].id, starts_at: daysAgo(-1, 9), duration: 50, mode: 'Presencial' },
  ] };
}

export const DEMO_KEY = 'bienestar:demo:v2';
export function demoData() {
  let stored;
  try { stored = JSON.parse(localStorage.getItem(DEMO_KEY)); } catch { /* Seed is also available without a stored dataset. */ }
  const data = stored && ['patients','entries','appointments','notes','diaries'].every(key => Array.isArray(stored[key])) ? stored : seed();
  return { ...data, patients: data.patients.map(row => ({ status: 'active', ...row, therapist_id: row.therapist_id || 'demo-psychologist' })),
    notes: data.notes.map(row => ({ ...row, psychologist_id: row.psychologist_id || 'demo-psychologist' })),
    appointments: data.appointments.map(row => ({ ...row, psychologist_id: row.psychologist_id || 'demo-psychologist' })) };
}
export function writeDemo(data) {
  try { localStorage.setItem(DEMO_KEY, JSON.stringify(data)); }
  catch { throw new Error('El navegador no pudo guardar el ejemplo. Revisá el espacio disponible o habilitá el almacenamiento local.'); }
}
function demoWrite(collection, item) {
  const data = demoData();
  const row = { ...item, id: crypto.randomUUID(), created_at: new Date().toISOString() };
  data[collection].unshift(row); writeDemo(data); return row;
}
export async function loadWorkspace({ professional = false, userId }) {
  const data = demoData();
  const assigned = data.patients.filter(patient => patient.therapist_id === userId);
  const canRead = row => professional ? assigned.some(patient => patient.id === row.patient_id) : row.patient_id === userId;
  const owner = professional ? userId : data.patients.find(patient => patient.id === userId)?.therapist_id;
  const imported = calendarAppointments((demoCalendar(owner).events || []).filter(row => professional || row.patient_id === userId), professional);
  return { ...data, features: { appointments: true, notes: true, diary: true }, diaryError: '', consentActive: true,
    followupActive: professional || data.patients.find(patient => patient.id === userId)?.status !== 'paused',
    workspaceRole: professional ? 'psychologist' : 'patient', patients: professional ? assigned : [],
    entries: data.entries.filter(canRead).sort((a,b) => b.recorded_at.localeCompare(a.recorded_at)),
    diaries: data.diaries.filter(canRead).sort((a,b) => b.created_at.localeCompare(a.created_at)),
    notes: professional ? data.notes.filter(row => canRead(row) && row.psychologist_id === userId) : [],
    appointments: [...data.appointments.filter(row => canRead(row) && (!professional || row.psychologist_id === userId)), ...imported] };
}
export async function saveDiaryEntry(_demo, entry) {
  const payload = diaryPayload(entry);
  const patient = demoData().patients.find(row => row.id === payload.patient_id);
  if (!patient || patient.status === 'paused') throw new Error('El seguimiento de esta persona de ejemplo está pausado. Podés reactivarlo desde la vista profesional.');
  return demoWrite('diaries', payload);
}
export async function saveEntry(_demo, entry) {
  const payload = recordPayload(entry);
  if (demoData().patients.find(row => row.id === payload.patient_id)?.status === 'paused') throw new Error('El seguimiento de esta persona de ejemplo está pausado.');
  return demoWrite('entries', payload);
}
export async function saveNote(_demo, note) { return demoWrite('notes', note); }
export async function saveAppointment(_demo, appointment) { return demoWrite('appointments', appointment); }
