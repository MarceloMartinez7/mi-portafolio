export const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const clone = (data) => JSON.parse(JSON.stringify(data));
export function readStore(key, initial) { try { const value=JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : clone(initial); } catch { return clone(initial); } }
export function writeStore(key, data) { try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* La demo sigue funcionando en memoria. */ } }
export function downloadText(name, content, type='text/plain;charset=utf-8') { const url=URL.createObjectURL(new Blob([content],{type})); const a=document.createElement('a'); a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000); }
export function announce(text) { const node=document.querySelector('[role="status"]'); if(node) node.textContent=text; }
