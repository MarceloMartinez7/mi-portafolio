// Adaptador de demostración: todo funciona sobre datos sintéticos de este navegador.
const KEY = 'portfolio-hotel-demo-state-v1';
const EVENT = 'portfolio-hotel-demo-change';
export const demoProfile = { id: 'demo-admin', nombre: 'Administrador de muestra', email: 'admin@example.invalid', username: 'demo', role: 'administrador', cargo: 'Administración', status: 'activo', avatar_url: '' };
const clone = (value) => JSON.parse(JSON.stringify(value));
const uid = () => globalThis.crypto?.randomUUID?.() || `demo-${Date.now()}-${Math.random().toString(16).slice(2)}`;

function initialState() {
  const now = new Date();
  const future = new Date(now); future.setDate(now.getDate() + 2);
  const past = new Date(now); past.setHours(now.getHours() - 2);
  const tipos = ['Sencilla 1', 'Sencilla 2', 'Doble (2 personas)', 'Doble (3 personas)', 'Privada 1', 'Privada 2'];
  const precios = [300, 350, 500, 600, 500, 700];
  const clientes = Array.from({ length: 8 }, (_, i) => ({ cedula: `000-000000-000${i}A`, primer_nombre: 'Persona', segundo_nombre: '', primer_apellido: 'Muestra', segundo_apellido: String.fromCharCode(65 + i), nombre_completo: `Persona de muestra ${String.fromCharCode(65 + i)}`, telefono: '', lugar_nacimiento: `Localidad de muestra ${i % 3 + 1}`, fecha_nacimiento: '1990-01-01', acepta_privacidad: true }));
  const habitaciones = Array.from({ length: 21 }, (_, i) => {
    const estado = i % 7 === 0 ? 'Ocupada' : i % 7 === 1 ? 'Sucia' : i % 7 === 2 ? 'Mantenimiento' : i % 7 === 3 ? 'Ocupada' : 'Libre';
    return { id: `room-${i + 1}`, numero: String(101 + i), categoria: tipos[i % 6], precio: precios[i % 6], amenidades: i % 2 ? 'Cama, televisor y baño privado' : 'Cama y ventilador', activo: true, estado, huesped_actual: estado === 'Ocupada' ? { nombre: clientes[i % 8].nombre_completo, cedula: clientes[i % 8].cedula, personas: 2, fechaEntrada: now.toISOString(), fechaSalida: (i % 7 === 0 ? past : future).toISOString(), precioPactado: precios[i % 6], estadoPago: 'PAGADO', consumos: [] } : null, created_at: now.toISOString() };
  });
  const historial_hospedajes = Array.from({ length: 72 }, (_, i) => {
    const date = new Date(now); date.setDate(date.getDate() - i * 3);
    const end = new Date(date); end.setDate(end.getDate() + (i % 3 + 1));
    return { id: `stay-${i}`, cliente_cedula: clientes[i % 8].cedula, habitacion_id: habitaciones[i % 21].id, fecha_entrada: date.toISOString(), fecha_salida: end.toISOString(), personas: i % 2 + 1, total_pagar: precios[i % 6] * (i % 3 + 1), estado_pago: 'PAGADO' };
  });
  return { habitaciones, clientes, historial_hospedajes, profiles: [demoProfile, { ...demoProfile, id: 'demo-reception', nombre: 'Recepcionista de muestra', email: 'recepcion@example.invalid', username: 'recepcion-demo', role: 'recepcionista', cargo: 'Recepción' }], audit_logs: [{ id: 'demo-audit-1', created_at: now.toISOString(), actor_id: demoProfile.id, actor_email: demoProfile.email, actor_role: 'administrador', action: 'LOGIN', source: 'app', entity_schema: 'public', entity_table: 'profiles', entity_id: demoProfile.id, changed_fields: [], metadata: { descripcion: 'Inicio de la sesión de demostración.' }, old_data: null, new_data: null }] };
}

function read() {
  try { const state = JSON.parse(localStorage.getItem(KEY)); if (state?.habitaciones) return state; } catch { /* restaurar ejemplos */ }
  const state = initialState(); localStorage.setItem(KEY, JSON.stringify(state)); return state;
}
function save(state, table) { localStorage.setItem(KEY, JSON.stringify(state)); window.dispatchEvent(new CustomEvent(EVENT, { detail: table })); }
function view(table, state) {
  if (table === 'vista_clientes_fieles') return state.clientes.map((client) => {
    const stays = state.historial_hospedajes.filter((stay) => stay.cliente_cedula === client.cedula);
    return { ...client, total_visitas: stays.length, total_gastado: stays.reduce((sum, stay) => sum + Number(stay.total_pagar || 0), 0) };
  }).sort((a, b) => b.total_visitas - a.total_visitas);
  if (table === 'vista_demanda_habitaciones') return state.habitaciones.map((room) => ({ ...room, veces_utilizada: state.historial_hospedajes.filter((stay) => stay.habitacion_id === room.id).length })).sort((a, b) => b.veces_utilizada - a.veces_utilizada);
  if (table === 'vista_ocupacion_mensual') {
    const months = {};
    state.historial_hospedajes.forEach((stay) => {
      const date = new Date(stay.fecha_entrada); const key = stay.fecha_entrada.slice(0, 7);
      months[key] ||= { mes: date.toLocaleDateString('es', { month: 'short', year: 'numeric' }), total_noches: 0, total_registros: 0 };
      months[key].total_noches += Math.max(1, Math.round((new Date(stay.fecha_salida) - date) / 86400000)); months[key].total_registros++;
    });
    return Object.keys(months).sort().map((key) => months[key]);
  }
  return state[table] || [];
}

class LocalQuery {
  constructor(table) { this.table = table; this.filters = []; this.operation = 'select'; }
  select() { return this; }
  eq(key, value) { this.filters.push((row) => String(row[key]) === String(value)); return this; }
  neq(key, value) { this.filters.push((row) => String(row[key]) !== String(value)); return this; }
  gte(key, value) { this.filters.push((row) => row[key] >= value); return this; }
  lte(key, value) { this.filters.push((row) => row[key] <= value); return this; }
  or(expression) { const text = expression.split('.ilike.%')[1]?.split('%')[0]?.toLowerCase() || ''; this.filters.push((row) => JSON.stringify(row).toLowerCase().includes(text)); return this; }
  order(key, options = {}) { this.sort = { key, asc: options.ascending !== false }; return this; }
  range(from, to) { this.slice = [from, to + 1]; return this; }
  limit(count) { this.slice = [0, count]; return this; }
  single() { this.one = true; return this; }
  maybeSingle() { return this.single(); }
  insert(value) { this.operation = 'insert'; this.value = value; return this; }
  upsert(value) { this.operation = 'upsert'; this.value = value; return this; }
  update(value) { this.operation = 'update'; this.value = value; return this; }
  delete() { this.operation = 'delete'; return this; }
  async execute() {
    const state = read(); let rows = clone(view(this.table, state));
    const matches = (row) => this.filters.every((filter) => filter(row));
    if (this.operation !== 'select') {
      state[this.table] ||= []; const list = state[this.table];
      const clean = (value) => this.table === 'profiles' ? { ...value, avatar_url: '' } : value;
      if (this.operation === 'insert' || this.operation === 'upsert') {
        rows = (Array.isArray(this.value) ? this.value : [this.value]).map((item) => {
          const value = { id: uid(), created_at: new Date().toISOString(), ...clean(item) };
          const index = this.operation === 'upsert' ? list.findIndex((row) => (item.id && row.id === item.id) || (item.cedula && row.cedula === item.cedula)) : -1;
          if (index >= 0) list[index] = { ...list[index], ...value }; else list.push(value);
          return value;
        });
      } else if (this.operation === 'update') {
        rows = []; state[this.table] = list.map((row) => { if (!matches(row)) return row; const updated = { ...row, ...clean(this.value) }; rows.push(updated); return updated; });
      } else { rows = list.filter(matches); state[this.table] = list.filter((row) => !matches(row)); }
      if (this.table !== 'audit_logs') state.audit_logs.unshift({ id: uid(), created_at: new Date().toISOString(), actor_id: demoProfile.id, actor_email: demoProfile.email, actor_role: demoProfile.role, action: this.operation.toUpperCase(), source: 'database', entity_schema: 'public', entity_table: this.table, entity_id: rows[0]?.id || '', changed_fields: Object.keys(this.value || {}), metadata: { descripcion: 'Cambio local de demostración.' }, old_data: null, new_data: rows[0] || null });
      save(state, this.table);
    } else rows = rows.filter(matches);
    const count = rows.length;
    if (this.sort) rows.sort((a, b) => { const order = String(a[this.sort.key] ?? '').localeCompare(String(b[this.sort.key] ?? ''), 'es', { numeric: true }); return this.sort.asc ? order : -order; });
    if (this.slice) rows = rows.slice(...this.slice);
    return { data: this.one ? rows[0] || null : rows, error: null, count };
  }
  then(resolve, reject) { return this.execute().then(resolve, reject); }
}

const demoSession = { user: { id: demoProfile.id, email: demoProfile.email }, access_token: 'local-demo' };
export const localClient = {
  from: (table) => new LocalQuery(table),
  auth: {
    getSession: async () => ({ data: { session: demoSession }, error: null }),
    getUser: async () => ({ data: { user: demoSession.user }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    signInWithPassword: async () => ({ data: { session: demoSession, user: demoSession.user }, error: null }),
    signOut: async () => ({ error: null }),
  },
  channel() {
    let handler; const channel = { on(_event, options, callback) { handler = (event) => { if (event.detail === options.table) callback({ eventType: 'UPDATE' }); }; return channel; }, subscribe() { if (handler) window.addEventListener(EVENT, handler); return channel; }, unsubscribe() { if (handler) window.removeEventListener(EVENT, handler); } }; return channel;
  },
  removeChannel: (channel) => channel.unsubscribe(),
  rpc: async (_name, payload) => { await new LocalQuery('audit_logs').insert({ actor_email: demoProfile.email, actor_role: demoProfile.role, action: payload.p_action, source: 'app', entity_table: payload.p_entity_table, entity_id: payload.p_entity_id, metadata: payload.p_metadata, changed_fields: [] }); return { data: null, error: null }; },
  functions: { invoke: async (_name, { body }) => { const { password: _password, ...profile } = body; await new LocalQuery('profiles').insert({ ...profile, avatar_url: '' }); return { data: { message: 'Usuario de muestra creado en este navegador.' }, error: null }; } },
};
