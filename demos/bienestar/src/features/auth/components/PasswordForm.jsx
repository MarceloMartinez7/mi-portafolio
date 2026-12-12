import { useState } from 'react';
import { Check } from 'lucide-react';
import { validateTemporaryPassword } from '../../psychologist/services/validation';
export default function PasswordForm() {
  const [password,setPassword]=useState('');const [confirmation,setConfirmation]=useState('');const [done,setDone]=useState(false);const [error,setError]=useState('');
  function submit(event) {event.preventDefault();setError('');try{validateTemporaryPassword(password);if(password!==confirmation)throw new Error('Las contraseñas no coinciden.');setPassword('');setConfirmation('');setDone(true);}catch(error){setError(error.message);}}
  if(done)return <p className="success-notice" role="status"><Check size={17}/>Validación de ejemplo completada. No se guardó ninguna contraseña.</p>;
  return <form className="cm-form password-form" onSubmit={submit}><p className="notice">Formulario de muestra: la validación se simula y no se guarda ninguna contraseña.</p><label htmlFor="personal-password">Contraseña ficticia</label><input id="personal-password" type="password" autoComplete="off" minLength={12} maxLength={72} required value={password} onChange={event=>setPassword(event.target.value)}/><label htmlFor="personal-confirmation">Repetir contraseña ficticia</label><input id="personal-confirmation" type="password" autoComplete="off" required value={confirmation} onChange={event=>setConfirmation(event.target.value)}/>{error&&<p className="error-text" role="alert">{error}</p>}<button className="cm-button primary">Probar validación</button></form>;
}
