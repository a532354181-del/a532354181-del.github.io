/* Independent, final-text verification. This file never imports generate.cjs or audit params. */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const ROOT=__dirname,DAY='2026-12-09';
const questions=JSON.parse(fs.readFileSync(path.join(ROOT,'questions.json'),'utf8'));
const normalize=x=>String(x).replace(/−/g,'-').replace(/\s+/g,'');
const sum=a=>a.reduce((s,x)=>s+x,0),seq=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,j)=>a+j);
const g=(a,b)=>b?g(b,a%b):a<0n?-a:a;
function R(n,d=1n){n=BigInt(n);d=BigInt(d);assert(d!==0n);if(d<0n){n=-n;d=-d;}const x=g(n,d);return[n/x,d/x];}
const plus=(a,b)=>R(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const minus=(a,b)=>R(a[0]*b[1]-b[0]*a[1],a[1]*b[1]);
const times=(a,b)=>R(a[0]*b[0],a[1]*b[1]);
const divide=(a,b)=>R(a[0]*b[1],a[1]*b[0]);
const textR=a=>a[1]===1n?String(a[0]):`${a[0]}/${a[1]}`;
const signed=n=>n<0?` - ${-n}`:` + ${n}`;
const set=a=>`{${a.join(', ')}}`;
function match(s,re){const m=s.match(re);assert(m,'Unparsed final stem: '+s);return m.slice(1);}
const numbers=(s,re)=>match(s,re).map(Number);
const numList=s=>s.split(/[,、]/).map(x=>Number(x.trim()));
const C=(n,k)=>{let out=1;for(let j=1;j<=k;j++)out=out*(n-j+1)/j;return out;};
const norm=v=>sum(v.map(x=>x*x));
const dot=(a,b)=>sum(a.map((x,j)=>x*b[j]));
const vecsub=(a,b)=>a.map((x,j)=>x-b[j]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function subsets(n,k,fn){let total=0,accepted=0;function walk(start,xs){if(xs.length===k){total++;if(fn(xs))accepted++;return;}for(let j=start;j<n;j++)walk(j+1,xs.concat(j));}walk(0,[]);return{total,accepted};}
function permutations(n,fn){let count=0,total=0;function walk(xs,rest){if(!rest.length){total++;if(fn(xs))count++;return;}rest.forEach((x,j)=>walk(xs.concat(x),rest.filter((_,k)=>j!==k)));}walk([],seq(1,n));return{total,count};}
function polyMul(a,b){const c=Array(a.length+b.length-1).fill(0);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)c[i+j]+=a[i]*b[j];return c;}
function solve(q){const s=q.stem.replace(/−/g,'-');let expected,method,evidence={};
switch(q.family){
case'h1-set-intersection':{const [aa,bb]=match(s,/^A = \{([^}]+)\}，B = \{([^}]+)\}。求A ∩ B。$/),A=numList(aa),B=numList(bb),u=[...new Set(A.concat(B))];expected=set(u.filter(x=>A.includes(x)&&B.includes(x)).sort((a,b)=>a-b));method='从最终列举集合逐元素重算交集';evidence={A,B};break;}
case'h1-set-complement':{const[n,d]=numbers(s,/^全集U为1至(\d+)的所有整数，A由其中能被(\d+)整除的数组成。求A在U中的补集。$/);const xs=[];for(let x=1;x<=n;x++){let rem=x;while(rem>=d)rem-=d;if(rem!==0)xs.push(x);}expected=set(xs);method='从题干上界与除数逐数作余数判定';break;}
case'h1-set-parameter':{const[raw]=match(s,/^整数k满足 \{k, k \+ 1\} ⊆ \{([^}]+)\}。求k的全部可能值。$/),U=numList(raw);expected=set(U.filter(x=>U.includes(x+1)));method='从最终全集枚举k并核验k+1的成员关系';evidence={domain:U};break;}
case'h1-logic-divisibility':{const[N,a,b]=numbers(s,/^x是1至(\d+)的整数。命题p为“(\d+)整除x”，命题q为“(\d+)整除x”。p是q的哪一种条件？$/),P=seq(1,N).filter(x=>x%a===0),Q=seq(1,N).filter(x=>x%b===0),pq=P.every(x=>Q.includes(x)),qp=Q.every(x=>P.includes(x));expected=pq?(qp?'充要条件':'充分不必要条件'):(qp?'必要不充分条件':'既不充分也不必要条件');method='最终有限论域完整枚举两个命题的真值集';evidence={P,Q};break;}
case'h1-domain-radical':{const[a,b]=numbers(s,/^实函数 f\(x\) = √\(x - \((-?\d+)\)\) \/ \(x - \((-?\d+)\)\)。写出定义域。$/);assert(b>a);expected=`[${a}, ${b}) ∪ (${b}, +∞)`;method='读取根号边界与分母零点，分别求非负和非零约束的交集';evidence={radicandLowerBound:a,excludedPoint:b};break;}
case'h1-quadratic-inequality':{const[u,v]=numbers(s,/^在实数范围解不等式 \(x - \((-?\d+)\)\)\(x - \((-?\d+)\)\) < 0。$/),a=Math.min(u,v),b=Math.max(u,v);assert(a<b);expected=`(${a}, ${b})`;method='提取两个一次因子零点，按异号条件解严格不等式';break;}
case'h1-repeated-root':{const[b]=numbers(s,/^关于x的方程 x² - (\d+)x \+ b = 0 恰有一个实数解。求实数b。$/);expected=textR(R(b*b,4));method='从一次项系数配方，平方项常数为唯一实根临界值';break;}
case'h1-quadratic-cost':{const[b,c,Rt]=numbers(s,/^某模型的成本 C\(x\) = x² - (\d+)x \+ (\d+)，其中实数x ∈ \[0, (\d+)\]。求最低成本及取得时的x。$/),x=Math.max(0,Math.min(Rt,b/2)),v=x*x-b*x+c;expected=`最低成本${v}，x = ${x}。`;method='由最终二次式求驻点并与闭区间端点比较';evidence={candidates:[0,x,Rt].map(t=>[t,t*t-b*t+c])};break;}
case'h1-piecewise-billing':{const[t,b,r,x]=numbers(s,/^某配送服务：前(\d+)千米共(\d+)元，超出部分每千米(\d+)元，不足1千米按实际里程比例收费。配送(\d+)千米应付多少元？$/);let cost=b;for(let km=t;km<x;km++)cost+=r;expected=`${cost}元`;method='解析实际里程，按每个超额千米逐段累计';break;}
case'h1-distance-interval':{const[a,r]=numbers(s,/^数轴上点x到点(-?\d+)的距离不超过(\d+)。用区间表示所有可能的实数x。$/);assert(r>=0);expected=`[${a-r}, ${a+r}]`;method='读取中心和距离上界，分别求左侧和右侧闭边界';break;}
case'h1-exponential-equation':{const[a,b]=numbers(s,/^解实数方程 2\^\(x - \((-?\d+)\)\) = 8\^(\d+)。$/);let target=8**b,exponent=0;while(target>1){assert(target%2===0);target/=2;exponent++;}expected=`x = ${a+exponent}`;method='对右端整数连续除2求幂指数，再解线性方程；单调性排除别根';evidence={binaryExponent:exponent};break;}
case'h1-log-domain':{const[a,b]=numbers(s,/^函数 f\(x\) = log₂\(x - \((-?\d+)\)\) \+ log₂\((-?\d+) - x\)。求实数定义域。$/);assert(a<b);expected=`(${a}, ${b})`;method='最终两真数严格为正的联立约束';break;}
case'h1-log-equation':{const[a,b]=numbers(s,/^解方程 log₂\(x - (\d+)\) = (\d+)。$/);let value=1;for(let i=0;i<b;i++)value+=value;expected=`x = ${a+value}`;method='由最终对数定义重复倍增构造真数，核对正值定义域';break;}
case'h1-growth-model':{const[a,r,n]=numbers(s,/^某培养模型初始有(\d+)个单位，每轮结束数量变为上一轮的(\d+)倍。经过(\d+)轮后的数量是多少？$/);let v=a;const xs=[v];for(let k=0;k<n;k++){let next=0;for(let j=0;j<r;j++)next+=v;v=next;xs.push(v);}expected=String(v);method='从最终初始数量和每轮倍数逐轮模拟';evidence={trajectory:xs};break;}
case'h1-sine-range':{const[a,sign,b]=match(s,/^x取全体实数。求函数 y = (\d+)sin x ([+-]) (\d+) 的值域。$/),A=+a,B=(sign==='-'?-1:1)*b;expected=`[${B-Math.abs(A)}, ${B+Math.abs(A)}]`;method='根据正弦单位圆纵坐标的全体值及可达端点重求值域';break;}
case'h1-double-angle':{const[a,b]=numbers(s,/^α为锐角，sin α = (\d+)\/(\d+)。求cos\(2α\)。$/);assert(0<a&&a<b);expected=textR(R(b*b-2*a*a,b*b));method='从最终正弦有理值按cos²α−sin²α计算精确分数';break;}
case'h1-trig-zero-count':{const[k]=numbers(s,/^在闭区间\[0, π\]上，方程 sin\((\d+)x\) = 0 有多少个不同实数解？$/);let count=0;for(let m=-1;m<=k+1;m++)if(0<=m/k&&m/k<=1)count++;expected=String(count);method='枚举最终区间内所有π的有理倍数根，含两个端点';break;}
case'h1-triangle-area':{const[a,b,c]=numbers(s,/^三角形的三条边长分别为(\d+)、(\d+)、(\d+)。求面积。$/),p=(a+b+c)/2,sq=p*(p-a)*(p-b)*(p-c);assert(sq>0);const area=Math.sqrt(sq);assert(area*area===sq);expected=String(area);method='从最终三边用海伦公式独立重解并检验非退化';break;}
case'h2-vector-dot':{const[a,b,c,d]=numbers(s,/^平面向量a = \((-?\d+), (-?\d+)\)，b = \((-?\d+), (-?\d+)\)。求a·b。$/);expected=String((norm([a+c,b+d])-norm([a,b])-norm([c,d]))/2);method='从最终坐标用模平方的极化恒等式求数量积';break;}
case'h2-vector-parallel':{const[a,b,c]=numbers(s,/^a = \((\d+), (\d+)\)，b = \((\d+), t\)。若a与b平行，求实数t。$/);assert(a!==0);expected=textR(R(b*c,a));method='从最终向量的二阶行列式为零解线性参数';break;}
case'h2-vector-perpendicular':{const[a,b,c]=numbers(s,/^a = \((\d+), (\d+)\)，b = \((\d+), t\)。若a ⊥ b，求实数t。$/);assert(b!==0);expected=`t = ${textR(R(-a*c,b))}`;method='从最终向量数量积为零求唯一参数';break;}
case'h2-line-two-points':{const[x1,y1,x2,y2]=numbers(s,/^求经过P\((-?\d+), (-?\d+)\)和Q\((-?\d+), (-?\d+)\)的直线方程，写成y = kx \+ b的形式。$/);assert(x1!==x2);const k=(y2-y1)/(x2-x1),b=y1-k*x1;expected=`y = ${k}x${signed(b)}`;method='只用最终两点重建直线，并代入两点核对';assert(k*x2+b===y2);break;}
case'h2-point-line-distance':{const[a,b,c]=numbers(s,/^求原点到直线(\d+)x \+ (\d+)y \+ (\d+) = 0的距离。$/),den=a*a+b*b;const foot=[-a*c/den,-b*c/den];expected=String(Math.sqrt(norm(foot)));method='由最终直线求法线与直线交点（垂足），再求原点到垂足长度';evidence={foot};break;}
case'h2-circle-intersections':{const[h,k,r2,x]=numbers(s,/^圆\(x - \((-?\d+)\)\)² \+ \(y - (\d+)\)² = (\d+)，直线x = (-?\d+)。两者有多少个公共点？$/),d=r2-(x-h)**2;expected=String(d<0?0:d===0?1:2);method='把最终直线代入圆，按剩余平方项的正零负计根';evidence={remainingSquare:d,centerY:k};break;}
case'h2-circle-tangent':{const[r2,x,y]=numbers(s,/^圆x² \+ y² = (\d+)，P\((\d+), (\d+)\)在圆上。求P处切线方程。$/);assert(x*x+y*y===r2);const divisor=Number(g(BigInt(x),BigInt(y))),a=x/divisor,b=y/divisor,c=r2/divisor;expected=`${a}x + ${b}y = ${c}`;method='最终点到圆心的半径作法向量，约分切线方程并核对圆上条件';break;}
case'h2-ellipse-focal-distance':{const[a2,b2]=numbers(s,/^求椭圆x²\/(\d+) \+ y²\/(\d+) = 1的两个焦点之间的距离。$/);assert(a2>b2&&b2>0);const c=Math.sqrt(a2-b2);assert(c*c===a2-b2);expected=String(2*c);method='从最终标准式辨认长短轴，解焦点到短轴顶点距离关系';break;}
case'h2-hyperbola-asymptote':{const[a2,b2]=numbers(s,/^双曲线x²\/(\d+) - y²\/(\d+) = 1。求两条渐近线方程。$/),a=Math.sqrt(a2),b=Math.sqrt(b2);assert(a*a===a2&&b*b===b2&&a>0&&b>0);expected=`y = ±(${textR(R(b,a))})x`;method='从最终二次齐次部分解两个方向斜率';break;}
case'h2-parabola-focus':{const[c]=numbers(s,/^抛物线y² = (\d+)x。求焦点坐标和准线方程。$/);const p=c/4;expected=`焦点(${p}, 0)，准线x = -${p}。`;method='令焦点到曲线点距离等于到准线距离，比较一次系数';break;}
case'h2-sphere-volume':{const[r]=numbers(s,/^球的半径为(\d+)，求体积，保留π。$/);expected=`${textR(R(4n*BigInt(r)**3n,3))}π`;method='从最终半径计算精确体积系数，以BigInt分数保留π';break;}
case'h2-midpoint-plane-proof':{const[x,y,z]=numbers(s,/^空间中A\(0,0,0\)、B\((\d+),0,0\)、C\(0,(\d+),0\)、D\(0,0,(\d+)\)。E、F、G依次为AB、AC、AD中点。证明平面EFG ∥ 平面BCD。$/),B=[x,0,0],C=[0,y,0],D=[0,0,z],E=B.map(v=>v/2),F=C.map(v=>v/2),G=D.map(v=>v/2),n1=cross(vecsub(F,E),vecsub(G,E)),n2=cross(vecsub(C,B),vecsub(D,B));assert(norm(n1)>0&&norm(cross(n1,n2))===0&&dot(n1,vecsub(B,E))!==0);expected='平面EFG ∥ 平面BCD。';method='从最终空间坐标重求两平面法向量，证实不退化、平行且不重合';evidence={normalEFG:n1,normalBCD:n2};break;}
case'h2-arithmetic-recovery':{const[a2,a5,n]=numbers(s,/^等差数列满足a₂ = (-?\d+)、a₅ = (-?\d+)。求前(\d+)项和。$/),d=(a5-a2)/3;let value=a2-d,total=0;const terms=[];for(let i=0;i<n;i++){terms.push(value);total+=value;value+=d;}assert(terms[1]===a2&&terms[4]===a5);expected=String(total);method='从最终两项求公差后按递推逐项累加';evidence={terms};break;}
case'h2-geometric-sum':{const[a,r,n]=numbers(s,/^等比数列首项(\d+)、公比(\d+)。求前(\d+)项和。$/);let v=a,total=0;for(let i=0;i<n;i++){total+=v;v*=r;}expected=String(total);method='从最终首项与公比递推生成各项直接相加';break;}
case'h2-telescoping-sum':{const[n]=numbers(s,/^求和 Σ\(k=1至(\d+)\) 1\/\[k\(k \+ 1\)\]。$/);let v=R(0);for(let k=1;k<=n;k++)v=plus(v,R(1,k*(k+1)));expected=textR(v);method='读取求和上界，以BigInt精确分数逐项求和';break;}
case'h2-affine-recurrence':{const[a,c,n]=numbers(s,/^数列满足a₁ = (\d+)，a_\(n\+1\) = 2a_n \+ (\d+)（n ≥ 1）。求a_(\d+)。$/);let v=a;for(let k=1;k<n;k++)v=v+v+c;expected=String(v);method='只按最终递推条件逐步计算目标项';break;}
case'h3-cubic-minimum':{const[b,L]=numbers(s,/^f\(x\) = x³ - (\d+)x，x ∈ \[0, (\d+)\]。求最小值。$/),a=Math.sqrt(b/3);assert(a*a===b/3);const points=[0,L,...(0<=a&&a<=L?[a]:[])],vals=points.map(x=>x**3-b*x),v=Math.min(...vals);assert.deepEqual(polyMul(polyMul([-a,1],[-a,1]),[2*a,1]),[-v,-b,0,1]);expected=String(v);method='从最终函数求全部驻点和端点，并用非负因式系数证书复核';evidence={criticalCandidates:points,values:vals};break;}
case'h3-tangent-polynomial':{const[sign,p0,q0,t0]=match(s,/^曲线y = x² ([+-]) (\d+)x \+ (\d+)在横坐标x = (\d+)处的切线方程是什么？$/),p=(sign==='-'?-1:1)*p0,c=+q0,t=+t0,k=2*t+p,b=t*t+p*t+c-k*t;expected=`y = ${k}x${signed(b)}`;method='从最终二次式按曲线与直线相减为重根平方求切线';assert(p-k===-2*t&&c-b===t*t);break;}
case'h3-monotone-cubic-root':{const[p,qv]=numbers(s,/^求实方程x³ \+ (\d+)x = (\d+)的全部实数解，并说明唯一性。$/);assert(p>0);let root=null;for(let x=-qv;x<=qv;x++)if(x**3+p*x===qv){root=x;break;}assert(root!==null);expected=`x = ${root}（唯一）`;method='从最终系数整数搜索得候选根；导数3x²+p全实数严格正证明无其他根';evidence={root,derivativeLowerBound:p};break;}
case'h3-product-maximum-proof':{const[s0,bound]=numbers(s,/^正实数x、y满足x \+ y = (\d+)。证明xy ≤ (\d+)，并写出等号条件。$/);assert(s0*s0===4*bound);expected=`xy ≤ ${bound}；当且仅当x = y = ${s0/2}取等号。`;method='从最终定和与待证上界验证平方差恒等式，独立解等号条件';evidence={identity:`${s0*s0}−4xy=(x−y)²`,equality:s0/2};break;}
case'h3-binomial-coefficient':{const[k,a,b,n]=numbers(s,/^求\(ax \+ b\)ⁿ中x\^(\d+)的系数，其中a = (\d+)，b = (\d+)，n = (\d+)。$/);let poly=[1];for(let i=0;i<n;i++)poly=polyMul(poly,[b,a]);expected=String(poly[k]);method='从最终a、b、n反复卷积展开，读取所问幂次的系数';evidence={polynomial:poly};break;}
case'h3-adjacent-permutations':{const[n,m,a,b]=numbers(s,/^(\d+)名学生分别编号1至(\d+)，排成一排。编号(\d+)与(\d+)必须相邻，有多少种不同排法？$/);assert(n===m&&a!==b);const counts=permutations(n,xs=>Math.abs(xs.indexOf(a)-xs.indexOf(b))===1);expected=String(counts.count);method='从最终学生总数和指定编号枚举全排列筛选相邻';evidence=counts;break;}
case'h3-two-group-selection':{const[a,b,r,t]=numbers(s,/^有(\d+)名甲组成员、(\d+)名乙组成员，成员均不同。选出甲组(\d+)人和乙组(\d+)人组成无顺序小组，共几种选法？$/),counts=subsets(a+b,r+t,xs=>xs.filter(x=>x<a).length===r);expected=String(counts.accepted);method='从最终组别人数和选人配额枚举无序子集';evidence=counts;break;}
case'h3-at-least-one':{const[a,b,n]=numbers(s,/^袋中有(\d+)个红球、(\d+)个蓝球，所有球除颜色外可视为相同且每个等可能被抽中。不放回随机取(\d+)个球，至少有1个红球的概率是多少？$/),counts=subsets(a+b,n,xs=>xs.some(x=>x<a));expected=textR(R(counts.accepted,counts.total));method='给最终球群内部编号后枚举无放回样本子集，直接统计红球事件';evidence=counts;break;}
case'h3-conditional-dice':{const[n,m,k]=numbers(s,/^两个独立公平(\d+)面骰子均标1至(\d+)。已知点数和为偶数，求第一个骰子点数不超过(\d+)的条件概率。$/);assert(n===m);let total=0,hit=0;for(let a=1;a<=n;a++)for(let b=1;b<=n;b++)if((a+b)%2===0){total++;if(a<=k)hit++;}expected=textR(R(hit,total));method='从最终骰面数和阈值枚举有序点数对构造条件样本空间';evidence={total,hit};break;}
case'h3-binomial-moments':{const[n,a,b]=numbers(s,/^进行(\d+)次相互独立试验，每次成功概率为(\d+)\/(\d+)。X为成功次数，求E\(X\)与Var\(X\)。$/);let e=R(0),m2=R(0),total=R(0);for(let mask=0;mask<2**n;mask++){let k=0;for(let j=0;j<n;j++)k+=(mask>>j)&1;const w=R(BigInt(a)**BigInt(k)*BigInt(b-a)**BigInt(n-k),BigInt(b)**BigInt(n));total=plus(total,w);e=plus(e,times(R(k),w));m2=plus(m2,times(R(k*k),w));}assert.equal(textR(total),'1');const v=minus(m2,times(e,e));expected=`E(X) = ${textR(e)}，Var(X) = ${textR(v)}。`;method='从最终试验次数与概率枚举全部成败序列，BigInt精确求两阶矩';evidence={sequences:2**n,probabilityTotal:'1'};break;}
case'h3-data-variance':{const[raw]=match(s,/^数据为(-?\d+(?:、-?\d+)*)。求均值及方差（方差按各离均差平方的平均数定义）。$/),xs=numList(raw),e=R(sum(xs),xs.length);let ss=R(0);for(const x of xs){const d=minus(R(x),e);ss=plus(ss,times(d,d));}expected=`均值${textR(e)}，方差${textR(divide(ss,R(xs.length)))}。`;method='从最终数据串解析原值，按定义逐项计算离均差平方的平均数';evidence={observations:xs};break;}
case'h3-linear-regression':{const[xraw,yraw]=match(s,/^数据点的x依次为(-?\d+(?:、-?\d+)*)，对应y依次为(-?\d+(?:、-?\d+)*)。用最小二乘法拟合y = bx \+ a，求a、b。$/),xs=numList(xraw),ys=numList(yraw),n=xs.length;assert.equal(n,ys.length);const sx=sum(xs),sy=sum(ys),sxx=norm(xs),sxy=dot(xs,ys),det=n*sxx-sx*sx;assert(det>0);const b=R(n*sxy-sx*sy,det),a=divide(minus(R(sy),times(b,R(sx))),R(n));expected=`a = ${textR(a)}，b = ${textR(b)}。`;method='从最终成对数据直接解一般最小二乘二元正规方程';evidence={n,sx,sy,sxx,sxy,det};break;}
case'h3-inclusion-exclusion':{const[A,B,Cc,AB,AC,BC,T]=numbers(s,/^参加A、B、C活动的人数分别为(\d+)、(\d+)、(\d+)；两两同时参加人数AB、AC、BC分别为(\d+)、(\d+)、(\d+)（均包含三项全参加者），三项全参加(\d+)人。恰好参加一项的有多少人？$/),ab=AB-T,ac=AC-T,bc=BC-T,onlyA=A-ab-ac-T,onlyB=B-ab-bc-T,onlyC=Cc-ac-bc-T;assert([ab,ac,bc,T,onlyA,onlyB,onlyC].every(x=>x>=0));expected=String(onlyA+onlyB+onlyC);method='从最终交集计数逐层扣除三重区和双重区，再加单独区域';evidence={onlyA,onlyB,onlyC,ab,ac,bc,T};break;}
case'h3-geometric-probability':{const[L,a,r]=numbers(s,/^X在区间\[0, (\d+)\]上均匀分布。求\|X - (\d+)\| ≤ (\d+)的概率。$/);const cuts=[...new Set([0,L,a-r,a+r].filter(x=>0<=x&&x<=L))].sort((a,b)=>a-b);let len=0;for(let i=1;i<cuts.length;i++)if(Math.abs((cuts[i]+cuts[i-1])/2-a)<=r)len+=cuts[i]-cuts[i-1];expected=textR(R(len,L));method='从最终距离条件分割样本区间，逐段判定事件并累计长度';evidence={cuts,eventLength:len};break;}
case'h3-integer-transport':{const[N,ca,pa,cb,pb]=numbers(s,/^需运送(\d+)人，可租(\d+)座车（每辆(\d+)元）和(\d+)座车（每辆(\d+)元），车辆数为非负整数，允许空座。求最低租金及所有达到最低价的组合。$/);assert(ca>0&&cb>0&&pa>0&&pb>0);const feasibleCost=Math.ceil(N/ca)*pa;let best=Infinity,pairs=[];for(let a=0;a*pa<=feasibleCost;a++)for(let b=0;a*pa+b*pb<=feasibleCost;b++)if(a*ca+b*cb>=N){const cost=a*pa+b*pb;if(cost<best){best=cost;pairs=[];}if(cost===best)pairs.push([a,b]);}pairs.sort((u,v)=>u[1]-v[1]);expected=`最低${best}元；`+pairs.map(([a,b])=>`${a}辆${ca}座车、${b}辆${cb}座车`).join('；');method='从最终容量和价格确定可行费用上界，穷举界内所有整数组合找最低及全部并列最优';evidence={feasibleCost,best,pairs};break;}
case'h3-induction-identity':{const[a,b]=numbers(s,/^证明：对每个正整数n，Σ\(k=1至n\)\(2k \+ (\d+) - 2\) = n\(n \+ (\d+) - 1\)。$/);const F=polyMul([0,1],[b-1,1]),previous=polyMul([-1,1],[b-2,1]),difference=F.map((x,i)=>x-previous[i]);assert.deepEqual(difference,[a-2,2,0]);assert.equal(F[0],0);expected='恒等式对一切正整数n成立。';method='分别读取等号两侧常数，展开右端多项式与其前一项；差分逐系数等于左侧求和项且F(0)=0';evidence={F,previous,difference,summand:[a-2,2,0]};break;}
default:throw new Error('Missing independent solver for '+q.family);
}
assert.equal(normalize(q.answer),normalize(expected),'Answer mismatch '+q.id+'\n'+q.stem+'\nactual='+q.answer+'\nexpected='+expected);
return{id:q.id,family:q.family,status:'passed',method,extractedFrom:'questions.json.stem',answerCompared:q.answer,independentAnswer:expected,evidence,checkedAt:DAY};}
assert.equal(questions.length,1000);assert.equal(new Set(questions.map(q=>q.stem)).size,1000);
const results=questions.map(solve),counts={};for(const q of questions)counts[q.family]=(counts[q.family]||0)+1;
assert.equal(Object.keys(counts).length,50);assert(Object.values(counts).every(x=>x===20));
const report={checkedAt:DAY,total:results.length,passed:results.length,failed:0,allPassed:true,input:'questions.json',independentOfGenerator:true,scope:'全部1000题从最终题干提取数学条件并独立重解，答案逐条比对；证明题用全域恒等式或法向量证书，不以抽样代替证明。',limitations:['自动数学核验不等于教师逐题人工审阅','最终题干格式变化将导致解析失败，须同步检查解析器','核验数学结论及条件，不评价练习编排的教学适用性'],results};
fs.writeFileSync(path.join(ROOT,'text-audit.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({total:results.length,passed:results.length,failed:0,families:Object.keys(counts).length,source:'final question text'},null,2));
