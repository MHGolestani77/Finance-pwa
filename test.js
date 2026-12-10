// اجرا: node test.js
const C=require('./calc.js'),a=require('assert');
const irt=175e6,cs=[{type:'pct',pct:5},{type:'pct',pct:5},{type:'pct',pct:10},{type:'fixed',amount:10e6},{type:'fixed',amount:3e6},{type:'fixed',amount:2e6}];
const am=cs.map(c=>C.amount(c,irt,0));
a.deepStrictEqual(am,[8.75e6,8.75e6,17.5e6,10e6,3e6,2e6]);
const s=C.summary({irt,other:0,items:am.map(x=>({amount:x,paid:0})),varSpent:0});
a.strictEqual(s.total,50e6);a.strictEqual(s.remaining,125e6);
// تغییر نرخ، حقوق ماه قبل را عوض نمی‌کند (مبلغ تومانی مبنا است)
a.strictEqual(C.amount(cs[0],irt,99999),8.75e6);
// حقوق جدید فقط ماه جدید
a.strictEqual(C.amount(cs[0],200e6,0),10e6);
// پرداخت قسط
a.strictEqual(C.status(3e6,0,false),'unpaid');a.strictEqual(C.status(3e6,1e6,false),'partial');a.strictEqual(C.status(3e6,3e6,false),'paid');
// پیش‌بینی
const f=C.forecast({budget:30e6,spent:8e6,day:10,dim:30});
a.deepStrictEqual([f.avg,f.future,f.end],[8e5,16e6,6e6]);
a.strictEqual(C.forecast({budget:1,spent:0,day:1,dim:30}).ok,false);
// تبدیل ارز: خروج درهم، ورود تومان، کارمزد هزینه مستقل
const A={id:'a',open:1000},B={id:'b',open:0},tx=[{type:'exchange',from:'a',to:'b',amount:500,amt2:17.5e6},{type:'expense',acct:'a',amount:5},{type:'transfer',from:'b',to:'c',amount:1e6}],Cc={id:'c',open:0};
a.strictEqual(C.balance(A,tx),495+0);a.strictEqual(C.balance(B,tx),16.5e6);a.strictEqual(C.balance(Cc,tx),1e6);a.strictEqual(C.balance(A,tx),495);
// وام و بودجه
const s2=C.summary({irt:100e6,other:0,items:[{amount:10e6,paid:0}],varSpent:5e6,loans:20e6});a.strictEqual(s2.remaining,70e6);a.strictEqual(s2.free,65e6);
a.deepStrictEqual([C.bstat(50,100),C.bstat(80,100),C.bstat(101,100),C.bstat(5,0)],['ok','warn','over','none']);
// آمار ماهانه برای گزارش‌ها (انتقال/تبدیل درآمد و هزینه نیستند)
const ms=C.monthStat({m:{irt:100,rate:10},tx:[{type:'income',amount:5,cur:'AED'},{type:'expense',amount:2,cur:'AED'},{type:'transfer',amount:999,cur:'IRT'}],cp:30,lp:10});
a.deepStrictEqual([ms.inc,ms.out,ms.sav],[150,60,90]);
// سناریوهای ۲، ۳ و ۵: ماه‌های گذشته مستقل و ثابت می‌مانند
const cm=[{id:'w',type:'pct',pct:5},{id:'r',type:'fixed',amount:10e6,cur:'IRT'}];
const m1=C.snapshot(cm,175e6,0,{});cm[0].pct=7;cm[1].amount=12e6;       // تغییر درصد/مبلغ
a.deepStrictEqual(m1,{w:8.75e6,r:10e6});                                  // ماه قبل تغییر نکرد
const m2=C.snapshot(cm,200e6,0,{});a.deepStrictEqual(m2,{w:14e6,r:12e6});   // ماه جدید با حقوق و درصد جدید
C.snapshot([...cm,{id:'n',type:'pct',pct:10}],175e6,0,m1);a.strictEqual(m1.w,8.75e6);a.strictEqual(m1.n,17.5e6); // تعهد جدید به مقدار قبلی دست نمی‌زند
// نرخ درهمی: مبلغ تومانی ثابت می‌ماند
a.strictEqual(C.amount({type:'fixed',amount:100,cur:'AED'},0,35000),3500000);
// امنیت ورودی
a.ok(!/[<>"']/.test(C.esc('<img src=x onerror="a()">')));a.ok(C.OK.test('k3x9-a_1'));a.ok(!C.OK.test("a');alert(1);('"));
// وضعیت‌ها
a.strictEqual(C.status(5,0,true),'late');a.strictEqual(C.status(0,0,false),'unpaid');
// پیش‌بینی با هزینه جدید به‌روز می‌شود
a.strictEqual(C.forecast({budget:30e6,spent:9e6,day:10,dim:30}).end,3e6);
// دریافت حقوق: فقط مبلغ دریافت‌شده حساب می‌شود (ماه‌های دارای trk)
const R=[{amount:60e6,acct:'a'},{amount:40e6,acct:'b'}];
a.strictEqual(C.received(R),100e6);a.strictEqual(C.received([]),0);
a.strictEqual(C.salBase({irt:175e6,trk:1},0),0);                 // ثبت حقوق = هنوز دریافت نشده
a.strictEqual(C.salBase({irt:175e6,trk:1},100e6),100e6);
a.strictEqual(C.salBase({irt:175e6},0),175e6);                    // ماه قدیمی (بدون trk): کل حقوق دریافت‌شده فرض می‌شود
a.deepStrictEqual([C.salStatus(175e6,0),C.salStatus(175e6,100e6),C.salStatus(175e6,175e6),C.salStatus(175e6,180e6)],['none','partial','full','full']);
// پول آزاد قبل و بعد از دریافت (تعهدات همچنان از مبلغ مبنا محاسبه می‌شوند)
const im=[{amount:50e6,paid:0}];
a.strictEqual(C.summary({irt:C.salBase({irt:175e6,trk:1},0),other:0,items:im,varSpent:0}).free,-50e6);
a.strictEqual(C.summary({irt:C.salBase({irt:175e6,trk:1},175e6),other:0,items:im,varSpent:0}).free,125e6);
// موجودی حساب: دریافت حقوق به حساب انتخاب‌شده اضافه می‌شود، حساب دیگر دست‌نخورده
const SA={id:'a',open:5e6},SB={id:'b',open:0},SC={id:'c',open:7};
a.strictEqual(C.balance(SA,[],R),65e6);a.strictEqual(C.balance(SB,[],R),40e6);a.strictEqual(C.balance(SC,[],R),7);
// گزارش ماهانه: ماه با trk فقط دریافتی را درآمد می‌شمارد؛ ماه قدیمی مثل قبل
const ms1=C.monthStat({m:{irt:100,trk:1},tx:[],cp:0,lp:0,rcv:40});a.strictEqual(ms1.inc,40);
const ms2=C.monthStat({m:{irt:100},tx:[],cp:0,lp:0});a.strictEqual(ms2.inc,100);
// تاریخ شمسی: تبدیل دوطرفه با Intl (تقویم persian) همخوان است
const J=require('./jdate.js'),pf=new Intl.DateTimeFormat('en-u-ca-persian',{year:'numeric',month:'numeric',day:'numeric'});
a.deepStrictEqual(J.toJ(2026,12,5),{jy:1405,jm:9,jd:14});a.deepStrictEqual(J.toG(1405,9,14),{gy:2026,gm:12,gd:5});
for(let x=Date.UTC(2020,0,1);x<Date.UTC(2032,0,1);x+=864e5*7){const d=new Date(x+432e5),o={};pf.formatToParts(d).forEach(p=>o[p.type]=+p.value);const j=J.toJ(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate());a.deepStrictEqual([j.jy,j.jm,j.jd],[o.year,o.month,o.day]);const g=J.toG(j.jy,j.jm,j.jd);a.deepStrictEqual([g.gy,g.gm,g.gd],[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()])}
a.strictEqual(C.debtLeft({amount:100,pays:[{amount:30},{amount:20}]}),50);a.strictEqual(C.debtLeft({amount:100,pays:[{amount:130}]}),0);a.strictEqual(C.debtLeft({amount:100}),100);
// یادآور وام: ۱ روز قبل سه بار (۹،۱۴،۱۹)، ۲ روز قبل یک بار (۱۰)، سایر روزها هیچ
a.strictEqual(C.remind(1,8,[]),null);a.strictEqual(C.remind(1,9,[]).fire,9);a.strictEqual(C.remind(1,9,[9]),null);
a.strictEqual(C.remind(1,14,[9]).fire,14);a.strictEqual(C.remind(1,20,[]).fire,19);a.deepStrictEqual(C.remind(1,20,[]).mark,[9,14,19]);a.strictEqual(C.remind(1,23,[9,14,19]),null);
a.strictEqual(C.remind(2,9,[]),null);a.strictEqual(C.remind(2,10,[]).fire,10);a.strictEqual(C.remind(2,15,[10]),null);
a.strictEqual(C.remind(0,12,[]),null);a.strictEqual(C.remind(3,12,[]),null);a.strictEqual(C.remind(null,12,[]),null);
a.strictEqual(C.savTotal({dep:[{amount:500},{amount:200},{amount:-150}]}),550);a.strictEqual(C.savTotal({}),0);
const due=new Date(2026,11,10).getTime(),nt=C.ntfyTimes(due);a.strictEqual(nt.length,4);a.deepStrictEqual(nt.map(x=>[x.n,x.h]),[[2,10],[1,9],[1,14],[1,19]]);
a.strictEqual(new Date(nt[0].t).getDate(),8);a.strictEqual(new Date(nt[1].t).getDate(),9);a.strictEqual(new Date(nt[3].t).getHours(),19);
a.strictEqual(C.balance({id:'a',open:100},[],[],[{acct:'a',amount:30},{acct:'b',amount:5},{amount:9}]),70);
// قسط وام فقط بین ماه شروع تا پایان (تعداد اقساط) و به‌اندازه‌ی اقساط باقی‌مانده سررسید دارد
const key=d=>d.slice(0,7),L={sd:'1405-07-10',n:3,settled:0};
a.strictEqual(C.loanDue(L,'1405-06','1405-09',[],key),false);          // قبل از شروع
a.strictEqual(C.loanDue(L,'1405-09','1405-09',[],key),true);            // ماه جاری، هنوز اقساط مانده
a.strictEqual(C.loanDue(L,'1405-10','1405-09',[],key),false);           // بعد از پایان زمان‌بندی (۳ قسط: مهر، آبان، آذر)
a.strictEqual(C.loanDue({sd:'1405-09-01',n:3},'1405-11','1405-09',[],key),true);
a.strictEqual(C.loanDue({sd:'1405-09-01',n:3},'1405-12','1405-09',[],key),false);   // قسط چهارم وجود ندارد
a.strictEqual(C.loanDue({sd:'1405-09-01',n:3},'1405-11','1405-09',[{date:'1405-09-05'}],key),true);  // قسط ماه جاری پرداخت شده: آذر، دی، بهمن
a.strictEqual(C.loanDue({sd:'1405-01-01',n:12},'1405-10','1405-09',[1,2,3,4,5,6,7,8,9,10,11].map(()=>({date:'1405-02-01'})),key),false); // فقط ۱ قسط مانده: ماه جاری
a.strictEqual(C.loanDue({sd:'1405-01-01',n:12},'1405-09','1405-09',Array(11).fill({date:'1405-02-01'}),key),true);
a.strictEqual(C.loanDue({sd:'1405-09-01',n:3,settled:1},'1405-09','1405-09',[],key),false);
a.strictEqual(C.forecast2({free:10000,spentP:3000,dayP:3,remaining:10}).end,0);a.strictEqual(C.forecast2({free:5000,spentP:600,dayP:2,remaining:5}).ok,false);a.strictEqual(C.forecast2({free:100,spentP:30,dayP:3,remaining:0}).end,100);
console.log('همه تست‌ها موفق ✔');
