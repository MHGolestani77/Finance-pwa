// تبدیل دقیق تاریخ شمسی ⇄ میلادی (الگوریتم بورکوفسکی / jalaali-js) — مستقل و قابل تست
(function(g){
    const div=(a,b)=>~~(a/b),mod=(a,b)=>a-~~(a/b)*b;
    const BR=[-61,9,38,199,426,686,756,818,1111,1181,1210,1635,2060,2097,2192,2262,2324,2394,2456,3178];
    function cal(jy,noLeap){
        const gy=jy+621;let leapJ=-14,jp=BR[0],jm,jump=0,n,i;
        for(i=1;i<BR.length;i++){jm=BR[i];jump=jm-jp;if(jy<jm)break;leapJ+=div(jump,33)*8+div(mod(jump,33),4);jp=jm}
        n=jy-jp;leapJ+=div(n,33)*8+div(mod(n,33)+3,4);if(mod(jump,33)===4&&jump-n===4)leapJ++;
        const leapG=div(gy,4)-div((div(gy,100)+1)*3,4)-150,march=20+leapJ-leapG;
        if(noLeap)return{gy,march};
        if(jump-n<6)n=n-jump+div(jump+4,33)*33;let leap=mod(mod(n+1,33)-1,4);if(leap===-1)leap=4;
        return{leap,gy,march}}
    function leapIdx(jy){let jp=BR[0],jm,jump=0,n,i;for(i=1;i<BR.length;i++){jm=BR[i];jump=jm-jp;if(jy<jm)break;jp=jm}
        n=jy-jp;if(jump-n<6)n=n-jump+div(jump+4,33)*33;let l=mod(mod(n+1,33)-1,4);if(l===-1)l=4;return l}
    function g2d(gy,gm,gd){let d=div((gy+div(gm-8,6)+100100)*1461,4)+div(153*mod(gm+9,12)+2,5)+gd-34840408;return d-div(div(gy+100100+div(gm-8,6),100)*3,4)+752}
    function d2g(n){let j=4*n+139361631;j+=div(div(4*n+183187720,146097)*3,4)*4-3908;const i=div(mod(j,1461),4)*5+308,gd=div(mod(i,153),5)+1,gm=mod(div(i,153),12)+1;return{gy:div(j,1461)-100100+div(8-gm,6),gm,gd}}
    function j2d(jy,jm,jd){const r=cal(jy,true);return g2d(r.gy,3,r.march)+(jm-1)*31-div(jm,7)*(jm-7)+jd-1}
    function d2j(n){const gy=d2g(n).gy;let jy=gy-621;const r=cal(jy,false);let k=n-g2d(gy,3,r.march);
        if(k>=0){if(k<=185)return{jy,jm:1+div(k,31),jd:mod(k,31)+1};k-=186}else{jy--;k+=179;if(r.leap===1)k++}
        return{jy,jm:7+div(k,30),jd:mod(k,30)+1}}
    const J={
        toJ:(gy,gm,gd)=>d2j(g2d(gy,gm,gd)),
        toG:(jy,jm,jd)=>d2g(j2d(jy,jm,jd)),
        leap:jy=>leapIdx(jy)===0,
        len:(jy,jm)=>jm<=6?31:jm<=11?30:(leapIdx(jy)===0?30:29)
    };
    if(typeof module!=='undefined')module.exports=J;else g.J=J;
})(this);
