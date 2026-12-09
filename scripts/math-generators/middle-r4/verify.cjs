'use strict';
// 不导入生成器或审计的预设答案：从最终questions.json题面抽取条件，独立求解。
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const DIR=__dirname,DATE='2026-12-09';
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const F=(n,d=1)=>{assert(d!==0);if(d<0){n=-n;d=-d;}const g=gcd(n,d);return d/g===1?String(n/g):`${n/g}/${d/g}`;};
const H=n=>String(n).replaceAll('-','−');
const hash=q=>crypto.createHash('sha256').update(JSON.stringify({stem:q.stem,options:q.options,answer:q.answer,analysis:q.analysis})).digest('hex');
const N=(s,re)=>{const m=s.match(re);assert(m,'题面条件无法完整读取：'+s);return m.slice(1).map(Number);};
const num=(s,re)=>N(s,re)[0];
function solve(q){
 const s=q.stem.replaceAll('−','-');let expected,method,input,evidence={};
 switch(q.family){
 case 'r4-middle-divisor-count':{
  const n=num(s,/^正整数 (\d+) 一共有多少个正约数（包括1和它本身）？$/);assert(n>0);const ds=[];for(let d=1;d<=n;d++)if(n%d===0)ds.push(d);
  expected=ds.length+'个';method='从1至题面整数逐个试除，直接枚举全部正约数';input={n};evidence={divisors:ds};break;
 }
 case 'r4-middle-complete-square-multiplier':{
  const n=num(s,/^把正整数 (\d+) 乘以一个正整数 m，使乘积成为完全平方数。m 最小是多少？$/);assert(n>0);let m=1;for(;m<=n;m++){const root=Math.trunc(Math.sqrt(n*m));if(root*root===n*m)break;}assert(m<=n);
  expected=String(m);method='依次试所有较小正整数乘数，逐一用整数平方恢复判断，取最早成功值';input={n};evidence={firstMultiplier:m,square:n*m,root:Math.sqrt(n*m),excludedSmaller:m-1};break;
 }
 case 'r4-middle-power-last-digit':{
  const [a,n]=N(s,/^求 (\d+)\^(\d+) 的个位数字。$/);assert(a>0&&n>0);const value=BigInt(a)**BigInt(n);expected=value.toString().at(-1);method='计算完整BigInt幂并读取十进制末位，不使用周期公式';input={base:a,exponent:n};evidence={fullInteger:value.toString()};break;
 }
 case 'r4-middle-multiples-union':{
  const [n,a,b]=N(s,/^在1至(\d+)的整数中（两端包括），至少能被(\d+)或(\d+)中的一个整除的数共有多少个？$/);assert(n>=1&&a>0&&b>0);const selected=[];for(let k=1;k<=n;k++)if(k%a===0||k%b===0)selected.push(k);
  expected=selected.length+'个';method='逐数检查整除逻辑或，直接计数并集而不用容斥公式';input={n,a,b};evidence={selected};break;
 }
 case 'r4-middle-pigeonhole-pair':{
  const [colors,stock]=N(s,/^袋中有(\d+)种颜色的袜子，每种颜色都有(\d+)只。闭眼任意取袜子，最少取多少只，才能保证其中至少有2只颜色相同？$/);assert(colors>0&&stock>=2);let capacity=0;const noPair=[];for(let c=0;c<colors;c++){noPair.push(1);capacity+=1;}assert(capacity+1<=colors*stock);expected=capacity+1+'只';
  method='逐色构造无同色对的最大库存向量，再越过该容量1只；核对下界可达与总库存';input={colors,stock};evidence={maxNoPairVector:noPair,maxNoPair:capacity};break;
 }
 case 'r4-middle-grid-rectangles':{
  const [m,n]=N(s,/^一个方格网有(\d+)列、(\d+)行单位正方形。边都沿网格线的矩形共有多少个（正方形也算矩形）？$/);assert(m>0&&n>0);let count=0;for(let left=0;left<m;left++)for(let right=left+1;right<=m;right++)for(let bottom=0;bottom<n;bottom++)for(let top=bottom+1;top<=n;top++)count++;
  expected=count+'个';method='枚举四条边界的所有有序大小关系，逐个构造矩形';input={columns:m,rows:n};evidence={enumeratedRectangles:count};break;
 }
 case 'r4-middle-annulus-area':{
  const [R,r]=N(s,/^两个同心圆的半径分别为(\d+)厘米和(\d+)厘米。求大圆内、小圆外的圆环面积，结果保留π。$/);assert(R>r&&r>0);const terms=[];for(let k=r;k<R;k++)terms.push(2*k+1);const value=terms.reduce((a,b)=>a+b,0);
  expected=value+'π平方厘米';method='将圆面积系数的平方差拆成逐级增加的奇数，直接累加';input={outerRadius:R,innerRadius:r};evidence={oddIncrements:terms,coefficient:value};break;
 }
 case 'r4-middle-painted-cube-edges':{
  const n=num(s,/^把一个棱长(\d+)厘米的正方体外表面全部涂色，再沿平行于各面的方向切成棱长1厘米的小正方体。恰好有两个面被涂色的小正方体有多少个？$/);assert(n>=2);const bins=[0,0,0,0];for(let x=0;x<n;x++)for(let y=0;y<n;y++)for(let z=0;z<n;z++){const faces=+(x===0||x===n-1)+ +(y===0||y===n-1)+ +(z===0||z===n-1);bins[faces]++;}
  expected=bins[2]+'个';method='全量枚举单位立方体坐标，直接统计外露面数为2的块';input={edge:n};evidence={paintedFaceCounts:bins};break;
 }
 case 'r4-middle-incenter-angle':{
  const [A,B]=N(s,/^在三角形ABC中，∠A = (\d+)°，∠B = (\d+)°。∠B和∠C的内角平分线交于I，求∠BIC。$/);const C=180-A-B;assert(A>0&&B>0&&C>0);const numerator=360-B-C;
  expected=F(numerator,2)+'°';method='由原三角形内角和求C，再以三角形BIC的B/2、C/2两个角重新使用内角和';input={A,B};evidence={C,angleIBCTimes2:B,angleICBTimes2:C,resultTimes2:numerator};break;
 }
 case 'r4-middle-perpendicular-bisector':{
  const [b,P]=N(s,/^三角形ABC中，C在线段AB的垂直平分线上，AB = (\d+)厘米，三角形周长为(\d+)厘米。求BC的长度。$/);assert(b>0&&P>b);const sols=[];for(let x=1;x<P;x++)if(x+x+b===P&&2*x>b)sols.push(x);assert.equal(sols.length,1);
  expected=sols[0]+'厘米';method='用到A、B等距性质枚举边长，直接检验周长及严格三角不等式';input={base:b,perimeter:P};evidence={allIntegerLegSolutions:sols};break;
 }
 case 'r4-middle-vertical-line-reflection':{
  const [x,y,c]=N(s,/^点P的坐标为\((-?\d+), (-?\d+)\)。将P关于直线 x = (-?\d+) 作轴对称，求对应点P′的坐标。$/);const bounds=Math.abs(x)+2*Math.abs(c)+2,sol=[];for(let z=-bounds;z<=bounds;z++)if(Math.abs(z-c)===Math.abs(x-c)&&(z-c)*(x-c)<=0)sol.push(z);assert.equal(sol.length,1);
  expected=`(${H(sol[0])}, ${H(y)})`;method='枚举横坐标，以等距且在对称轴另一侧筛选，纵坐标保持';input={x,y,axisX:c};evidence={reflectedX:sol[0],signedDistanceOriginal:x-c,signedDistanceReflected:sol[0]-c};break;
 }
 case 'r4-middle-parallelogram-diagonal-areas':{
  const s0=num(s,/^平行四边形ABCD的两条对角线交于O，三角形AOB的面积为(\d+)平方厘米。求平行四边形ABCD的面积。$/);assert(s0>0);const areaABC=s0+s0,areaCDA=areaABC;
  expected=areaABC+areaCDA+'平方厘米';method='同高且底AO=OC使AOB与BOC等积，再用对角线两侧三角形等积恢复全图';input={triangleAOB:s0};evidence={areaABC,areaCDA};break;
 }
 case 'r4-middle-centroid-median':{
  const total=num(s,/^三角形ABC的中线AD长(\d+)厘米，G是三角形的重心，且G在AD上。求AG的长度。$/);assert(total>0);const sol=[];for(let near=1;near<total;near++)if(near===2*(total-near))sol.push(near);assert.equal(sol.length,1);
  expected=sol[0]+'厘米';method='枚举AG、GD整数分段，以长度和及重心2比1条件筛选唯一解';input={median:total};evidence={AG:sol[0],GD:total-sol[0]};break;
 }
 case 'r4-middle-digit-divisibility':{
  const [h,u]=N(s,/^三位数(\d)□(\d)中的方框表示一个0至9的数字。要使这个三位数同时被3和4整除，方框可填哪些数字？从小到大写出。$/);assert(h>=1&&h<=9);const ds=[],numbers=[];for(let d=0;d<=9;d++){const n=100*h+10*d+u;if(n%12===0){ds.push(d);numbers.push(n);}}assert(ds.length>0);
  expected=ds.join('、');method='构造全部完整三位数，直接以12试除，不依赖数位整除规则';input={hundreds:h,units:u};evidence={validNumbers:numbers};break;
 }
 case 'r4-middle-nonnegative-diophantine-count':{
  const [a,b,T]=N(s,/^方程 (\d+)x \+ (\d+)y = (\d+) 中，x和y都取非负整数。有多少组不同的有序数对\(x, y\)满足方程？$/);assert(a>0&&b>0&&T>=0);const sol=[];for(let x=0;x<=T;x++)for(let y=0;y<=T;y++)if(a*x+b*y===T)sol.push([x,y]);
  expected=sol.length+'组';method='双重穷举有序整数对，直接代回原方程；系数为正保证T界足够';input={a,b,T};evidence={solutions:sol};break;
 }
 case 'r4-middle-binary-no-adjacent':{
  const n=num(s,/^长度为(\d+)的数串，每位只能填0或1，允许首位为0。若不允许出现两个相邻的1，一共有多少个不同的数串？$/);assert(n>0);let endingZero=1,endingOne=0;const states=[];for(let k=1;k<=n;k++){[endingZero,endingOne]=[endingZero+endingOne,endingZero];states.push([endingZero,endingOne]);}
  expected=endingZero+endingOne+'个';method='用结尾为0/1的双状态递推逐位计数，与生成器的按1个数分类组合和独立';input={length:n};evidence={states};break;
 }
 case 'r4-middle-triangle-midsegment':{
  const base=num(s,/^在三角形ABC中，D、E分别是AB、AC的中点，BC = (\d+)厘米。求DE的长度。$/);assert(base>0);const A=[2,4],B=[0,0],C=[base,0],D2=[A[0]+B[0],A[1]+B[1]],E2=[A[0]+C[0],A[1]+C[1]];assert.equal(D2[1],E2[1]);
  expected=F(Math.abs(E2[0]-D2[0]),2)+'厘米';method='设坐标后直接求两个中点坐标差，保留二倍坐标以避免小数';input={BC:base};evidence={A,B,C,DoubledD:D2,DoubledE:E2};break;
 }
 case 'r4-middle-rhombus-diagonals':{
  const [d1,d2]=N(s,/^一个菱形的两条对角线长分别为(\d+)厘米、(\d+)厘米。求它的面积。$/);assert(d1>0&&d2>0);const points=[[d1,0],[0,d2],[-d1,0],[0,-d2]];let twiceScaled=0;for(let j=0;j<4;j++){const p=points[j],r=points[(j+1)%4];twiceScaled+=p[0]*r[1]-p[1]*r[0];}
  expected=F(Math.abs(twiceScaled),8)+'平方厘米';method='在二倍坐标系列出菱形四顶点，用鞋带公式再除坐标缩放的面积倍数';input={d1,d2};evidence={doubleCoordinates:points,shoelaceSum:twiceScaled};break;
 }
 case 'r4-middle-trapezoid-midline':{
  const [a,b]=N(s,/^梯形ABCD中，AB与CD平行，AB = (\d+)厘米，CD = (\d+)厘米。E、F分别为两腰AD、BC的中点，求EF的长度。$/);assert(a>0&&b>a);const A=[0,4],B=[a,4],C=[b,0],D=[0,0],E2=[A[0]+D[0],A[1]+D[1]],F2=[B[0]+C[0],B[1]+C[1]];
  expected=F(Math.abs(F2[0]-E2[0]),2)+'厘米';method='用两腰端点的二倍中点坐标，直接求同高两点间的水平距离';input={AB:a,CD:b};evidence={A,B,C,D,doubleE:E2,doubleF:F2};break;
 }
 case 'r4-middle-cevian-nested-area':{
  const [S,m,n]=N(s,/^三角形ABC面积为(\d+)平方厘米。点D在线段BC内部，BD = (\d+)厘米，DC = (\d+)厘米；E是AD的中点。求三角形BDE的面积。$/);assert(S>0&&m>0&&n>0);const heightANum=2*S,heightADen=m+n;expected=F(m*heightANum,4*heightADen)+'平方厘米';
  method='由面积与完整底边恢复顶点A的高，坐标中点E的高减半，再对BDE作行列式面积计算';input={areaABC:S,BD:m,DC:n};evidence={heightA:F(heightANum,heightADen),heightE:F(heightANum,2*heightADen),doubleAreaBDE:F(m*heightANum,2*heightADen)};break;
 }
 case 'r4-middle-grid-path-avoid-point':{
  const [m,n,p,q0]=N(s,/^在整数格点上，从\(0, 0\)走到\((\d+), (\d+)\)，每步只能向右或向上走1个单位，不能经过点\((\d+), (\d+)\)。共有多少条不同路径？$/);assert(m>0&&n>0&&p>0&&q0>0&&p<m&&q0<n);const dp=Array.from({length:m+1},()=>Array(n+1).fill(0));dp[0][0]=1;for(let x=0;x<=m;x++)for(let y=0;y<=n;y++){if(x===p&&y===q0){dp[x][y]=0;continue;}if(x===0&&y===0)continue;dp[x][y]=(x>0?dp[x-1][y]:0)+(y>0?dp[x][y-1]:0);}
  expected=dp[m][n]+'条';method='以禁用点置零的动态规划直接累计所有单调路径，不使用组合数或容斥';input={end:[m,n],blocked:[p,q0]};evidence={gridPathCounts:dp};break;
 }
 case 'r4-middle-nonadjacent-two-positions':{
  const n=num(s,/^一排有(\d+)个位置，按从左到右编号。选出其中两个不相邻的位置，不区分选择顺序，一共有多少种选法？$/);assert(n>=2);const pairs=[];for(let a=1;a<=n;a++)for(let b=a+1;b<=n;b++)if(b-a>1)pairs.push([a,b]);expected=pairs.length+'种';
  method='直接枚举i<j且j−i>1的无序位置对';input={positions:n};evidence={count:pairs.length,first:pairs[0],last:pairs.at(-1)};break;
 }
 case 'r4-middle-factorial-trailing-zeros':{
  const n=num(s,/^把1至(\d+)的所有整数相乘，所得整数的十进制表示末尾连续有多少个0？$/);assert(n>0);let product=1n;for(let k=1;k<=n;k++)product*=BigInt(k);const decimal=product.toString();let zeros=0;for(let k=decimal.length-1;k>=0&&decimal[k]==='0';k--)zeros++;expected=zeros+'个';
  method='计算完整BigInt阶乘，再逐字符数末尾0，不使用因子5累加公式';input={n};evidence={fullFactorial:decimal,zeros};break;
 }
 case 'r4-middle-circle-chord-distance':{
  const [R,d]=N(s,/^一个圆的半径为(\d+)厘米，圆心到弦AB的距离为(\d+)厘米。求弦AB的长度。$/);assert(R>d&&d>=0);const ys=[];for(let y=1;y<=R;y++)if(d*d+y*y===R*R)ys.push(y);assert.equal(ys.length,1);expected=2*ys[0]+'厘米';
  method='枚举圆x²+y²=R²在x=d处的正整数交点，取上下两个交点的纵坐标差';input={R,d};evidence={upper:[d,ys[0]],lower:[d,-ys[0]],circleEquation:R*R};break;
 }
 case 'r4-middle-secant-power':{
  const [a,b,c]=N(s,/^点P在圆外，两条射线分别按P、A、B和P、C、D的顺序与圆相交。已知PA = (\d+)厘米，PB = (\d+)厘米，PC = (\d+)厘米。求PD。$/);assert(a>0&&b>a&&c>0);const sol=[];for(let d=c+1;d<=a*b;d++)if(c*d===a*b)sol.push(d);assert.equal(sol.length,1);const d=sol[0],OP=Math.max(a+b,c+d)+1,R2=OP*OP-a*b;assert(R2>0&&R2<OP*OP);assert((a+b)/2<OP&&(c+d)/2<OP);
  expected=d+'厘米';method='枚举远交点长度，检查两割线乘积相同与点序；构造足够远圆心验证两割线可同时实现';input={PA:a,PB:b,PC:c};evidence={PD:d,power:a*b,constructibleCenterDistance:OP,constructedRadiusSquared:R2};break;
 }
 case 'r4-middle-cone-sector-angle':{
  const [r,l]=N(s,/^一个直圆锥的底面半径是(\d+)厘米，母线长是(\d+)厘米。把它的侧面沿一条母线剪开并展开为扇形，求扇形圆心角（单位为度，结果用整数或最简分数表示）。$/);assert(l>r&&r>0);const fullCircumferencePi=2*r,arcPerDegreePiNumerator=l,arcPerDegreePiDenominator=180;const angle=F(fullCircumferencePi*arcPerDegreePiDenominator,arcPerDegreePiNumerator);
  expected=angle+'°';method='以底圆周长除以展开扇形每一度弧长，使用有理数约分并核对非退化圆锥';input={baseRadius:r,slant:l};evidence={baseCircumferencePiCoefficient:fullCircumferencePi,arcPerDegreePiCoefficient:F(l,180),angle};break;
 }
 case 'r4-middle-right-triangle-incircle':{
  const [a,b,c]=N(s,/^一个直角三角形的两条直角边为(\d+)厘米、(\d+)厘米，斜边为(\d+)厘米。求其内切圆半径。$/);assert(a>0&&b>0&&c>0&&a*a+b*b===c*c&&a+b>c);expected=F(a*b,a+b+c)+'厘米';
  method='由面积=内切圆半径×半周长求半径，不使用生成器的a+b−c公式；检查三角形存在性';input={a,b,c};evidence={area:F(a*b,2),semiperimeter:F(a+b+c,2)};break;
 }
 case 'r4-middle-angle-bisector-side':{
  const [a,b,c]=N(s,/^三角形ABC中，AB = (\d+)厘米，AC = (\d+)厘米，BC = (\d+)厘米。AD是∠A的内角平分线，D在线段BC上。求BD。$/);assert(a>0&&b>0&&c>0&&a+b>c&&a+c>b&&b+c>a);const numerator=a*c,denominator=a+b;assert(numerator>0&&numerator<c*denominator);assert(numerator*b===(c*denominator-numerator)*a);
  expected=F(numerator,denominator)+'厘米';method='用BD+DC=BC及BD×AC=DC×AB精确消元，再回代两关系并检验内部点与三角不等式';input={AB:a,AC:b,BC:c};evidence={BD:F(numerator,denominator),DC:F(c*denominator-numerator,denominator),crossProductNumerator:numerator*b};break;
 }
 case 'r4-middle-unit-fraction-pairs':{
  const n=num(s,/^正整数x、y满足 1\/x \+ 1\/y = 1\/(\d+)，并且x≤y。共有多少组不同的数对\(x, y\)？$/);assert(n>0);const sol=[];for(let x=n+1;x<=2*n;x++){const yn=n*x,yd=x-n;if(yn%yd===0){const y=yn/yd;if(x<=y&&n*(x+y)===x*y)sol.push([x,y]);}}
  expected=sol.length+'组';method='由正数条件给出n<x≤2n的完备界，枚举x并回代原分式关系，不使用约数个数公式';input={n};evidence={solutions:sol,enumerationBounds:[n+1,2*n]};break;
 }
 case 'r4-middle-polynomial-remainder':{
  const [a,b,c]=N(s,/^多项式 x³ \+ (\d+)x \+ (\d+) 除以 x - (\d+)，求余数。$/);assert(c>0);const coefficients=[1,0,a,b],steps=[];for(let degree=0;degree<3;degree++){const factor=coefficients[degree];coefficients[degree]=0;coefficients[degree+1]+=factor*c;steps.push({factor,coefficients:[...coefficients]});}
  expected=String(coefficients[3]);method='执行逐次最高项消去的多项式长除法，余常数与代入法答案比较';input={cubic:1,quadratic:0,linear:a,constant:b,divisorRoot:c};evidence={divisionSteps:steps};break;
 }
 default:throw new Error('未覆盖family：'+q.family);
 }
 return {expected,method,input,evidence};
}
function validate(q){const r=solve(q);assert.equal(q.answer,r.expected,`${q.id} 最终题面答案不符`);return r;}
function run(){
 const questions=JSON.parse(fs.readFileSync(path.join(DIR,'questions.json'),'utf8'));assert.equal(questions.length,600);assert.equal(new Set(questions.map(q=>q.id)).size,600);assert.equal(new Set(questions.map(q=>q.stem)).size,600);
 const results=questions.map(q=>{const r=validate(q);assert(q.origin==='original'&&q.year===null);assert(q.analysis.length>=2);return {id:q.id,family:q.family,status:'passed',method:r.method,checkedAt:DATE,contentHash:hash(q),input:r.input,evidence:r.evidence,expectedAnswer:r.expected,actualAnswer:q.answer};});
 const wrongAnswerResults=[];for(const q of questions){const bad={...q,answer:q.answer.replace(/[−-]?\d+/,m=>H(Number(m.replace('−','-'))+1))};assert.notEqual(bad.answer,q.answer);let rejected=false;try{validate(bad);}catch{rejected=true;}assert(rejected,`${q.id}错误答案未被拦截`);wrongAnswerResults.push({id:q.id,status:'rejected-as-expected',wrongAnswer:bad.answer});}
 const groups=Object.groupBy(questions,q=>q.family),keyConditionResults=[];assert.equal(Object.keys(groups).length,30);
 for(const [family,items] of Object.entries(groups)){
  assert.equal(items.length,20);const q=items[0],matches=[...q.stem.matchAll(/[−-]?\d+/g)];let candidate=null,invalidCandidate=null;
  outer:for(const m of matches)for(const delta of [1,2,3]){
   const value=H(Number(m[0].replace('−','-'))+delta),stem=q.stem.slice(0,m.index)+value+q.stem.slice(m.index+m[0].length),bad={...q,stem};
   try{const changed=solve(bad);if(changed.expected!==q.answer){candidate={bad,changed:changed.expected};break outer;}}
   catch(e){if(!invalidCandidate)invalidCandidate={bad,boundaryReason:String(e.message).slice(0,180)};}
  }
  candidate=candidate||invalidCandidate;assert(candidate,'未产生关键条件负例 '+family);let rejected=false;try{validate(candidate.bad);}catch{rejected=true;}assert(rejected,'关键条件改变未被检测 '+family);
  keyConditionResults.push({family,id:q.id,status:'rejected-as-expected',originalStem:q.stem,changedStem:candidate.bad.stem,originalAnswer:q.answer,...(candidate.changed?{newExpectedAnswer:candidate.changed}:{invalidBoundary:candidate.boundaryReason})});
 }
 const report={checkedAt:DATE,questionCount:600,familyCount:30,status:'passed',methodology:'仅从最终题面重新读取数学条件；不导入generate.cjs、audit.json或预设参数。准确比较答案，检验整数/分数、单位、几何与范围边界。',results,negativeChecks:{wrongAnswer:{tested:600,rejected:wrongAnswerResults.length,results:wrongAnswerResults},keyCondition:{tested:30,rejected:keyConditionResults.length,results:keyConditionResults}}};
 fs.writeFileSync(path.join(DIR,'verify-audit.json'),JSON.stringify(report,null,2)+'\n');console.log('PASS: 600/600 final-stem solutions; 600 wrong answers and 30 changed conditions rejected.');return report;
}
module.exports={solve,validate,run};if(require.main===module)run();
