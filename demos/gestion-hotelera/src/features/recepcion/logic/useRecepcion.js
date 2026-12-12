import { localClient } from '../../../demoStore';
export const useRecepcion = () => {
  const cambiarEstado = async (id, estado) => { await localClient.from('habitaciones').update({ estado, updated_at: new Date().toISOString() }).eq('id', id); };
  const realizarCheckOut = async (id) => { await localClient.from('habitaciones').update({ estado: 'Sucia', huesped_actual: null, updated_at: new Date().toISOString() }).eq('id', id); };
  const realizarCheckIn = async (id, form, precio) => {
    const cedula = form.cedula || `demo-documento-${Date.now()}`;
    const nombre = `${form.primerNombre} ${form.primerApellido}`.trim();
    await localClient.from('clientes').upsert({ cedula, nombre_completo: nombre, primer_nombre: form.primerNombre, segundo_nombre: form.segundoNombre || '', primer_apellido: form.primerApellido, segundo_apellido: form.segundoApellido || '', telefono: form.telefono || '', lugar_nacimiento: form.lugarNacimiento || '', fecha_nacimiento: form.fechaNacimiento || '' });
    await localClient.from('habitaciones').update({ estado: 'Ocupada', huesped_actual: { cedula, nombre, personas: Number(form.personas), fechaEntrada: form.fechaEntrada, fechaSalida: form.fechaSalida, precioPactado: Number(precio), estadoPago: 'PAGADO', consumos: [] }, updated_at: new Date().toISOString() }).eq('id', id);
    await localClient.from('historial_hospedajes').insert({ cliente_cedula: cedula, habitacion_id: id, fecha_entrada: form.fechaEntrada, fecha_salida: form.fechaSalida, personas: Number(form.personas), total_pagar: Number(precio), estado_pago: 'PAGADO' });
  };
  return { realizarCheckIn, realizarCheckOut, cambiarEstado };
};
