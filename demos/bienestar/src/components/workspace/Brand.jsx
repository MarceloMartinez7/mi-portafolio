import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
export default function Brand({ kids = false, to = '/' }) {
  return <Link to={to} className={`brand demo-brand ${kids ? 'brand-kids' : ''}`} aria-label="Gestión de bienestar, inicio"><span className="demo-brand-icon"><Heart size={25} /></span><span>Bienestar<small>{kids ? 'Espacio infantil' : 'Gestión y seguimiento'}</small></span></Link>;
}
