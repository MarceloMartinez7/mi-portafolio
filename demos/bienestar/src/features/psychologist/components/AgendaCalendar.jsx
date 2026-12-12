import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Check, Link2, RefreshCw, Unplug } from 'lucide-react';
import { calendarAction } from '../services/agendaCalendar';

export default function AgendaCalendar({ demo, userId, visible, onChanged }) {
  const [status,setStatus]=useState(null);const [calendars,setCalendars]=useState([]);const [selected,setSelected]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [message,setMessage]=useState('');
  const load=useCallback(async()=>{const next=await calendarAction(true,userId,'status');setStatus(next);setSelected(next.calendar_id||'');setCalendars(next.connected?(await calendarAction(true,userId,'calendars')).calendars:[]);},[userId]);
  useEffect(()=>{void load().catch(error=>setError(error.message));},[load]);
  async function run(action){setBusy(true);setError('');setMessage('');try{await calendarAction(true,userId,action,action==='select'?{calendar_id:selected}:{});await load();await onChanged();setMessage(action==='disconnect'?'La agenda de ejemplo se quitó de esta vista.':action==='authorize'?'Agenda de muestra preparada. Elegí el calendario para importar sus citas.':'Agenda de ejemplo actualizada.');}catch(error){setError(error.message);}finally{setBusy(false);}}
  return <section className="panel agenda-calendar-panel" hidden={!visible} aria-label="Agenda adicional de ejemplo"><div className="panel-heading"><div><h2><CalendarDays size={18}/> Agenda adicional <span className="program-badge">Simulación local</span></h2><p>Probá importar y vincular citas ficticias sin conectar ninguna cuenta.</p></div>{status?.connected&&<span className="calendar-connected">Muestra preparada</span>}</div><div className="calendar-content">
    {error&&<p className="error-notice" role="alert">{error}</p>}{message&&<p className="calendar-message" role="status"><Check size={16}/>{message}</p>}
    {!status?<p className="muted">Preparando la agenda…</p>:<>
      {!status.connected?<><p>Prepará un calendario con citas ficticias para explorar la importación y la asignación de pacientes.</p><button className="cm-button primary" disabled={busy} onClick={()=>run('authorize')}><Link2 size={17}/>{busy?'Preparando…':'Preparar agenda de ejemplo'}</button></>:<>
        <div className="calendar-selection"><label htmlFor="agenda-calendar-choice">Calendario de consultas</label><div><select id="agenda-calendar-choice" value={selected} disabled={busy} onChange={event=>setSelected(event.target.value)}><option value="">Elegí un calendario</option>{calendars.map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</select><button className="cm-button primary" disabled={busy||!selected||selected===status.calendar_id} onClick={()=>run('select')}>Importar citas de ejemplo</button></div></div>
        {status.calendar_id&&<><p className="muted">{status.last_synced_at?`Última actualización local: ${new Date(status.last_synced_at).toLocaleString('es-NI')}`:''}</p><p className="notice">Las citas importadas aparecen en tu agenda. Vinculalas con una persona de ejemplo para mostrarlas también en su espacio personal.</p></>}
        <div className="calendar-actions">{status.calendar_id&&<button className="cm-button subtle" disabled={busy} onClick={()=>run('sync')}><RefreshCw size={16}/>Actualizar muestra</button>}<button className="cm-button subtle" disabled={busy} onClick={()=>run('disconnect')}><Unplug size={16}/>Quitar agenda de ejemplo</button></div>
      </>}
    </>}
  </div></section>;
}

export function AgendaEventLink({ demo, userId, appointment, patients, onChanged }) {
  const [patient, setPatient] = useState(appointment.patient_id || '');
  const [mode, setMode] = useState(appointment.mode || 'Presencial');
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { await calendarAction(demo, userId, 'link', { id: appointment.id, patient_id: patient || null, mode }); await onChanged(); setEditing(false); }
    catch (error) { setError(error.message); } finally { setBusy(false); }
  }
  if (appointment.all_day) return <span className="muted">Evento de día completo. Agregá una hora en Agenda para vincularlo con un paciente.</span>;
  return <div className="agenda-event-link">{!editing ? <button className="text-button" onClick={() => { setPatient(appointment.patient_id || ''); setMode(appointment.mode || 'Presencial'); setEditing(true); }}>{appointment.patient_id ? 'Cambiar vínculo' : 'Vincular paciente'}</button>
    : <form className="calendar-link-form" onSubmit={save}><label>Paciente<select value={patient} disabled={busy} onChange={event => setPatient(event.target.value)}><option value="">Sin vincular · solo en mi agenda</option>{patients.map(row => <option key={row.id} value={row.id}>{row.display_name}</option>)}</select></label><label>Modalidad<select value={mode} disabled={busy} onChange={event => setMode(event.target.value)}><option>Presencial</option><option>Videollamada</option></select></label><div className="calendar-actions"><button className="cm-button primary" disabled={busy}>{busy ? 'Guardando…' : 'Guardar vínculo'}</button><button type="button" className="cm-button subtle" disabled={busy} onClick={() => setEditing(false)}>Cancelar</button></div>{error && <p className="error-text" role="alert">{error}</p>}</form>}</div>;
}
