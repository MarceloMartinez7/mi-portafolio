import { tables } from '../demo/data.js';
// Adapter de datos local: conserva la interfaz de consulta sin realizar peticiones.
class LocalQuery {
  constructor(name) { this.rows = [...(tables[name] || [])]; this.orders=[]; }
  select() { return this; }
  eq(k,v) { this.rows=this.rows.filter(r=>String(r[k])===String(v)); return this; }
  neq(k,v) { this.rows=this.rows.filter(r=>String(r[k])!==String(v)); return this; }
  in(k,values) { this.rows=this.rows.filter(r=>values.includes(r[k])); return this; }
  is(k,v) { this.rows=this.rows.filter(r=>r[k]===v); return this; }
  or(expression) {
    const clauses=expression.split(',');
    this.rows=this.rows.filter(row=>clauses.some(clause=>{const [key,op,...parts]=clause.split('.');const value=parts.join('.');const actual=row[key];if(op==='is')return value==='null'?actual==null:String(actual)===value;if(op==='eq')return String(actual)===value;if(op==='lte')return actual!=null&&actual<=value;if(op==='gte')return actual!=null&&actual>=value;if(op==='ilike')return String(actual||'').toLowerCase().includes(value.replace(/%/g,'').toLowerCase());return false;}));return this;
  }
  order(key,{ascending=true}={}) { this.orders.push([key,ascending]); return this; }
  limit(n) { this.max=n; return this; }
  range(start,end) { this.start=start; this.max=end-start+1;return this; }
  result(single=false) { let rows=[...this.rows];if(this.orders.length)rows.sort((a,b)=>{for(const [key,asc] of this.orders){const x=a[key],y=b[key];if(x===y)continue;return (String(x??'').localeCompare(String(y??''),'es',{numeric:true}))*(asc?1:-1);}return 0;});if(this.max!=null)rows=rows.slice(this.start||0,(this.start||0)+this.max);return {data:single?(rows[0]??null):rows,error:null,count:rows.length}; }
  single() { return Promise.resolve(this.result(true)); }
  maybeSingle() { return this.single(); }
  then(resolve,reject) { return Promise.resolve(this.result()).then(resolve,reject); }
}
export const supabase = {from:(name)=>new LocalQuery(name)};
