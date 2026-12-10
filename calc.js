// لایه محاسبات مستقل و قابل تست (مبالغ: عدد صحیح)
(function(g){
 const C={
  pct:(b,p)=>Math.round(b*p/100),
  amount(c,irt,rate){return c.type==='pct'?C.pct(irt,c.pct):(c.cur==='AED'?Math.round(c.amount*rate):c.amount)},
  toIRT:(v,cur,rate)=>cur==='AED'?Math.round(v*rate):v,
  status:(a,paid,late)=>(a>0&&paid>=a)?'paid':paid>0?'partial':late?'late':'unpaid',
  summary({irt,other,items,varSpent,loans=0}){const total=items.reduce((s,i)=>s+i.amount,0),paid=items.reduce((s,i)=>s+Math.min(i.paid,i.amount),0);
   return{total,paid,unpaid:total-paid,remaining:irt+other-total-loans,free:irt+other-total-loans-varSpent}},
  balance(a,txs,sals=[],outs=[]){return a.open-outs.filter(x=>x.acct===a.id).reduce((s,x)=>s+x.amount,0)+sals.filter(x=>x.acct===a.id).reduce((s,x)=>s+x.amount,0)+txs.reduce((s,t)=>{if(t.acct===a.id)return s+(t.type==='income'?t.amount:t.type==='expense'?-t.amount:0);if(t.type==='transfer'||t.type==='exchange')return s-(t.from===a.id?t.amount:0)+(t.to===a.id?(t.type==='transfer'?t.amount:t.amt2):0);return s},0)},
  remind:(n,h,fired)=>{const S={1:[9,14,19],2:[10]}[n];if(!S)return null;const due=S.filter(x=>x<=h&&!fired.includes(x));return due.length?{fire:due[due.length-1],mark:due}:null},
  ntfyTimes:due=>{const d=new Date(due),o=[];[[1,[9,14,19]],[2,[10]]].forEach(([n,hs])=>hs.forEach(h=>o.push({n,h,t:new Date(d.getFullYear(),d.getMonth(),d.getDate()-n,h).getTime()})));return o.sort((x,y)=>x.t-y.t)},
  // آیا قسط این وام در ماه vm (کلید «۱۴۰۵-۰۹») سررسید دارد؟ cur = ماه جاری، ps = پرداخت‌های همین وام
  loanDue:(l,vm,cur,ps,key)=>{if(l.settled||!l.sd)return false;const mi=k=>{const q=String(k).split('-').map(Number);return q[0]*12+q[1]};
    const i=mi(vm)-mi(key(l.sd)),j=mi(vm)-mi(cur);if(i<0||j<0)return false;const cnt=ps.filter(p=>!p.early).length,paidNow=ps.some(p=>!p.early&&key(p.date)===cur),r=Math.max(0,(l.n||0)-cnt);
    if(j===0)return r>0||paidNow;return i<(l.n||0)&&j<r+(paidNow?1:0)},
  savTotal:x=>(x.dep||[]).reduce((s,p)=>s+(+p.amount||0),0),
  debtLeft:d=>Math.max(0,(d.amount||0)-(d.pays||[]).reduce((s,p)=>s+(+p.amount||0),0)),
  received:l=>(l||[]).reduce((s,x)=>s+(+x.amount||0),0),
  salBase:(m,rcv)=>m.trk?(rcv||0):(m.irt||0),
  salStatus:(exp,rcv)=>(exp>0&&rcv>=exp)?'full':rcv>0?'partial':'none',
  bstat:(sp,l)=>!l?'none':sp>l?'over':sp>=l*0.8?'warn':'ok',
  monthStat({m,tx,cp,lp,rcv=0}){const rt=m.rate||0,f=ty=>tx.filter(t=>t.type===ty).reduce((s,t)=>s+C.toIRT(t.amount,t.cur,rt),0),vs=f('expense'),inc=C.salBase(m,rcv)+f('income'),out=vs+cp+lp;return{inc,out,sav:inc-out,vs}},
  snapshot(commits,irt,rate,snap){commits.filter(c=>c.on!==false).forEach(c=>{if(!(c.id in snap))snap[c.id]=C.amount(c,irt,rate)});return snap},
  esc:v=>typeof v==='string'?v.replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';'):v,
  OK:/^[\w-]+$/,
  forecast2({free,spentP,dayP,remaining}){if(dayP<3)return{ok:false};const avg=Math.round(spentP/dayP),future=avg*remaining;return{ok:true,avg,future,end:free-future,remaining}},
  forecast({budget,spent,day,dim}){if(day<3||dim<day)return{ok:false};const avg=Math.round(spent/day),future=avg*(dim-day),end=budget-spent-future;return{ok:true,avg,future,end}}
 };
 if(typeof module!=='undefined')module.exports=C;else g.C=C;
})(this);
