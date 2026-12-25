'use strict';
const LS='expenseMileageLog.v1';
const CATS=['Travel','Meals','Office','Software','Phone','Internet','Other'];
const CURSYM={GBP:'£',USD:'$',EUR:'€'};
const $=id=>document.getElementById(id);
let S=null,expEdit=null,milEdit=null;
const hasLS=()=>{try{return typeof localStorage!=='undefined'}catch(e){return false}};
function blank(){return{settings:{currency:'GBP',rate:0.45,unit:'miles'},expenses:[],trips:[]}}
function load(){if(hasLS()){try{const r=JSON.parse(localStorage.getItem(LS));if(r&&r.settings&&Array.isArray(r.expenses)&&Array.isArray(r.trips))return r}catch(e){}}return blank()}
function save(){if(hasLS())try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:NaN};
const sum=a=>a.reduce((s,n)=>s+(isFinite(n)?n:0),0);
function money(n){if(!isFinite(n))n=0;try{return new Intl.NumberFormat(undefined,{style:'currency',currency:S.settings.currency}).format(n)}catch(e){return(CURSYM[S.settings.currency]||'')+n.toFixed(2)}}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const csvCell=v=>{v=String(v??'');return /[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const csvDoc=rows=>'\ufeff'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
function dl(name,text,mime){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:mime}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
const today=()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')};
const curMonth=()=>{const v=$('f-month').value;return v||today().slice(0,7)};
function totals(){
const m=curMonth(),y=m.slice(0,4);
const em=S.expenses.filter(e=>e.date.slice(0,7)===m);
const et=S.trips.filter(t=>t.date.slice(0,7)===m);
const cats={};em.forEach(e=>cats[e.cat]=(cats[e.cat]||0)+e.amount);
return{expM:sum(em.map(e=>e.amount)),milDistM:sum(et.map(t=>t.distance)),milAmtM:sum(et.map(t=>t.amount)),
expY:sum(S.expenses.filter(e=>e.date.slice(0,4)===y).map(e=>e.amount)),
milAmtY:sum(S.trips.filter(t=>t.date.slice(0,4)===y).map(t=>t.amount)),cats};
}
function err(id,msg){const el=$(id);el.textContent=msg||'';el.hidden=!msg}
function renderTotals(){const t=totals();
$('t-exp-month').textContent=money(t.expM);
$('t-mil-dist').textContent=t.milDistM.toFixed(2)+' '+S.settings.unit;
$('t-mil-amt').textContent=money(t.milAmtM);
$('t-exp-ytd').textContent=money(t.expY);
$('t-mil-ytd').textContent=money(t.milAmtY);
const ks=Object.keys(t.cats);
$('t-cats').innerHTML=ks.length?ks.map(k=>'<li><span>'+esc(k)+'</span><span>'+money(t.cats[k])+'</span></li>').join(''):'<li><span>No entries for the selected month.</span><span></span></li>';
}
function renderSettings(){$('currency').value=S.settings.currency;$('rate').value=S.settings.rate;$('unit').value=S.settings.unit}
const allCats=()=>[...new Set([...CATS,...S.expenses.map(e=>e.cat).filter(Boolean)])];
function renderCatSelects(){const cur=$('f-cat').value;
$('exp-cat').innerHTML=CATS.map(c=>'<option>'+esc(c)+'</option>').join('');
$('f-cat').innerHTML='<option value="">All</option>'+allCats().map(c=>'<option'+(c===cur?' selected':'')+'>'+esc(c)+'</option>').join('');
}
function filteredExp(){const m=$('f-month').value,c=$('f-cat').value,q=$('f-search').value.trim().toLowerCase();
return S.expenses.filter(e=>(!m||e.date.slice(0,7)===m)&&(!c||e.cat===c)&&(!q||(e.note||'').toLowerCase().includes(q)))
.sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));}
function renderExpList(){const rows=filteredExp();
$('exp-list').innerHTML=rows.length?rows.map(e=>'<li><span class="date">'+esc(e.date)+'</span><span class="grow"><b>'+esc(e.cat)+'</b>'+(e.note?' — '+esc(e.note):'')+'</span><span class="amt">'+money(e.amount)+'</span><button type="button" class="mini" data-exp="'+e.id+'">Edit</button><button type="button" class="mini del" data-delexp="'+e.id+'">Delete</button></li>').join(''):'<li>No expenses match.</li>';
}
function renderMilList(){const rows=S.trips.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
$('mil-list').innerHTML=rows.length?rows.map(t=>'<li><span class="date">'+esc(t.date)+'</span><span class="grow">'+esc(t.note||'Trip')+'<br><small>'+t.distance+' '+esc(t.unit||S.settings.unit)+' × '+t.rate+'</small></span><span class="amt">'+money(t.amount)+'</span><button type="button" class="mini" data-mil="'+t.id+'">Edit</button><button type="button" class="mini del" data-delmil="'+t.id+'">Delete</button></li>').join(''):'<li>No trips yet.</li>';
}
function renderAll(){renderSettings();renderCatSelects();renderExpList();renderMilList();renderTotals()}
function startExpEdit(id){const x=S.expenses.find(e=>e.id===id);if(!x)return;expEdit=id;
$('exp-date').value=x.date;$('exp-cat').value=CATS.includes(x.cat)?x.cat:CATS[0];$('exp-cat2').value=CATS.includes(x.cat)?'':x.cat;
$('exp-amount').value=x.amount;$('exp-note').value=x.note;
$('exp-save').textContent='Save changes';$('exp-cancel').hidden=false;err('exp-err','')}
function exitExpEdit(){expEdit=null;$('exp-form').reset();$('exp-save').textContent='Add expense';$('exp-cancel').hidden=true}
function startMilEdit(id){const t=S.trips.find(x=>x.id===id);if(!t)return;milEdit=id;
$('mil-date').value=t.date;$('mil-note').value=t.note;$('mil-dist').value=t.distance;
$('mil-save').textContent='Save changes';$('mil-cancel').hidden=false;err('mil-err','')}
function exitMilEdit(){milEdit=null;$('mil-form').reset();$('mil-save').textContent='Add trip';$('mil-cancel').hidden=true}
function previewMil(){const d=num($('mil-dist').value),r=num($('rate').value);$('mil-amt').textContent=money((isFinite(d)&&isFinite(r))?d*r:0)}
$('exp-form').addEventListener('submit',e=>{e.preventDefault();
const date=$('exp-date').value,amt=num($('exp-amount').value),cat=($('exp-cat2').value.trim()||$('exp-cat').value),note=$('exp-note').value.trim();
if(!date)return err('exp-err','Please choose a date.');
if(!(amt>0))return err('exp-err','Amount must be a number greater than 0.');
err('exp-err','');
if(expEdit){const x=S.expenses.find(v=>v.id===expEdit);if(x)Object.assign(x,{date,cat,amount:amt,note});expEdit=null}
else S.expenses.push({id:uid(),date,cat,amount:amt,note});
save();exitExpEdit();renderAll();
});
$('mil-form').addEventListener('submit',e=>{e.preventDefault();
const date=$('mil-date').value,dist=num($('mil-dist').value),rate=num($('rate').value)||0;
if(!date)return err('mil-err','Please choose a date.');
if(!(dist>0))return err('mil-err','Distance must be a number greater than 0.');
err('mil-err','');
const rec={date,note:$('mil-note').value.trim(),distance:dist,rate:Math.round(rate*10000)/10000,unit:S.settings.unit,amount:Math.round(dist*rate*100)/100};
if(milEdit){const t=S.trips.find(v=>v.id===milEdit);if(t)Object.assign(t,rec);milEdit=null}
else S.trips.push(Object.assign({id:uid()},rec));
save();exitMilEdit();renderAll();
});
$('exp-list').addEventListener('click',e=>{const t=e.target,ed=t.dataset.exp,dx=t.dataset.delexp;
if(ed)startExpEdit(ed);
if(dx&&confirm('Delete this expense?')){S.expenses=S.expenses.filter(x=>x.id!==dx);if(expEdit===dx)exitExpEdit();save();renderAll()}
});
$('mil-list').addEventListener('click',e=>{const t=e.target,ed=t.dataset.mil,dx=t.dataset.delmil;
if(ed)startMilEdit(ed);
if(dx&&confirm('Delete this trip?')){S.trips=S.trips.filter(x=>x.id!==dx);if(milEdit===dx)exitMilEdit();save();renderAll()}
});
function expCSV(){return csvDoc([['Date','Category','Amount','Currency','Note / payee'],
...S.expenses.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(e=>[e.date,e.cat,e.amount.toFixed(2),S.settings.currency,e.note||''])])}
function milCSV(){return csvDoc([['Date','Purpose / from-to','Distance ('+S.settings.unit+')','Rate','Amount','Currency'],
...S.trips.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(t=>[t.date,t.note||'',t.distance,t.rate,t.amount.toFixed(2),S.settings.currency])])}
function loadSample(){
const n=new Date(),M=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0');
const d=i=>M+'-'+String(i).padStart(2,'0');
const r=num($('rate').value),rate=isFinite(r)&&r>0?r:S.settings.rate;
S.expenses.push(
{id:uid(),date:d(2),cat:'Software',amount:12.99,note:'(SAMPLE) Design tool subscription'},
{id:uid(),date:d(6),cat:'Meals',amount:18.5,note:'(SAMPLE) Client lunch, Cafe Nova'},
{id:uid(),date:d(10),cat:'Travel',amount:24.75,note:'(SAMPLE) Train ticket, client visit'},
{id:uid(),date:d(15),cat:'Office',amount:9.2,note:'(SAMPLE) Paper and printer ink'});
S.trips.push(
{id:uid(),date:d(4),note:'(SAMPLE) Studio to Client A, return',distance:22.4,rate:rate,unit:S.settings.unit,amount:Math.round(22.4*rate*100)/100},
{id:uid(),date:d(12),note:'(SAMPLE) Studio to Airport',distance:31.6,rate:rate,unit:S.settings.unit,amount:Math.round(31.6*rate*100)/100});
save();renderAll();
}
$('csv-exp').onclick=()=>dl('expenses.csv',expCSV(),'text/csv');
$('csv-mil').onclick=()=>dl('mileage.csv',milCSV(),'text/csv');
$('json-out').onclick=()=>dl('expense-mileage-backup-'+today()+'.json',JSON.stringify(S,null,2),'application/json');
$('json-in').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
const r=new FileReader();
r.onload=()=>{let ok=null;try{const dta=JSON.parse(r.result);
if(dta&&dta.settings&&Array.isArray(dta.expenses)&&Array.isArray(dta.trips))ok=dta;
}catch(x){}
if(ok&&confirm('Restore this backup? Current data in this browser will be replaced.')){S=ok;save();expEdit=null;milEdit=null;renderAll()}
else if(!ok)alert('That file is not a valid backup.');
e.target.value='';};
r.readAsText(f);
});
$('print').onclick=()=>window.print();
$('sample').onclick=()=>{if(confirm('Load clearly-labelled fictional sample data? You can delete entries individually or clear everything later.'))loadSample()};
$('clear').onclick=()=>{if(confirm('Delete ALL expenses, trips and settings stored in this browser? This cannot be undone.'))
{S=blank();save();exitExpEdit();exitMilEdit();renderAll()}};
$('exp-cancel').onclick=()=>{exitExpEdit();renderAll()};
$('mil-cancel').onclick=()=>{exitMilEdit();renderAll()};
$('currency').addEventListener('change',()=>{S.settings.currency=$('currency').value;save();renderAll()});
$('rate').addEventListener('input',()=>{S.settings.rate=num($('rate').value)||0;save();previewMil()});
$('unit').addEventListener('change',()=>{S.settings.unit=$('unit').value;save();renderMilList()});
$('mil-dist').addEventListener('input',previewMil);
for(const[id,ev]of[['f-month','input'],['f-cat','change'],['f-search','input']])$(id).addEventListener(ev,()=>{renderExpList();renderTotals()});
function init(){S=load();$('f-month').value=curMonth();renderAll()}
if(typeof document!=='undefined'&&typeof document.getElementById==='function')init();
