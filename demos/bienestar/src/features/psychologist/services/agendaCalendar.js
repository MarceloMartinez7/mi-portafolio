const demoKey = actor => `bienestar:agenda-calendar:demo:${actor}`;
export function demoCalendar(actor) {
  try { return JSON.parse(localStorage.getItem(demoKey(actor))) || { connected: false, events: [] }; }
  catch { return { connected: false, events: [] }; }
}
export function calendarAppointments(events, professional = true) {
  return events.filter(row => !row.cancelled).map(row => ({
    id: row.id, psychologist_id: row.psychologist_id, patient_id: row.patient_id, starts_at: row.starts_at,
    duration: Math.max(1, Math.round((new Date(row.ends_at) - new Date(row.starts_at)) / 60000)), mode: row.mode || 'Presencial', source: 'agenda',
    ...(professional ? { title: row.title, all_day: row.all_day, start_date: row.start_date, end_date: row.end_date } : {}),
  }));
}
export async function calendarAction(demo, actor, action, body = {}) {
  if (true) {
    let state = demoCalendar(actor);
    if (action === 'authorize') state = { connected: true, events: [] };
    if (action === 'disconnect') state = { connected: false, events: [] };
    if (action === 'select') {
      const day = new Date(); day.setHours(10, 0, 0, 0);
      const later = new Date(day); later.setDate(later.getDate() + 1);
      state = { ...state, calendar_id: 'demo-consultas', calendar_name: 'Consultas presenciales · Demo', last_synced_at: new Date().toISOString(), events: [day, later].map((start, i) => ({
        id: `demo-agenda-${actor}-${i}`, psychologist_id: actor, title: i ? 'Consulta de seguimiento · Demo' : 'Consulta presencial · Demo',
        starts_at: start.toISOString(), ends_at: new Date(start.getTime() + 50 * 60000).toISOString(), patient_id: null, mode: 'Presencial', all_day: false,
      })) };
    }
    if (action === 'sync') state = { ...state, last_synced_at: new Date().toISOString() };
    if (action === 'link') state = { ...state, events: state.events.map(row => row.id === body.id ? { ...row, patient_id: body.patient_id, mode: body.mode } : row) };
    localStorage.setItem(demoKey(actor), JSON.stringify(state));
    if (action === 'calendars') return { calendars: [{ id: 'demo-consultas', name: 'Consultas presenciales · Demo', primary: true }] };
    return { ...state, configured: true };
  }
  throw new Error('Acción no disponible en esta demostración.');
}

export const takeCalendarCallback = () => null;
