'use strict';
// 本站原创：30个新增题型，每类20题。所有文件相对于__dirname，可连同verify.cjs复制复跑。
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const DIR=__dirname,DATE='2026-12-09',G={6:'六年级',7:'七年级',8:'八年级',9:'九年级'};
const questions=[],papers=[],families=[];
const gcd=(a,b)=>b?gcd(b,a%b):a;
const F=(n,d=1)=>{const g=gcd(Math.abs(n),Math.abs(d));return d/g===1?String(n/g):`${n/g}/${d/g}`;};
const C=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let j=1;j<=Math.min(k,n-k);j++)r=r*(n-j+1)/j;return Math.round(r);};
const H=n=>String(n).replaceAll('-','−');
const hash=q=>crypto.createHash('sha256').update(JSON.stringify({stem:q.stem,options:q.options,answer:q.answer,analysis:q.analysis})).digest('hex');
function family(key,grade,title,track,diff,distinction,build){
 const family='r4-middle-'+key,paperId='middle-r4-'+key;
 families.push({family,grade:G[grade],title,count:20,distinctionFromPrevious:distinction,practiceTrack:track||null});
 papers.push({id:paperId,title:`本站原创·${G[grade]}·${title}`,stage:'初中',grade:G[grade],year:null,district:'通用练习（非上海真题）',examType:'原创专项练习',publisher:'本站原创',url:'https://a532354181-del.github.io/math-quality.html',kind:'本站原创',note:'本站原创专项练习，非上海、初联或自招真题。年级与训练方向为编排建议，非现行教材单元对齐认证。'});
 for(let i=0;i<20;i++){
  const s=build(i);assert(s.analysis.length>=2);assert(typeof s.answer==='string');
  questions.push({id:`middle-r4-${key}-${String(i+1).padStart(2,'0')}`,paperId,number:String(i+1),stage:'初中',grade:G[grade],year:null,type:'解答题',topics:[title],stem:s.stem,options:[],answer:s.answer,analysis:s.analysis,sourceNote:'本站原创变式；非上海真题、非初联或自招真题。年级与训练方向为练习建议。',origin:'original',family,difficulty:diff,...(track?{practiceTrack:track}:{}),verified:false,verification:{method:s.method,status:'pending',checkedAt:DATE}});
 }
}
family('divisor-count',6,'正约数个数','初联入门','提高','原批只有最大公约数和周期，新增质因数指数与约数选择计数。',i=>{
 const a=1+i%4,b=1+Math.floor(i/4),N=2**a*3**b,v=(a+1)*(b+1);
 return {stem:`正整数 ${N} 一共有多少个正约数（包括1和它本身）？`,answer:`${v}个`,analysis:[`${N} = 2^${a} × 3^${b}。每个正约数可唯一写成2^u × 3^v，其中0≤u≤${a}、0≤v≤${b}。`,`两个指数分别有${a+1}和${b+1}种取法，因此共有${a+1} × ${b+1} = ${v}个正约数。`],method:'最终题面读取整数，逐个试除枚举所有正约数，与指数计数答案交叉检查'};
});
family('complete-square-multiplier',6,'最小乘数补成完全平方','初联入门','提高','新增素因子指数奇偶补全，不是根式化简。',i=>{
 const a=1+i%4,b=1+Math.floor(i/4),c=1+i%2,N=2**a*3**b*5**c,v=(a%2?2:1)*(b%2?3:1)*(c%2?5:1);
 return {stem:`把正整数 ${N} 乘以一个正整数 m，使乘积成为完全平方数。m 最小是多少？`,answer:String(v),analysis:[`${N} = 2^${a} × 3^${b} × 5^${c}。完全平方数的各质因数指数都必须是偶数。`,`只补上奇数次幂各缺的一个因子，最小m = ${v}；此时乘积为${N*v} = ${Math.sqrt(N*v)}²。`],method:'从m=1逐个试乘，用整数平方恢复验证，取第一个完全平方乘积'};
});
family('power-last-digit',6,'整数幂的个位周期','初联入门','提高','新增模10周期，与同底数幂化简不同。',i=>{
 const a=[2,3,7,8][i%4],n=5+i+Math.floor(i/4),cycle=Array.from({length:4},(_,j)=>a**(j+1)%10),v=cycle[(n-1)%4];
 return {stem:`求 ${a}^${n} 的个位数字。`,answer:String(v),analysis:[`${a}的正整数次幂个位依次为${cycle.join('、')}，每4次循环。`,`指数${n}在一组中的位置是${(n-1)%4+1}，所以个位数字为${v}。`],method:'从最终底数与指数计算完整BigInt整数幂，再读取十进制末位'};
});
family('multiples-union',6,'倍数集合的容斥计数','初联入门','提高','新增两集合并集计数；原批同余题求单个整数而非集合基数。',i=>{
 const N=40+3*i,a=2+i%3,b=5+i%4,L=a*b/gcd(a,b),v=Math.floor(N/a)+Math.floor(N/b)-Math.floor(N/L);
 return {stem:`在1至${N}的整数中（两端包括），至少能被${a}或${b}中的一个整除的数共有多少个？`,answer:`${v}个`,analysis:[`能被${a}、${b}整除的分别有${Math.floor(N/a)}、${Math.floor(N/b)}个，二者公倍数是${L}的倍数。`,`重复计算的有${Math.floor(N/L)}个，所以总数为${Math.floor(N/a)} + ${Math.floor(N/b)} − ${Math.floor(N/L)} = ${v}个。`],method:'逐整数检查两个整除条件的逻辑或，直接枚举并集'};
});
family('pigeonhole-pair',6,'抽屉原理保证同色','初联入门','提高','新增最坏情形保证问题，不是随机抽取概率。',i=>{
 const c=3+i,v=c+1;
 return {stem:`袋中有${c}种颜色的袜子，每种颜色都有3只。闭眼任意取袜子，最少取多少只，才能保证其中至少有2只颜色相同？`,answer:`${v}只`,analysis:[`最坏情形是每种颜色各取1只，共${c}只，仍没有同色的2只。`,`再取1只必与某只颜色相同，因此最少${c} + 1 = ${v}只。`],method:'逐色计算在禁止同色两只条件下的最大容量，并核验可实现下界及总库存'};
});
family('grid-rectangles',6,'方格网中的矩形计数','初联入门','提高','新增几何对象组合计数，不是矩形面积或裁切。',i=>{
 const m=2+i%4,n=3+Math.floor(i/4),v=C(m+1,2)*C(n+1,2);
 return {stem:`一个方格网有${m}列、${n}行单位正方形。边都沿网格线的矩形共有多少个（正方形也算矩形）？`,answer:`${v}个`,analysis:[`竖向边从${m+1}条竖网格线中选2条，有${C(m+1,2)}种；横向边有${C(n+1,2)}种。`,`每组选线确定一个矩形，共${C(m+1,2)} × ${C(n+1,2)} = ${v}个。`],method:'四重循环枚举左、右、下、上边界，逐个计数所有非退化矩形'};
});
family('annulus-area',6,'同心圆环面积',null,'基础','新增圆面积与π的精确结果，原批矩形边框不涉及曲边。',i=>{
 const R=5+i,r=2+i%3,v=R*R-r*r;
 return {stem:`两个同心圆的半径分别为${R}厘米和${r}厘米。求大圆内、小圆外的圆环面积，结果保留π。`,answer:`${v}π平方厘米`,analysis:[`圆环面积等于大圆面积减小圆面积，即π × (${R}² − ${r}²)。`,`面积为(${R*R} − ${r*r})π = ${v}π平方厘米。`],method:'将平方差拆成连续奇数之和，独立累计π的整数系数并检查内外半径顺序'};
});
family('painted-cube-edges',6,'染色立方体的两面染色块','初联入门','提高','新增空间表面分类计数，原批仅体积分割总数。',i=>{
 const n=3+i,v=12*(n-2);
 return {stem:`把一个棱长${n}厘米的正方体外表面全部涂色，再沿平行于各面的方向切成棱长1厘米的小正方体。恰好有两个面被涂色的小正方体有多少个？`,answer:`${v}个`,analysis:[`恰好两面染色的小块位于大正方体的棱上，但不包括顶点小块。`,`每条棱有${n} − 2 = ${n-2}个这样的块，12条棱共12 × ${n-2} = ${v}个。`],method:'枚举所有三维单位块坐标，逐块统计落在外表面的面数，筛选恰好两面'};
});
family('incenter-angle',7,'两内角平分线的夹角',null,'提高','新增三角形内角平分线和内角和综合，不是邻补角方程。',i=>{
 const A=22+2*i,B=48+i%5,v=90+A/2;
 return {stem:`在三角形ABC中，∠A = ${A}°，∠B = ${B}°。∠B和∠C的内角平分线交于I，求∠BIC。`,answer:`${v}°`,analysis:[`三角形两条内角平分线所夹的∠BIC = 90° + ∠A/2。`,`代入∠A得90° + ${A}° ÷ 2 = ${v}°；∠C = ${180-A-B}°，三角形非退化。`],method:'先由已知A、B求C，再在三角形BIC中用两个半角与内角和重新求夹角'};
});
family('perpendicular-bisector',7,'垂直平分线与三角形周长',null,'提高','新增垂直平分线等距性质，区别于等腰三角形勾股求高。',i=>{
 const b=6+i,s=b+3+i%3,P=b+2*s;
 return {stem:`三角形ABC中，C在线段AB的垂直平分线上，AB = ${b}厘米，三角形周长为${P}厘米。求BC的长度。`,answer:`${s}厘米`,analysis:[`垂直平分线上的点到两端点等距，所以CA = CB。`,`两腰和为${P} − ${b} = ${2*s}厘米，BC = ${2*s} ÷ 2 = ${s}厘米；两腰和大于底，图形成立。`],method:'枚举满足等距、周长和三角不等式的正整数边长，并确认解唯一'};
});
family('vertical-line-reflection',7,'关于竖直直线的轴对称',null,'提高','新增轴对称坐标变换，区别于已知两端求中点。',i=>{
 const c=2+i%5,x=c+1+Math.floor(i/5),y=3+i,X=2*c-x;
 return {stem:`点P的坐标为(${x}, ${y})。将P关于直线 x = ${c} 作轴对称，求对应点P′的坐标。`,answer:`(${H(X)}, ${y})`,analysis:[`对称点的纵坐标不变，横坐标到直线x = ${c}的有向距离互为相反数。`,`P′的横坐标为2 × ${c} − ${x} = ${H(X)}，故P′ = (${H(X)}, ${y})。`],method:'枚举整数横坐标，检查到对称轴距离相等且位于轴另一侧，纵坐标保持'};
});
family('parallelogram-diagonal-areas',7,'平行四边形对角线分割面积',null,'提高','新增对角线平分与等面积分割，原批没有此结构。',i=>{
 const s=3+i,v=4*s;
 return {stem:`平行四边形ABCD的两条对角线交于O，三角形AOB的面积为${s}平方厘米。求平行四边形ABCD的面积。`,answer:`${v}平方厘米`,analysis:[`平行四边形的对角线互相平分，四个小三角形的面积都相等。`,`总面积 = 4 × ${s} = ${v}平方厘米。`],method:'沿一条对角线先合并等底同高的两个小三角形，再按对角线平分总面积恢复整体'};
});
family('centroid-median',7,'三角形重心分中线','初联入门','提高','新增重心的2∶1分段性质，不是相似面积比。',i=>{
 const m=24+3*i,v=2*m/3;
 return {stem:`三角形ABC的中线AD长${m}厘米，G是三角形的重心，且G在AD上。求AG的长度。`,answer:`${v}厘米`,analysis:[`重心把中线分成靠顶点的一段与靠底边的一段之比2∶1，即AG∶GD = 2∶1。`,`AG = ${m} × 2/3 = ${v}厘米，GD = ${m/3}厘米。`],method:'枚举两段整数长度，检查和为中线长且AG=2GD，确认唯一分段'};
});
family('digit-divisibility',7,'补数字满足整除条件','初联入门','提高','新增位值、末两位与数字和联合约束，非旧同余余数求数。',i=>{
 const h=1+i%9,u=2+2*Math.floor(i/9),ds=[];for(let d=0;d<10;d++)if((h+d+u)%3===0&&(10*d+u)%4===0)ds.push(d);
 return {stem:`三位数${h}□${u}中的方框表示一个0至9的数字。要使这个三位数同时被3和4整除，方框可填哪些数字？从小到大写出。`,answer:ds.join('、'),analysis:[`被3整除要求各位数字和${h} + □ + ${u}能被3整除；被4整除只需末两位10 × □ + ${u}能被4整除。`,`逐个检查0至9，两个条件同时成立的数字为${ds.join('、')}。`],method:'直接构造全部10个完整三位数，用除以12的余数筛选，不复用数位判定法'};
});
family('nonnegative-diophantine-count',7,'二元非负整数解计数','初联入门','拓展','新增有限整点解计数，旧批方程组为唯一实数解。',i=>{
 const a=3+i%4,b=7+i%3,T=30+2*i,sol=[];for(let x=0;x<=T/a;x++)if((T-a*x)%b===0)sol.push([x,(T-a*x)/b]);
 return {stem:`方程 ${a}x + ${b}y = ${T} 中，x和y都取非负整数。有多少组不同的有序数对(x, y)满足方程？`,answer:`${sol.length}组`,analysis:[`由y≥0得0≤x≤${Math.floor(T/a)}；对每个整数x，计算y = (${T} − ${a}x)/${b}。`,`其中y为非负整数的数对为${sol.map(s=>'('+s.join(', ')+')').join('、')||'空集'}，共${sol.length}组。`],method:'独立双重枚举非负x、y，以原方程直接筛选全部有序数对'};
});
family('binary-no-adjacent',7,'不含相邻1的二进制数串','初联入门','拓展','新增有相邻限制的递推计数，区别于独立抽数概率。',i=>{
 const n=4+i,parts=[];for(let k=0;k<=Math.floor((n+1)/2);k++)parts.push(C(n-k+1,k));const v=parts.reduce((a,b)=>a+b,0);
 return {stem:`长度为${n}的数串，每位只能填0或1，允许首位为0。若不允许出现两个相邻的1，一共有多少个不同的数串？`,answer:`${v}个`,analysis:[`有0个1时只有全0数串。若有k≥1个1，先留下它们之间必要的k−1个0，再选择1的位置，方案数为C(${n}−k+1, k)；这里C(a,b)表示从a个位置中选b个。`,`k从0取到${Math.floor((n+1)/2)}，各项为${parts.join(' + ')}，总数为${v}。`],method:'按末位0或1建立两个递推状态，逐位追加合法字符计算总数'};
});
family('triangle-midsegment',8,'三角形中位线长度',null,'基础','新增三角形中位线定理，不是相似面积反求边。',i=>{
 const b=10+2*i,v=b/2;
 return {stem:`在三角形ABC中，D、E分别是AB、AC的中点，BC = ${b}厘米。求DE的长度。`,answer:`${v}厘米`,analysis:[`连接两边中点的DE是三角形的中位线，长度等于第三边BC的一半。`,`DE = ${b} ÷ 2 = ${v}厘米。`],method:'用同一坐标系设BC为水平底边，分别取AB、AC中点，直接计算中点横坐标差'};
});
family('rhombus-diagonals',8,'菱形对角线求面积',null,'提高','新增菱形对角线垂直平分的面积结构。',i=>{
 const a=3+i,b=4+i%5,v=2*a*b;
 return {stem:`一个菱形的两条对角线长分别为${2*a}厘米、${2*b}厘米。求它的面积。`,answer:`${v}平方厘米`,analysis:[`菱形对角线互相垂直平分，把菱形分成4个直角三角形，每个的两直角边为${a}、${b}厘米。`,`总面积 = 4 × ${a} × ${b} ÷ 2 = ${v}平方厘米。`],method:'以半对角线为四个顶点坐标，用鞋带公式独立计算四边形面积'};
});
family('trapezoid-midline',8,'梯形中位线长度',null,'基础','新增梯形中位线，原批没有此长度结构。',i=>{
 const a=3+i,b=8+2*i,v=F(a+b,2);
 return {stem:`梯形ABCD中，AB与CD平行，AB = ${a}厘米，CD = ${b}厘米。E、F分别为两腰AD、BC的中点，求EF的长度。`,answer:`${v}厘米`,analysis:[`连接两腰中点的线段是梯形中位线，等于两底之和的一半。`,`EF = (${a} + ${b}) ÷ 2 = ${v}厘米。`],method:'设两条平行底边端点坐标，取两腰中点后计算横坐标之差，用整数分子保留精确一半'};
});
family('cevian-nested-area',8,'共高三角形与中点分割面积','自招衔接','提高','新增两层面积分割；区别于直接给相似面积比求边长。',i=>{
 const m=2+i%4,n=3+Math.floor(i/4),k=2*(2+i%3),S=k*(m+n),v=k*m/2;
 return {stem:`三角形ABC面积为${S}平方厘米。点D在线段BC内部，BD = ${m}厘米，DC = ${n}厘米；E是AD的中点。求三角形BDE的面积。`,answer:`${v}平方厘米`,analysis:[`三角形ABD与ABC共高，面积比为BD∶BC = ${m}∶${m+n}，所以ABD面积为${S} × ${m}/${m+n} = ${k*m}平方厘米。`,`E是AD中点，到BC的距离是A的一半，故BDE面积为${k*m} ÷ 2 = ${v}平方厘米。`],method:'设B=(0,0)、D=(BD,0)，由总面积恢复A的高，取E中点坐标再算BDE面积'};
});
family('grid-path-avoid-point',8,'避开指定点的最短格点路径','初联入门','拓展','新增单调路径及补集计数，旧批没有路径模型。',i=>{
 const m=4+i%5,n=4+Math.floor(i/5),p=1+i%3,q=1+i%2,total=C(m+n,m),bad=C(p+q,p)*C(m+n-p-q,m-p),v=total-bad;
 return {stem:`在整数格点上，从(0, 0)走到(${m}, ${n})，每步只能向右或向上走1个单位，不能经过点(${p}, ${q})。共有多少条不同路径？`,answer:`${v}条`,analysis:[`不限制经过点时，共走${m+n}步，其中${m}步向右，有C(${m+n}, ${m}) = ${total}条路径。`,`经过(${p}, ${q})的有C(${p+q}, ${p}) × C(${m+n-p-q}, ${m-p}) = ${bad}条，所以允许的有${total} − ${bad} = ${v}条。`],method:'建立整数网格动态规划，禁用指定格点，每点路径数直接累加左方与下方路径数'};
});
family('nonadjacent-two-positions',8,'一排位置中选两个不相邻位置','初联入门','提高','新增相邻限制的无序选择，旧批概率抽取没有位置约束。',i=>{
 const n=5+i,v=(n-1)*(n-2)/2;
 return {stem:`一排有${n}个位置，按从左到右编号。选出其中两个不相邻的位置，不区分选择顺序，一共有多少种选法？`,answer:`${v}种`,analysis:[`任意选2个位置有${n*(n-1)/2}种，其中相邻的一对共有${n-1}种。`,`不相邻选法为${n*(n-1)/2} − ${n-1} = ${v}种。`],method:'独立枚举两个编号i<j并直接检查j−i>1，无序对不重复'};
});
family('factorial-trailing-zeros',8,'阶乘末尾零的个数','初联入门','拓展','新增阶乘素因子累计，不是约数计数或同底幂化简。',i=>{
 const n=12+5*i,terms=[],powers=[];for(let p=5;p<=n;p*=5){terms.push(Math.floor(n/p));powers.push(p);}const v=terms.reduce((a,b)=>a+b,0);
 return {stem:`把1至${n}的所有整数相乘，所得整数的十进制表示末尾连续有多少个0？`,answer:`${v}个`,analysis:[`每个末尾0需要一个因子10 = 2 × 5，乘积中2比5多，因此数因子5。`,`5、25、125等的倍数分别贡献额外因子5。把商向下取整，${powers.map(p=>`⌊${n}/${p}⌋`).join(' + ')} = ${terms.join(' + ')} = ${v}，故末尾有${v}个0。`],method:'用BigInt逐个相乘得到完整阶乘，转成十进制后从末尾逐字符数0'};
});
family('circle-chord-distance',9,'弦长与圆心到弦距离',null,'提高','新增垂径定理的弦模型，区别于已知两直角边求斜边。',i=>{
 const k=i+1,R=5*k,d=3*k,v=8*k;
 return {stem:`一个圆的半径为${R}厘米，圆心到弦AB的距离为${d}厘米。求弦AB的长度。`,answer:`${v}厘米`,analysis:[`圆心到弦的垂线平分弦。半弦长平方 = ${R}² − ${d}² = ${16*k*k}。`,`半弦长为${4*k}厘米，所以AB = 2 × ${4*k} = ${v}厘米。`],method:'在x²+y²=R²上枚举x=圆心距时的正整数y，直接求两个交点的纵坐标距离'};
});
family('secant-power',9,'圆外两割线的幂关系','自招衔接','拓展','新增割线定理，原批没有圆幂关系。',i=>{
 const k=i+1,a=k,b=6*k,c=2*k,v=3*k;
 return {stem:`点P在圆外，两条射线分别按P、A、B和P、C、D的顺序与圆相交。已知PA = ${a}厘米，PB = ${b}厘米，PC = ${c}厘米。求PD。`,answer:`${v}厘米`,analysis:[`圆外两割线满足PA × PB = PC × PD，所用线段都从同一圆外点P量起。`,`PD = ${a} × ${b} ÷ ${c} = ${v}厘米，且${v} > ${c}，符合C在D之前。`],method:'枚举PD的正整数长度，以两条割线乘积相等和点序直接筛选；同时检查几何构形可实现'};
});
family('cone-sector-angle',9,'圆锥侧面展开圆心角','自招衔接','提高','新增弧长守恒与圆锥展开，不是平面圆面积。',i=>{
 const r=2+i,l=r+3+i%5,v=F(360*r,l);
 return {stem:`一个直圆锥的底面半径是${r}厘米，母线长是${l}厘米。把它的侧面沿一条母线剪开并展开为扇形，求扇形圆心角（单位为度，结果用整数或最简分数表示）。`,answer:`${v}°`,analysis:[`展开扇形半径等于母线${l}厘米，弧长等于底面圆周长2π × ${r}。`,`因此圆心角占一周的${r}/${l}，圆心角 = 360 × ${r} ÷ ${l} = ${v}°；母线大于底面半径，圆锥非退化。`],method:'用底圆周长与扇形每度弧长的精确比求角度，并验证弧长恢复及0<角<360'};
});
family('right-triangle-incircle',9,'直角三角形内切圆半径','自招衔接','提高','新增内切圆切线等长/面积关系，原批仅直角边或斜边。',i=>{
 const k=i+1,a=3*k,b=4*k,c=5*k;
 return {stem:`一个直角三角形的两条直角边为${a}厘米、${b}厘米，斜边为${c}厘米。求其内切圆半径。`,answer:`${k}厘米`,analysis:[`直角三角形内切圆半径r = (两直角边之和 − 斜边)/2。`,`r = (${a} + ${b} − ${c}) ÷ 2 = ${k}厘米。`],method:'先由直角边算面积，再除以半周长求内切圆半径；同时核验勾股关系及严格三角不等式'};
});
family('angle-bisector-side',9,'角平分线分对边','自招衔接','提高','新增角平分线定理确定分边比，不是直接给比例分配。',i=>{
 const k=i+1,a=3*k,b=4*k,c=5*k,v=F(c*a,a+b);
 return {stem:`三角形ABC中，AB = ${a}厘米，AC = ${b}厘米，BC = ${c}厘米。AD是∠A的内角平分线，D在线段BC上。求BD。`,answer:`${v}厘米`,analysis:[`内角平分线定理给出BD∶DC = AB∶AC = ${a}∶${b}。`,`BD = BC × AB/(AB + AC) = ${c} × ${a}/(${a} + ${b}) = ${v}厘米。`],method:'以精确分数解BD与DC的和、交叉乘积关系，复核分点位于边内部及三角形可构成'};
});
family('unit-fraction-pairs',9,'单位分数的正整数解计数','初联入门','拓展','新增因式分解与约数配对计数，区别于普通分式方程单解。',i=>{
 const n=2+i;let t=n*n,tau=1;const factors=[];for(let p=2;p*p<=t;p++)if(t%p===0){let e=0;while(t%p===0){t/=p;e++;}tau*=e+1;factors.push(`${p}^${e}`);}if(t>1){tau*=2;factors.push(String(t));}const v=(tau+1)/2;
 return {stem:`正整数x、y满足 1/x + 1/y = 1/${n}，并且x≤y。共有多少组不同的数对(x, y)？`,answer:`${v}组`,analysis:[`由1/x < 1/${n}得x > ${n}，同理y > ${n}。整理得xy = ${n}(x+y)，即(x−${n})(y−${n}) = ${n*n}，两个因子都为正。`,`${n*n} = ${factors.join(' × ')}，有${tau}个正约数。按较小因子不超过较大因子配对，中间平方根单独一对，因此共有(${tau} + 1)/2 = ${v}组。`],method:'不用约数公式，枚举n<x≤2n，计算y=nx/(x−n)，筛选正整数且x≤y的原分式方程解'};
});
family('polynomial-remainder',9,'整式除以一次式的余数','自招衔接','拓展','新增三次整式的余式定理/除法，原批仅二次分解与函数取值。',i=>{
 const a=2+i%5,b=1+i,c=2+i%4,v=c**3+a*c+b;
 return {stem:`多项式 x³ + ${a}x + ${b} 除以 x − ${c}，求余数。`,answer:String(v),analysis:[`除以x − ${c}的余数是常数，把x = ${c}代入原多项式即可得到余数。`,`余数 = ${c}³ + ${a} × ${c} + ${b} = ${v}。`],method:'从最终多项式系数执行一次式长除法，逐次消去最高次项，读取剩余常数'};
});
assert.equal(questions.length,600);assert.equal(families.length,30);
assert.equal(new Set(questions.map(q=>q.id)).size,600);assert.equal(new Set(questions.map(q=>q.stem)).size,600);
for(const q of questions){assert(!/NaN|Infinity|undefined|\d\.\d{9,}/.test(JSON.stringify(q)));assert(q.analysis.every(x=>typeof x==='string'&&x.length>8));}
for(const [file,data] of [['questions.json',questions],['papers.json',papers],['coverage-plan.json',families]])fs.writeFileSync(path.join(DIR,file),JSON.stringify(data,null,2)+'\n');
cp.execFileSync(process.execPath,[path.join(DIR,'verify.cjs')],{stdio:'inherit'});
const checked=JSON.parse(fs.readFileSync(path.join(DIR,'verify-audit.json'),'utf8'));assert.equal(checked.results.length,600);assert(checked.results.every(x=>x.status==='passed'));
for(const q of questions){q.verified=true;q.verification.status='passed';}
fs.writeFileSync(path.join(DIR,'questions.json'),JSON.stringify(questions,null,2)+'\n');
const audit={checkedAt:DATE,stage:'初中',questionCount:600,familyCount:30,paperCount:papers.length,gradeCounts:Object.fromEntries(Object.values(G).map(g=>[g,questions.filter(q=>q.grade===g).length])),methodology:'生成器用题目解析中的数学方法求解；独立verify.cjs仅从最终stem抽取条件，以枚举、坐标、递推、完整整数运算或回代进行第二方法核验。内容哈希覆盖stem/options/answer/analysis。没有宣称教师逐题人工审定。',families,results:checked.results.map(r=>({...r,contentHash:hash(questions.find(q=>q.id===r.id))})),negativeChecks:checked.negativeChecks};
fs.writeFileSync(path.join(DIR,'audit.json'),JSON.stringify(audit,null,2)+'\n');
fs.writeFileSync(path.join(DIR,'QA说明.txt'),'初中第4轮新增600题：30类×20题。六/七年级各160，八/九年级各140。均为本站原创变式，非上海、初联或自招真题。初联入门/自招衔接是训练方向，年级为建议，不声称逐单元对齐现行上海教材。\n复跑：node generate.cjs（需同目录verify.cjs）；node verify.cjs（读取同目录questions.json）。脚本无网络或外部库依赖，路径均以__dirname定位。\n逐题有实际解析，保留精确整数、分数或π；所有题均可仅凭文字求解。最终题面独立重解600题，另执行每题错误答案及各题型关键条件改变的负例测试。结果与内容哈希见audit.json/verify-audit.json。程序复核不等同教师逐题审定。\n');
console.log('PASS: generated 600 original questions / 30 new families; all final-stem checks passed.');
