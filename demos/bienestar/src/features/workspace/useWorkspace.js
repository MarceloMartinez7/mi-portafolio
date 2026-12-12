import { useCallback, useEffect, useState } from 'react';
import { loadWorkspace } from './data';
export default function useWorkspace({ professional = false, kids = false, demoProfessionalId = 'demo-psychologist' }) {
  const userId = professional ? demoProfessionalId : kids ? 'demo-infantil-1' : 'demo-adulto-1';
  const name = professional ? (demoProfessionalId === 'demo-psychologist' ? 'Profesional de ejemplo 01' : 'Profesional de ejemplo 02') : kids ? 'Explorador de ejemplo' : 'Persona de ejemplo';
  const [data, setData] = useState({ patients: [], entries: [], diaries: [], diaryError: '', appointments: [], notes: [], features: {}, consentActive: false, followupActive: false });
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const refresh = useCallback(async () => { setError(''); try { setData(await loadWorkspace({ professional,userId })); } catch(error) { setError(error.message); } finally { setLoading(false); } },[professional,userId]);
  useEffect(() => { let active=true; loadWorkspace({ professional,userId }).then(result => { if(active) {setData(result);setError('');} }).catch(error => {if(active)setError(error.message);}).finally(() => {if(active)setLoading(false);}); return () => {active=false;}; },[professional,userId]);
  return { ...data,userId,name,loading,error,refresh };
}
