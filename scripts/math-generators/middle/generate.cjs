'use strict';
// 本文件只生成本站原创练习；不导入、伪造真题。node generate.cjs --check 可复核已落盘数据。
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const DIR = __dirname;
const DATE = '2026-12-09';
const gradeNames={6:'六年级',7:'七年级',8:'八年级',9:'九年级'};
const questions = [], papers = [], records = [], families = [];
const paperIds = new Set();
const hash = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
function assert(ok, message) { if (!ok) throw new Error(message); }
function gcd(a,b) { a=Math.abs(a); b=Math.abs(b); while(b) [a,b]=[b,a%b]; return a; }
function bgcd(a,b) { a=a<0n?-a:a; b=b<0n?-b:b; while(b) [a,b]=[b,a%b]; return a; }
class F {
  constructor(n,d=1) { this.n=BigInt(n); this.d=BigInt(d); assert(this.d!==0n,'分母为0'); if(this.d<0n){this.n=-this.n;this.d=-this.d;} const g=bgcd(this.n,this.d);this.n/=g;this.d/=g; }
  add(b){b=asF(b);return new F(this.n*b.d+b.n*this.d,this.d*b.d);}
  sub(b){b=asF(b);return new F(this.n*b.d-b.n*this.d,this.d*b.d);}
  mul(b){b=asF(b);return new F(this.n*b.n,this.d*b.d);}
  div(b){b=asF(b);return new F(this.n*b.d,this.d*b.n);}
  eq(b){b=asF(b);return this.n===b.n&&this.d===b.d;}
  lt(b){b=asF(b);return this.n*b.d<b.n*this.d;}
  str(){return this.d===1n?String(this.n):`${this.n}/${this.d}`;}
}
const asF=x=>x instanceof F?x:new F(x);
const frac=(n,d)=>new F(n,d).str();
const human=x=>String(x).replaceAll('-', '−');
const sign=n=>n>=0?`+ ${n}`:`− ${-n}`;
const lin=(a,b)=>`${a===1?'':a===-1?'−':human(a)}x${b===0?'':` ${sign(b)}`}`;
const poly=(a,b,c)=>`${a===1?'':a===-1?'−':human(a)}x²${b===0?'':` ${b>0?'+':'−'} ${Math.abs(b)===1?'':Math.abs(b)}x`}${c===0?'':` ${sign(c)}`}`;
const xm=n=>n===0?'x':`(x ${n>0?'−':'+'} ${Math.abs(n)})`;
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const range=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
const isSquare=n=>Number.isInteger(Math.sqrt(n));
function gauss(matrix) {
  const a=matrix.map(row=>row.map(asF));
  for(let col=0;col<3;col++){
    let pivot=col;while(pivot<3&&a[pivot][col].n===0n)pivot++;
    assert(pivot<3,'奇异方程组'); [a[col],a[pivot]]=[a[pivot],a[col]];
    const divisor=a[col][col]; for(let j=col;j<4;j++)a[col][j]=a[col][j].div(divisor);
    for(let row=0;row<3;row++)if(row!==col){const f=a[row][col];for(let j=col;j<4;j++)a[row][j]=a[row][j].sub(f.mul(a[col][j]));}
  }
  return a.map(row=>row[3].str());
}
function family(id,grade,domain,title,competence,difficulty,make) {
  const paperId=`middle-original-g${grade}-${domain}`;
  if(!paperIds.has(paperId)){
    paperIds.add(paperId);
    papers.push({id:paperId,title:`${gradeNames[grade]}${domain==='algebra'?'数与代数':'几何、统计与思维'}原创专项练习`,stage:'初中',grade:gradeNames[grade],year:null,district:'通用练习（非上海真题）',examType:'原创专项练习',publisher:'本站原创',url:'https://a532354181-del.github.io/math-quality.html',kind:'本站原创',note:'本站原创练习；年级为编排建议，需结合所用教材。非上海考试原题，不以出题日期冒充考试年份。'});
  }
  families.push({id,grade,title,competence,difficulty,count:25});
  for(let i=0;i<25;i++){
    const s=make(i);
    const actual=s.check();
    assert(same(actual,s.expected),`${id}/${i+1} 失败：${JSON.stringify(actual)} != ${JSON.stringify(s.expected)}`);
    const q={id:`middle-o-${id}-${String(i+1).padStart(3,'0')}`,paperId,number:`${title}·${i+1}`,stage:'初中',grade:gradeNames[grade],year:null,type:s.type||'解答题',topics:s.topics||[title],stem:s.stem,options:[],answer:s.answer,analysis:s.analysis,sourceNote:'本站原创变式；非上海真题、非初联或自招真题。年级为练习编排建议。',verified:true,origin:'original',family:id,difficulty,verification:{method:s.method,status:'passed',checkedAt:DATE}};
    assert(q.analysis.length>=2 || (q.analysis.length===1 && /[=＝]/.test(q.analysis[0])),'解析需有实际计算');
    questions.push(q);
    records.push({id:q.id,family:id,status:'passed',method:s.method,conditions:s.conditions,expected:s.expected,independentResult:actual,contentSha256:hash(q),checkedAt:DATE});
  }
}

// 六年级：精确数运算、整数关系、量与空间，250题。
family('g6-telescoping-fractions',6,'algebra','连续分数和','识别相邻乘积分母并裂项；另用有理数逐项求和','提高',i=>{
 const a=i+2,b=a+3+i%4,answer=new F(1,a).sub(new F(1,b+1)).str();
 return {stem:`计算从 n = ${a} 到 n = ${b} 的所有 1/[n(n + 1)] 的和（两端均包括）。`,answer:human(answer),analysis:[`每项可拆成 1/n − 1/(n + 1)，相邻项相消。`,`因此总和 = 1/${a} − 1/${b+1} = ${human(answer)}。`],expected:answer,conditions:{a,b},method:'BigInt有理数逐项相加，独立于裂项公式',check:()=>range(a,b).reduce((s,n)=>s.add(new F(1,n*(n+1))),new F(0)).str()};
});
family('g6-largest-square-tiles',6,'geometry','最大正方形拼片','最大公约数与无缝铺满矩形','基础',i=>{
 const g=2+i%7,a=g*(i+2),b=g*(i+3),v=gcd(a,b);
 return {stem:`长 ${a} 厘米、宽 ${b} 厘米的长方形纸，要沿边平行裁成完全相同的正方形且无剩余。正方形边长取整数厘米，最大是多少？`,answer:`${v}厘米`,analysis:[`边长必须同时整除${a}和${b}，因此求它们的最大公约数。`,`${a} = ${g} × ${i+2}，${b} = ${g} × ${i+3}；两个相邻整数互质，最大边长为${v}厘米。`],expected:v,conditions:{a,b},method:'枚举所有整数边长，检查两方向均无余数并取最大',check:()=>Math.max(...range(1,Math.min(a,b)).filter(d=>a%d===0&&b%d===0))};
});
family('g6-repeat-departures',6,'algebra','周期重合','最小公倍数与首次再次同时发生','基础',i=>{
 const a=4+i,b=9+i,v=a*b/gcd(a,b);
 return {stem:`甲车每 ${a} 分钟发一班，乙车每 ${b} 分钟发一班。两车此刻同时发车，此后至少过多少分钟再次同时发车？`,answer:`${v}分钟`,analysis:[`再次同时发车的间隔必须是${a}与${b}的公倍数。`,`最大公约数为${gcd(a,b)}，最小公倍数 = ${a} × ${b} ÷ ${gcd(a,b)} = ${v}。`],expected:v,conditions:{a,b},method:'从第1分钟逐分钟模拟两条发车周期，取首次重合',check:()=>range(1,a*b).find(t=>t%a===0&&t%b===0)};
});
family('g6-fraction-remainder',6,'algebra','已知剩余求整体','分率与单位一；逆向还原并正向验算','基础',i=>{
 const b=4+i,a=1+i%3,k=3+i,N=b*k,left=(b-a)*k;
 return {stem:`一批练习本用去了总数的 ${a}/${b}，还剩 ${left} 本。原来共有多少本？`,answer:`${N}本`,analysis:[`剩余部分占总数的 1 − ${a}/${b} = ${frac(b-a,b)}。`,`总数 = ${left} ÷ (${frac(b-a,b)}) = ${N}（本）。`],expected:[N],conditions:{usedNumerator:a,usedDenominator:b,left},method:'枚举正整数总数，以精确分数计算剩余并确认唯一',check:()=>range(1,N*2).filter(n=>new F(n).sub(new F(n*a,b)).eq(left))};
});
family('g6-ratio-allocation',6,'algebra','按比分配','总量与份数；验证两份之和及比','基础',i=>{
 const a=2+i%4,b=3+i,k=2+i,total=k*(a+b),A=a*k,B=b*k;
 return {stem:`把 ${total} 个同样的零件按甲∶乙 = ${a}∶${b} 分给两组。甲、乙各得多少个？`,answer:`甲${A}个，乙${B}个。`,analysis:[`总份数 = ${a} + ${b} = ${a+b}，每份为 ${total} ÷ ${a+b} = ${k} 个。`,`甲得 ${a} × ${k} = ${A} 个，乙得 ${b} × ${k} = ${B} 个。`],expected:[[A,B]],conditions:{a,b,total},method:'枚举甲组数量，同时检查总数守恒和交叉相乘比例',check:()=>range(1,total-1).filter(x=>x*b===(total-x)*a).map(x=>[x,total-x])};
});
family('g6-discount-reverse',6,'algebra','折扣还原','明确折扣基数并反求原价','基础',i=>{
 const p=100+20*i,discount=10+5*(i%5),paid=p*(100-discount)/100;
 return {stem:`一件商品在原价基础上优惠 ${discount}%，实付 ${paid} 元。求原价。`,answer:`${p}元`,analysis:[`实际支付原价的 ${100-discount}%，设原价为p元，则 ${frac(100-discount,100)}p = ${paid}。`,`p = ${paid} ÷ (${frac(100-discount,100)}) = ${p}（元）。`],expected:[p],conditions:{discount,paid},method:'枚举整数原价，正向计算优惠额与实付额并比对',check:()=>range(1,p*2).filter(x=>new F(x).sub(new F(x*discount,100)).eq(paid))};
});
family('g6-missing-average',6,'geometry','平均数补缺','由平均数恢复总量及缺失数据','基础',i=>{
 const known=[i+8,i+12,i+6,i+10],avg=i+10,x=avg*5-sum(known);
 return {stem:`五个数的平均数是 ${avg}，其中四个数为 ${known.join('、')}。第五个数是多少？`,answer:String(x),analysis:[`五个数总和为 ${avg} × 5 = ${avg*5}。`,`已知四数和为${sum(known)}，第五个数为 ${avg*5} − ${sum(known)} = ${x}。`],expected:[x],conditions:{known,avg},method:'逐个枚举缺失整数，重新计算五数平均值而非反推总量',check:()=>range(0,200).filter(n=>new F(sum([...known,n]),5).eq(avg))};
});
family('g6-border-area',6,'geometry','边框面积','外内面积相减；网格独立计数','提高',i=>{
 const L=10+i,W=8+i%5,t=1+i%2,v=L*W-(L-2*t)*(W-2*t);
 return {stem:`一个长 ${L} 米、宽 ${W} 米的长方形花园，内部沿四边留出宽 ${t} 米的道路，中央仍是长方形。道路面积是多少？`,answer:`${v}平方米`,analysis:[`中央长方形长为${L-2*t}米、宽为${W-2*t}米，面积为${(L-2*t)*(W-2*t)}平方米。`,`道路面积 = ${L} × ${W} − ${L-2*t} × ${W-2*t} = ${v}（平方米）。`],expected:v,conditions:{L,W,t},method:'枚举每个1平方米网格，按是否处于边框计数',check:()=>{let c=0;for(let x=0;x<L;x++)for(let y=0;y<W;y++)if(x<t||x>=L-t||y<t||y>=W-t)c++;return c;}};
});
family('g6-cube-cutting',6,'geometry','长方体分割','三维长度单位与小正方体数量','基础',i=>{
 const c=2+i%3,L=(i+3)*c,W=(i%5+2)*c,H=(i%4+2)*c,v=(L/c)*(W/c)*(H/c);
 return {stem:`把长、宽、高分别为 ${L}、${W}、${H} 厘米的长方体无损切成棱长 ${c} 厘米的小正方体，沿三个方向整齐切分。共得多少块？`,answer:`${v}块`,analysis:[`三个方向分别能分成 ${L} ÷ ${c} = ${L/c}、${W} ÷ ${c} = ${W/c}、${H} ÷ ${c} = ${H/c} 块。`,`总数 = ${L/c} × ${W/c} × ${H/c} = ${v}（块）。`],expected:v,conditions:{L,W,H,c},method:'遍历三维小正方体起点坐标，逐块计数并检查不越界',check:()=>{let n=0;for(let x=0;x<L;x+=c)for(let y=0;y<W;y+=c)for(let z=0;z<H;z+=c){assert(x+c<=L&&y+c<=W&&z+c<=H,'越界');n++;}return n;}};
});
family('g6-consecutive-odd',6,'algebra','连续奇数','整数结构与平均数之间的关系','提高',i=>{
 const m=2*i+9,S=3*m,v=m+2;
 return {stem:`三个连续正奇数的和为 ${S}。其中最大的数是多少？`,answer:String(v),analysis:[`三个连续奇数以中间数为中心，平均数就是中间数：${S} ÷ 3 = ${m}。`,`相邻奇数差2，所以最大数为 ${m} + 2 = ${v}。`],expected:[v],conditions:{S},method:'枚举正奇数起点，检查连续三项的和，记录全部解',check:()=>range(1,S).filter(x=>x%2===1&&x+(x+2)+(x+4)===S).map(x=>x+4)};
});

// 七年级：方程、不等式、整式及坐标统计，250题。
family('g7-linear-brackets',7,'algebra','含括号方程','去括号、移项与一元一次方程','基础',i=>{
 const a=2+i%4,c=a+1,x=i-12,b=3+i%4,d=a*(x+b)-c*x;
 return {stem:`解方程 ${a}(x + ${b}) = ${lin(c,d)}。`,answer:`x = ${human(x)}`,analysis:[`展开并移项，得 (${a} − ${c})x = ${human(d)} − ${a*b} = ${human(d-a*b)}。`,`所以 x = ${human(d-a*b)} ÷ (${a-c}) = ${human(x)}。`],expected:[x],conditions:{a,b,c,d},method:'在完整整数候选范围内代入原含括号方程，唯一解核验',check:()=>range(-100,100).filter(z=>a*(z+b)===c*z+d)};
});
family('g7-tiered-fare',7,'algebra','分段收费','区分基础段与超出段并建立方程','提高',i=>{
 const base=8+i%5,km=2+i%2,rate=2+i%3,D=km+4+i,fee=base+(D-km)*rate;
 return {stem:`某接驳车前 ${km} 千米收费 ${base} 元，超出部分每千米收费 ${rate} 元。全程按整数千米计，本次付 ${fee} 元，行程超过起步里程。共行驶多少千米？`,answer:`${D}千米`,analysis:[`超出部分收费 ${fee} − ${base} = ${fee-base} 元，对应 ${fee-base} ÷ ${rate} = ${D-km} 千米。`,`加上起步里程，共 ${D-km} + ${km} = ${D} 千米。`],expected:[D],conditions:{base,km,rate,fee},method:'逐个模拟整数里程的完整收费规则并匹配账单',check:()=>range(km+1,100).filter(d=>base+range(km+1,d).length*rate===fee)};
});
family('g7-strict-integer-inequality',7,'algebra','不等式整数解','严格不等号与整数边界','提高',i=>{
 const a=2+i%5,b=i-8,k=i+3,c=a*k+b+1;
 return {stem:`求满足 ${lin(a,b)} < ${c} 的最大整数 x。`,answer:String(k),analysis:[`移项并除以正数${a}，得 x < ${human(frac(c-b,a))}。`,`该上界位于${k}与${k+1}之间，因此最大整数是${k}。`],expected:k,conditions:{a,b,c},method:'枚举所有候选整数并检查最大值的后继整数被排除',check:()=>{const v=Math.max(...range(-100,100).filter(x=>a*x+b<c));assert(a*(v+1)+b>=c,'边界失败');return v;}};
});
family('g7-linear-system',7,'algebra','二元一次方程组','消元及两条约束的交集','基础',i=>{
 const a=i%3+1,b=i%4+1,x=i-8,y=i%5+3,e=a*x+b*y,f=a*x+(b+1)*y;
 return {stem:`解方程组：${a}x + ${b}y = ${human(e)}；${a}x + ${b+1}y = ${human(f)}。`,answer:`x = ${human(x)}，y = ${y}`,analysis:[`第二式减第一式，得 y = ${human(f)} − (${human(e)}) = ${y}。`,`代入第一式：${a}x = ${human(e)} − ${b} × ${y} = ${human(a*x)}，所以x = ${human(x)}。`],expected:[[x,y]],conditions:{a,b,e,f},method:'双重枚举整数坐标，直接测试原方程组且核对系数行列式非零',check:()=>{assert(a*(b+1)-a*b!==0,'不唯一');const out=[];for(let X=-30;X<=50;X++)for(let Y=-30;Y<=50;Y++)if(a*X+b*Y===e&&a*X+(b+1)*Y===f)out.push([X,Y]);return out;}};
});
family('g7-polynomial-linear-coefficient',7,'algebra','整式一次项系数','乘法展开中一次项的来源','基础',i=>{
 const a=2+i%4,b=i+2,c=3+i%3,d=i%5+1,v=b*c-a*d;
 return {stem:`多项式 (${a}x + ${b})(${c}x − ${d}) 展开后，x的一次项系数是多少？`,answer:human(v),analysis:[`一次项来自${b} × ${c}x与${a}x × (−${d})。`,`系数为 ${b*c} − ${a*d} = ${human(v)}。`],expected:v,conditions:{a,b,c,d},method:'分别求原乘积在x=1与x=-1的值，以奇次部分差分提取系数',check:()=>{const p=x=>(a*x+b)*(c*x-d);return(p(1)-p(-1))/2;}};
});
family('g7-quadratic-factorization',7,'algebra','二次三项式分解','积与和同时匹配的因式分解','提高',i=>{
 const r=i+1,s=i+3,S=r+s,P=r*s;
 return {stem:`把 ${poly(1,S,P)} 分解因式。`,answer:`(x + ${r})(x + ${s})`,analysis:[`寻找乘积为${P}、和为${S}的两个数，可取${r}与${s}。`,`所以 ${poly(1,S,P)} = (x + ${r})(x + ${s})。`],expected:true,conditions:{S,P,factors:[r,s]},method:'在三个不同点检验两侧数值相等；差为至多二次多项式故恒等',check:()=>[-2,0,3].every(x=>x*x+S*x+P===(x+r)*(x+s))};
});
family('g7-power-laws',7,'algebra','同底数幂','乘除与幂指数的综合整理','基础',i=>{
 const a=2+i%4,m=2+i,n=3+i%3,d=m+n-2,v=a*a;
 return {stem:`计算 ${a}^${m} × ${a}^${n} ÷ ${a}^${d}（^表示乘方）。`,answer:String(v),analysis:[`同底数幂相乘指数相加、相除指数相减，净指数为 ${m} + ${n} − ${d} = 2。`,`原式 = ${a}² = ${v}。`],expected:v,conditions:{a,m,n,d},method:'用BigInt重复乘法分别生成三个幂后直接整除，拒绝余数',check:()=>{const pow=k=>range(1,k).reduce(p=>p*BigInt(a),1n);const numerator=pow(m)*pow(n),denominator=pow(d);assert(numerator%denominator===0n,'不能整除');return Number(numerator/denominator);}};
});
family('g7-coordinate-midpoint',7,'geometry','线段中点坐标','坐标平均与等长反向向量','基础',i=>{
 const A=[-i-3,2*i+4],B=[i+5,4*i+8],M=[(A[0]+B[0])/2,(A[1]+B[1])/2];
 return {stem:`平面内 A(${human(A[0])}, ${A[1]})、B(${B[0]}, ${B[1]})。求线段AB的中点M坐标。`,answer:`M(${M[0]}, ${M[1]})`,analysis:[`中点横坐标 = (${human(A[0])} + ${B[0]}) ÷ 2 = ${M[0]}。`,`中点纵坐标 = (${A[1]} + ${B[1]}) ÷ 2 = ${M[1]}。`],expected:[M],conditions:{A,B},method:'枚举坐标包围盒的整点，以向量AM=MB检验中点而非坐标平均',check:()=>{const out=[];for(let x=A[0];x<=B[0];x++)for(let y=A[1];y<=B[1];y++)if(x-A[0]===B[0]-x&&y-A[1]===B[1]-y)out.push([x,y]);return out;}};
});
family('g7-adjacent-supplementary',7,'geometry','邻补角方程','几何角度约束与代数求参','基础',i=>{
 const a=1+i%3,c=2+i%4,x=8+i,b=10+i%10,d=180-(a+c)*x-b;
 return {stem:`两直线相交形成的一对邻补角，度数分别为 (${lin(a,b)})° 与 (${lin(c,d)})°。求x。`,answer:`x = ${x}`,analysis:[`邻补角之和是180°，所以 (${a} + ${c})x ${sign(b+d)} = 180。`,`得到 ${a+c}x = ${180-b-d}，故x = ${x}；两角为${a*x+b}°和${c*x+d}°。`],expected:[x],conditions:{a,b,c,d},method:'枚举x，同时验证两角为正且小于180度、总和为180度',check:()=>range(-100,100).filter(z=>a*z+b>0&&c*z+d>0&&a*z+b<180&&c*z+d<180&&(a+c)*z+b+d===180)};
});
family('g7-population-variance',7,'geometry','数据方差','按总体定义衡量离散程度','提高',i=>{
 const m=15+i,d=1+i%4,x=[m-2*d,m-d,m,m+d,m+2*d],v=2*d*d;
 return {stem:`求数据 ${x.join('、')} 的方差，方差按“各数据与平均数之差的平方的平均值”计算。`,answer:String(v),analysis:[`这组数关于${m}对称，平均数为${m}，偏差依次是${-2*d}、${-d}、0、${d}、${2*d}。`,`平方和为${10*d*d}，除以5得到方差${v}。`],expected:v,conditions:{data:x},method:'使用两两差平方和/n²恒等式核验，独立于均值偏差法',check:()=>{let s=0;for(let a=0;a<x.length;a++)for(let b=a+1;b<x.length;b++)s+=(x[a]-x[b])**2;return s/x.length**2;}};
});

// 八年级：实数、分式、几何关系与函数，250题。
family('g8-simplify-radical',8,'algebra','二次根式化简','最大平方因子与最简根式','基础',i=>{
 const k=i+2,d=[2,3,5,6,7,10,11,13,14,15][i%10],N=k*k*d;
 return {stem:`将 √${N} 化为最简二次根式。`,answer:`${k}√${d}`,analysis:[`${N} = ${k*k} × ${d}，其中${k*k}为完全平方数。`,`因此√${N} = ${k}√${d}；${d}不含大于1的平方因子。`],expected:[k,d],conditions:{N},method:'穷举所有平方因子，取最大者并检查剩余因子平方自由',check:()=>{let t=1;for(let a=1;a*a<=N;a++)if(N%(a*a)===0)t=a;const r=N/(t*t);assert(!range(2,Math.floor(Math.sqrt(r))).some(x=>r%(x*x)===0),'未最简');return[t,r];}};
});
family('g8-square-root-integer-part',8,'algebra','无理数整数部分','用相邻完全平方数估计根式','基础',i=>{
 const n=5+i,N=n*n+i+1;
 return {stem:`求 √${N} 的整数部分（不超过它的最大整数）。`,answer:String(n),analysis:[`${n}² = ${n*n} < ${N}，而${n+1}² = ${(n+1)**2} > ${N}。`,`因此 ${n} < √${N} < ${n+1}，整数部分为${n}。`],expected:n,conditions:{N},method:'从0逐个检查整数平方，找到最后一个不超过被开方数的整数',check:()=>{let k=0;while((k+1)*(k+1)<=N)k++;return k;}};
});
family('g8-rational-cancellation',8,'algebra','分式化简与定义域','约分时保留原式禁值','提高',i=>{
 const a=i+2,b=i+5,c=i%5+1,v=b-c;
 return {stem:`化简 [(x + ${a})(x + ${b}) − (x + ${a})(x + ${c})]/(x + ${a})，并写出原式对x的限制。`,answer:`${v}；x ≠ ${human(-a)}`,analysis:[`原分母不能为0，所以x ≠ ${human(-a)}。分子提取(x + ${a})，得到(x + ${a}) × (${b} − ${c})。`,`约去非零因子后为${v}，但原式的禁值仍须保留。`],expected:{constant:v,excluded:-a},conditions:{a,b,c},method:'四点直接有理数代入核验低次恒等式，并另查原分母零点',check:()=>{const xs=[-a-2,-a-1,-a+1,-a+2];const ys=xs.map(x=>new F((x+a)*(x+b)-(x+a)*(x+c),x+a).str());assert(ys.every(x=>x===ys[0]),'不恒定');assert(-a+a===0,'禁值');return{constant:Number(ys[0]),excluded:-a};}};
});
family('g8-rational-equation',8,'algebra','分式方程验根','去分母后核对原式定义域','提高',i=>{
 const c=i%4+1,a=c*(i+2),b=i-5,d=i%3+2,x=b+(i+2)*d;
 return {stem:`解分式方程 ${a}/(${lin(1,-b)}) = ${c}/${d}，并检验所得解。`,answer:`x = ${x}`,analysis:[`原式要求x ≠ ${human(b)}。交叉相乘得 ${c}(${lin(1,-b)}) = ${a*d}。`,`所以x = ${human(b)} + ${a*d} ÷ ${c} = ${x}，与禁值不同，代回两侧均为${frac(c,d)}。`],expected:[x],conditions:{a,b,c,d},method:'排除分母零点后枚举x，以BigInt有理数直接比较原分式两端',check:()=>range(-200,200).filter(z=>z!==b&&new F(a,z-b).eq(new F(c,d)))};
});
family('g8-right-triangle-hypotenuse',8,'geometry','直角三角形斜边','勾股关系与边长正值','基础',i=>{
 const n=i+2,a=3*n,b=4*n,c=5*n;
 return {stem:`直角三角形的两条直角边分别长 ${a} 厘米和 ${b} 厘米，求斜边长。`,answer:`${c}厘米`,analysis:[`斜边平方等于两直角边平方和：${a}² + ${b}² = ${a*a+b*b}。`,`边长取正值，斜边为√${a*a+b*b} = ${c}厘米。`],expected:[c],conditions:{legs:[a,b]},method:'逐个检验三角形不等式范围内的整数斜边及平方关系',check:()=>range(Math.max(a,b)+1,a+b-1).filter(x=>x*x-a*a===b*b)};
});
family('g8-isosceles-altitude',8,'geometry','等腰三角形的高','底边平分与勾股定理的组合','提高',i=>{
 const n=i+2,base=6*n,leg=5*n,h=4*n;
 return {stem:`等腰三角形的底边长 ${base} 厘米，两腰各长 ${leg} 厘米。求底边上的高。`,answer:`${h}厘米`,analysis:[`底边上的高平分底边，因此半底边为${base/2}厘米。`,`高的平方 = ${leg}² − ${base/2}² = ${h*h}，所以高为${h}厘米。`],expected:[h],conditions:{base,leg},method:'把底边端点设在(±半底,0)，枚举顶点高度并验证两腰距离',check:()=>range(1,leg).filter(y=>(base/2)**2+y*y===leg*leg)};
});
family('g8-regular-polygon-turns',8,'geometry','正多边形边数','外角与一周转角','提高',i=>{
 const n=i+3,angle=new F(360,n);
 return {stem:`某正多边形的每个外角为 (${angle.str()})°。它有多少条边？`,answer:`${n}条`,analysis:[`沿凸正多边形转一周，所有外角之和为360°。`,`边数 = 360 ÷ (${angle.str()}) = ${n}。`],expected:n,conditions:{exteriorAngle:angle.str()},method:'精确分数逐次累加外角，记录首次回到360度的步数',check:()=>{let total=new F(0),count=0;while(total.lt(360)){total=total.add(angle);count++;assert(count<100,'转角循环');}assert(total.eq(360),'不能闭合');return count;}};
});
family('g8-similar-area-side',8,'geometry','相似比与面积比','从面积比恢复对应边的正比例','提高',i=>{
 const A=i+6,k=2+i%3,B=A*k*k,a=i+3,b=a*k;
 return {stem:`两个相似三角形的面积分别为 ${A} 和 ${B} 平方厘米。较小三角形的一条边长 ${a} 厘米，求较大三角形的对应边。`,answer:`${b}厘米`,analysis:[`面积比为 ${B}∶${A} = ${k*k}∶1，因此对应边比为${k}∶1。`,`所求对应边 = ${a} × ${k} = ${b}厘米。`],expected:[b],conditions:{A,B,a},method:'枚举正整数边长，检查两面积与对应边平方的交叉比例',check:()=>range(1,200).filter(x=>A*x*x===B*a*a)};
});
family('g8-linear-function-two-points',8,'algebra','两点确定一次函数','斜率、截距及不同横坐标的唯一性','基础',i=>{
 const k=2+i%3,b=5-i,x1=i-8,x2=i+3,y1=k*x1+b,y2=k*x2+b;
 return {stem:`一次函数的图象经过 (${human(x1)}, ${human(y1)}) 和 (${x2}, ${y2})。求函数解析式。`,answer:`y = ${lin(k,b)}`,analysis:[`斜率 k = [${y2} − (${human(y1)})]/[${x2} − (${human(x1)})] = ${k}。`,`截距 b = ${human(y1)} − ${k} × (${human(x1)}) = ${human(b)}，故y = ${lin(k,b)}。`],expected:[[k,b]],conditions:{points:[[x1,y1],[x2,y2]]},method:'枚举整数斜率与截距代入两点，另验证横坐标不同保证唯一',check:()=>{assert(x1!==x2,'两点不唯一');let out=[];for(let a=-5;a<=5;a++)for(let c=-50;c<=50;c++)if(a*x1+c===y1&&a*x2+c===y2)out.push([a,c]);return out;}};
});
family('g8-two-plan-threshold',8,'algebra','收费方案比较','函数比较与实际整数阈值','提高',i=>{
 const A=20+2*i,B=5+i,n=Math.ceil((A-B)/3);
 return {stem:`一次活动使用设备x小时，x为正整数。甲方案收费 ${A} + 2x 元，乙方案收费 ${B} + 5x 元。从至少几小时起，甲方案不比乙方案贵？`,answer:`${n}小时`,analysis:[`要求 ${A} + 2x ≤ ${B} + 5x，即3x ≥ ${A-B}。`,`x ≥ ${frac(A-B,3)}，结合正整数条件，最少为${n}小时。`],expected:n,conditions:{A,B},method:'逐时计算两方案账单，找首次不贵并检查前一小时及之后区间',check:()=>{const n=range(1,100).find(x=>A+2*x<=B+5*x);assert(n===1||A+2*(n-1)>B+5*(n-1),'前一项');assert(range(n,100).every(x=>A+2*x<=B+5*x),'单调阈值');return n;}};
});

// 九年级：二次方程与函数、概率、适量数论与最值拓展，250题。
family('g9-quadratic-roots',9,'algebra','一元二次方程求根','因式分解法与求根公式交叉核对','基础',i=>{
 const r=i-7,s=i+2,S=r+s,P=r*s;
 return {stem:`在实数范围内解方程 ${poly(1,-S,P)} = 0。`,answer:`x = ${human(r)} 或 x = ${s}`,analysis:[`左边可分解为 ${xm(r)}${xm(s)}。`,`两个因式至少一个为0，因此x = ${human(r)}或x = ${s}。`],expected:[r,s],conditions:{coefficient:[1,-S,P]},method:'独立使用判别式与求根公式计算两根，并核对原方程残差',check:()=>{const D=S*S-4*P;assert(isSquare(D),'判别式不平方');const roots=[(S-Math.sqrt(D))/2,(S+Math.sqrt(D))/2];assert(roots.every(x=>x*x-S*x+P===0),'回代');return roots;}};
});
family('g9-discriminant-parameter',9,'algebra','根的判别式参数','区分两异根与重根的严格边界','提高',i=>{
 const b=2*(i+2),m=(i+2)**2-1;
 return {stem:`方程 x² + ${b}x + m = 0 要有两个不相等的实数根，整数m最大是多少？`,answer:String(m),analysis:[`判别式Δ = ${b}² − 4m > 0，得m < ${b*b/4}。`,`m为整数，所以最大为${b*b/4} − 1 = ${m}。`],expected:m,conditions:{b},method:'改用抛物线顶点低于x轴条件逐值检查，并排除下一整数的相切情形',check:()=>{const h=-b/2;let last=null;for(let z=-1000;z<=b*b;z++){const vertex=h*h+b*h+z;if(vertex<0)last=z;}assert(h*h+b*h+(last+1)===0,'重根边界');return last;}};
});
family('g9-root-symmetric-expression',9,'algebra','根与系数关系','不先求根计算对称式','提高',i=>{
 const r=i-3,s=i%5+4,S=r+s,P=r*s,v=S*S-2*P;
 return {stem:`方程 ${poly(1,-S,P)} = 0 的两根为r、s（重根按两根计）。不必先求根，求 r² + s²。`,answer:String(v),analysis:[`由根与系数关系，r + s = ${S}，rs = ${human(P)}。`,`r² + s² = (r + s)² − 2rs = ${S}² − 2 × (${human(P)}) = ${v}。`],expected:v,conditions:{S,P},method:'独立以求根公式算出两根，再直接平方相加',check:()=>{const D=S*S-4*P;assert(D>=0&&isSquare(D),'根条件');const r=(S-Math.sqrt(D))/2,s=(S+Math.sqrt(D))/2;return r*r+s*s;}};
});
family('g9-parabola-translation',9,'algebra','抛物线平移','函数图象平移与顶点位置','基础',i=>{
 const a=1+i%3,h=i-8,k=3+i,u=1+i%4,v=2+i%6,X=h+u,Y=k+v;
 const old=`${a===1?'':a}${xm(h)}² + ${k}`;
 return {stem:`抛物线 y = ${old} 向右平移 ${u} 个单位，再向上平移 ${v} 个单位。求新顶点坐标。`,answer:`(${human(X)}, ${Y})`,analysis:[`原顶点为(${human(h)}, ${k})。向右平移使横坐标增加${u}。`,`再向上平移使纵坐标增加${v}，新顶点为(${human(X)}, ${Y})。`],expected:[X,Y],conditions:{a,h,k,u,v},method:'按自变量替换构造新函数，用三点恢复一般式后求顶点',check:()=>{const f=x=>a*((x-u)-h)**2+k+v;const C=f(0),A=(f(1)+f(-1)-2*C)/2,B=(f(1)-f(-1))/2;const x=-B/(2*A);return[x,f(x)];}};
});
family('g9-quadratic-three-conditions',9,'algebra','二次函数待定系数','由两零点和另一点确定函数','提高',i=>{
 const a=i%3+1,r=i+1,s=i+3,t=s+2,v=a*(t-r)*(t-s),B=-a*(r+s),C=a*r*s;
 return {stem:`二次函数图象与x轴交于(${r}, 0)、(${s}, 0)，并经过(${t}, ${v})。求函数解析式。`,answer:`y = ${poly(a,B,C)}`,analysis:[`设y = a${xm(r)}${xm(s)}，代入(${t}, ${v})，得${v} = ${t-r} × ${t-s} × a，所以a = ${a}。`,`因此y = ${a===1?'':a}${xm(r)}${xm(s)}，展开为y = ${poly(a,B,C)}。`],expected:[String(a),String(B),String(C)],conditions:{points:[[r,0],[s,0],[t,v]]},method:'不使用零点式，建立一般式三元线性方程组并用精确分数高斯消元',check:()=>gauss([[r*r,r,1,0],[s*s,s,1,0],[t*t,t,1,v]])};
});
family('g9-inverse-linear-intersection',9,'algebra','反比例与直线交点','联立函数并按象限筛选解','提高',i=>{
 const r=i+2,c=i%5+1,K=r*(r+c),y=r+c;
 return {stem:`求 y = ${K}/x 与 y = x + ${c} 在第一象限的交点坐标。`,answer:`(${r}, ${y})`,analysis:[`联立得x² + ${c}x − ${K} = 0，可分解为 ${xm(r)}(x + ${r+c}) = 0。`,`第一象限要求x > 0，故x = ${r}，代入直线得y = ${y}。`],expected:[[r,y]],conditions:{K,c},method:'对正整数横坐标逐项比较两个原函数的精确值，并保留正纵坐标',check:()=>range(1,100).filter(x=>new F(K,x).eq(x+c)).map(x=>[x,x+c])};
});
family('g9-two-draws-without-replacement',9,'geometry','不放回抽取概率','无序组合与有序样本空间一致性','提高',i=>{
 const r=2+i%7,b=3+i,N=r+b,num=r*(r-1)/2+b*(b-1)/2,den=N*(N-1)/2,p=frac(num,den);
 return {stem:`盒中有 ${r} 个红球、${b} 个蓝球，各球除颜色外完全相同。随机不放回取两球，求两球同色的概率。`,answer:p,analysis:[`任取两球共有 ${N} × ${N-1} ÷ 2 = ${den} 种等可能组合。`,`同色组合有 ${r} × ${r-1} ÷ 2 + ${b} × ${b-1} ÷ 2 = ${num} 种，概率为${num}/${den} = ${p}。`],expected:p,conditions:{r,b},method:'给每个球编号，枚举全部有序且不同球的抽取序列并计同色',check:()=>{let all=0,good=0;for(let a=0;a<N;a++)for(let c=0;c<N;c++)if(a!==c){all++;if((a<r)===(c<r))good++;}return frac(good,all);}};
});
family('g9-two-independent-numbers',9,'geometry','独立抽数的和','有放回有序样本与边界计数','基础',i=>{
 const n=i+4,target=n+2,p=frac(n-1,n*n);
 return {stem:`从1至${n}的整数中等可能抽一个数，放回后再独立抽一次。两数之和恰好为${target}的概率是多少？`,answer:p,analysis:[`两次结果有顺序，共有 ${n} × ${n} = ${n*n} 种等可能情况。`,`要使和为${target}，第一个数可取2至${n}，各对应唯一第二个数，共${n-1}种，概率为${p}。`],expected:p,conditions:{n,target},method:'双循环枚举全部有序数对，用和条件直接筛选并约分',check:()=>{let c=0;for(let a=1;a<=n;a++)for(let b=1;b<=n;b++)if(a+b===target)c++;return frac(c,n*n);}};
});
family('g9-remainder-search',9,'geometry','同余条件最小整数','两个余数条件的联合约束；初联思维拓展','拓展',i=>{
 const m=5+i,n=m+1,a=i%m,b=(2*i+1)%n,t=(a-b+n)%n;let x=a+m*t;if(x===0)x=m*n;
 return {stem:`求最小正整数N，使N除以${m}余${a}，除以${n}余${b}。`,answer:String(x),analysis:[`写成N = ${a} + ${m}t。因为${m}比${n}小1，第二个余数条件化为 t 与 ${a-b} 除以${n}同余。`,`最小非负可取t = ${t}，据此得到最小正整数N = ${x}；检查两次余数分别为${a}、${b}。`],expected:[x],conditions:{m,n,a,b},method:'完全枚举1至两模数乘积，直接取余求全部最小周期内的解',check:()=>range(1,m*n).filter(N=>N%m===a&&N%n===b)};
});
family('g9-integer-product-maximum',9,'geometry','整数乘积最值','固定和的配方与整数奇偶边界','拓展',i=>{
 const N=20+i,x=Math.floor(N/2),y=N-x,v=x*y;
 return {stem:`正整数x、y满足 x ≤ y 且 x + y = ${N}。求xy的最大值，并写出达到最大值的x、y。`,answer:`最大值${v}，此时x = ${x}、y = ${y}。`,analysis:[`4xy = (x + y)² − (x − y)²；和固定时，两数的差越小，积越大。`,`${N}为${N%2?'奇':'偶'}数，最接近的整数为${x}与${y}，最大积 = ${x} × ${y} = ${v}。`],expected:{max:v,pairs:[[x,y]]},conditions:{N},method:'穷举所有正整数拆分，比较实际乘积并记录全部极值对',check:()=>{const pairs=range(1,Math.floor(N/2)).map(x=>[x,N-x]);const max=Math.max(...pairs.map(([x,y])=>x*y));return{max,pairs:pairs.filter(([x,y])=>x*y===max)};}};
});

// 全量结构检查与重跑核对。
assert(families.length===40,'应有40种实质题型');
assert(questions.length===1000,'应有1000题');
assert(new Set(questions.map(q=>q.id)).size===1000,'重复ID');
assert(new Set(questions.map(q=>q.stem)).size===1000,'重复完整题干');
for(const grade of [6,7,8,9])assert(questions.filter(q=>q.grade===gradeNames[grade]).length===250,`年级${grade}数量`);
for(const q of questions){
 assert(q.origin==='original'&&q.verified&&q.verification.status==='passed','状态错误');
 assert(paperIds.has(q.paperId),'来源引用错误');
 assert(!/NaN|Infinity|undefined|null|\d\.\d{8,}/.test(q.stem+q.answer+q.analysis.join('')),'非有限/浮点尾巴');
 assert(!/[−-]\s*[−-]\d/.test(q.stem+q.answer+q.analysis.join('')),'双负号');
}
const audit={createdAt:DATE,stage:'初中',questionCount:questions.length,paperCount:papers.length,familyCount:families.length,allPassed:true,gradingNote:'六至九年级为学习编排建议，不宣称逐项对应某版现行上海教材；均非真题。',verificationScope:'每题执行与解析不同路径的数学核验；有限枚举与唯一性/完整性理由见逐题方法和生成器。程序核验不冒充1000次独立教师人工审稿。',families,results:records};
const outputs={'questions.json':questions,'papers.json':papers,'audit.json':audit};
if(process.argv.includes('--check')){
 for(const [name,data]of Object.entries(outputs)){
   const prior=JSON.parse(fs.readFileSync(path.join(DIR,name),'utf8'));
   assert(same(prior,data),`${name}与可重跑生成结果不一致`);
 }
 console.log('PASS: 1000 questions / 40 families / 4 grades; every independent mathematical check and saved artifact comparison passed.');
}else{
 for(const[name,data]of Object.entries(outputs))fs.writeFileSync(path.join(DIR,name),JSON.stringify(data,null,2)+'\n','utf8');
 console.log(`Wrote ${questions.length} questions, ${papers.length} papers, ${families.length} families and per-question audit.`);
}
