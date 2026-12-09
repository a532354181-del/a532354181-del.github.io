'use strict';
// 从最终 questions.json 的可见题干重新抽取条件，不读取生成参数或生成审计的答案。
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const DIR=__dirname, DATE='2026-12-09';
const norm=s=>s.replaceAll('−','-');
const nums=s=>(norm(s).match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function must(ok,msg){if(!ok)throw new Error(msg);}
function g(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b)[a,b]=[b,a%b];return a;}
class R{
 constructor(n,d=1){n=BigInt(n);d=BigInt(d);must(d!==0n,'zero denominator');if(d<0n){n=-n;d=-d;}const z=g(n,d);this.n=n/z;this.d=d/z;}
 plus(b){b=R.of(b);return new R(this.n*b.d+b.n*this.d,this.d*b.d);}
 minus(b){b=R.of(b);return new R(this.n*b.d-b.n*this.d,this.d*b.d);}
 times(b){b=R.of(b);return new R(this.n*b.n,this.d*b.d);}
 over(b){b=R.of(b);return new R(this.n*b.d,this.d*b.n);}
 equal(b){b=R.of(b);return this.n===b.n&&this.d===b.d;}
 text(){return this.d===1n?String(this.n):`${this.n}/${this.d}`;}
 static of(x){return x instanceof R?x:new R(x);}
}
function rat(s){s=norm(s).trim();must(/^-?\d+(?:\/\d+)?$/.test(s),'fraction answer syntax');const a=s.split('/');return new R(a[0],a[1]||1);}
function poly(s){
 s=norm(s).replace(/^y\s*=\s*/,'').replace(/\s/g,'');must(/^[\d+x²-]+$/.test(s),`poly syntax ${s}`);
 const out=[0,0,0];
 for(const t of s.match(/[+-]?[^+-]+/g)||[]){const power=t.includes('x²')?2:t.includes('x')?1:0;let a=t.replace(/x²|x/g,'');if(a===''||a==='+')a='1';if(a==='-')a='-1';out[2-power]+=Number(a);}
 return out;
}
function mat(s,re){const m=norm(s).match(re);must(m,`题干解析失败: ${s}`);return m.slice(1);}
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
const sum=a=>a.reduce((x,y)=>x+y,0);
function expectNumbers(q,v){must(eq(nums(q.answer),v),`答案数值 ${q.answer} != ${JSON.stringify(v)}`);return v;}
function expectRat(q,v){must(rat(q.answer).equal(v),`分数答案 ${q.answer} != ${v.text()}`);return v.text();}
function expectPoly(q,v){must(eq(poly(q.answer),v),`多项式答案 ${q.answer} != ${JSON.stringify(v)}`);return v;}
function readAndSolve(q){
 const s=norm(q.stem);let evidence, result, method;
 switch(q.family){
 case 'g6-telescoping-fractions':{
  const [a,b]=mat(s,/n = (\d+) 到 n = (\d+)/).map(Number);let total=new R(0);for(let n=a;n<=b;n++)total=total.plus(new R(1,n*(n+1)));
  result=expectRat(q,total);evidence={a,b,directSum:total.text()};method='由题干起止值逐项BigInt分数求和';break;}
 case 'g6-largest-square-tiles':{
  const [a,b]=nums(s);const candidates=range(1,Math.min(a,b)).filter(x=>a%x===0&&b%x===0);result=expectNumbers(q,[Math.max(...candidates)]);evidence={a,b,commonDivisors:candidates};method='由可见边长枚举全部公约数';break;}
 case 'g6-repeat-departures':{
  const [a,b]=nums(s);let t=1;while(t%a||t%b)t++;result=expectNumbers(q,[t]);evidence={a,b,firstCoincidence:t};method='逐分钟模拟可见发车周期';break;}
 case 'g6-fraction-remainder':{
  const [a,b,left]=nums(s);const total=new R(left*b,b-a);must(total.d===1n,'非整数本数');const N=Number(total.n);must(new R(N).minus(new R(N*a,b)).equal(left),'回代失败');result=expectNumbers(q,[N]);evidence={a,b,left,reconstructed:N};method='从题干分率求整体后回代剩余数量';break;}
 case 'g6-ratio-allocation':{
  const [total,a,b]=nums(s);const pairs=[];for(let x=1;x<total;x++)if(x*b===(total-x)*a)pairs.push([x,total-x]);must(pairs.length===1,'分配不唯一');result=expectNumbers(q,pairs[0]);evidence={total,a,b,allSolutions:pairs};method='枚举满足总量及比例的分配';break;}
 case 'g6-discount-reverse':{
  const [discount,paid]=nums(s);const solutions=[];for(let p=1;p<=paid*10;p++)if(new R(p*(100-discount),100).equal(paid))solutions.push(p);must(solutions.length===1,'原价不唯一');result=expectNumbers(q,solutions);evidence={discount,paid,solutions};method='枚举原价并正向计折扣';break;}
 case 'g6-missing-average':{
  const m=mat(s,/平均数是 (\d+)，其中四个数为 (.*?)。/),avg=Number(m[0]),data=nums(m[1]);must(data.length===4,'数据项数');const x=avg*5-sum(data);must(new R(sum(data)+x,5).equal(avg),'平均数不符');result=expectNumbers(q,[x]);evidence={avg,data,missing:x};method='题干数据求总和并重新检查平均数';break;}
 case 'g6-border-area':{
  const [L,W,t]=nums(s);must(L>2*t&&W>2*t,'中央退化');let n=0;for(let x=0;x<L;x++)for(let y=0;y<W;y++)if(x<t||y<t||x>=L-t||y>=W-t)n++;result=expectNumbers(q,[n]);evidence={L,W,t,borderCells:n};method='按可见尺寸逐平方米网格计数';break;}
 case 'g6-cube-cutting':{
  const [L,W,H,c]=nums(s);must([L,W,H].every(x=>x%c===0),'切割有余料');let n=0;for(let x=0;x<L;x+=c)for(let y=0;y<W;y+=c)for(let z=0;z<H;z+=c)n++;result=expectNumbers(q,[n]);evidence={L,W,H,c,cubes:n};method='按题干长度遍历三维小块';break;}
 case 'g6-consecutive-odd':{
  const [S]=nums(s),out=[];for(let a=1;a<S;a+=2)if(a+(a+2)+(a+4)===S)out.push(a+4);must(out.length===1,'奇数解不唯一');result=expectNumbers(q,out);evidence={S,largest:out};method='枚举连续正奇数并检验总和';break;}
 case 'g7-linear-brackets':{
  const [aa,bb,rhs]=mat(s,/(\d+)\(x \+ (\d+)\) = (.*?)。/),a=+aa,b=+bb,[_,c,d]=poly(rhs),out=[];must(a!==c,'退化方程');for(let x=-1000;x<=1000;x++)if(a*(x+b)===c*x+d)out.push(x);must(out.length===1,'方程解范围');result=expectNumbers(q,out);evidence={a,b,c,d,solutions:out};method='原括号方程逐候选代入，系数不等保证唯一';break;}
 case 'g7-tiered-fare':{
  const [km,base,rate,fee]=nums(s);const out=[];for(let d=km+1;d<1000;d++){let cost=base;for(let j=km+1;j<=d;j++)cost+=rate;if(cost===fee)out.push(d);}must(out.length===1,'里程不唯一');result=expectNumbers(q,out);evidence={km,base,rate,fee,solutions:out};method='按题干逐千米累加车费';break;}
 case 'g7-strict-integer-inequality':{
  const [left,cc]=mat(s,/满足 (.*?) < (-?\d+) 的最大整数/),[_,a,b]=poly(left),c=+cc;must(a>0,'符号方向');let last=null;for(let x=-1000;x<=1000;x++)if(a*x+b<c)last=x;must(last!==null&&a*(last+1)+b>=c,'最大值边界');result=expectNumbers(q,[last]);evidence={a,b,c,last};method='逐整数检验原严格不等式及后继值';break;}
 case 'g7-linear-system':{
  const [a,b,e,c,d,f]=nums(s);must(a*d-b*c!==0,'方程组不唯一');const out=[];for(let x=-100;x<=100;x++)for(let y=-100;y<=100;y++)if(a*x+b*y===e&&c*x+d*y===f)out.push([x,y]);must(out.length===1,'解缺失');result=expectNumbers(q,out[0]);evidence={coefficients:[[a,b,e],[c,d,f]],solutions:out};method='从最终两式提取系数，双重枚举并检验行列式';break;}
 case 'g7-polynomial-linear-coefficient':{
  const [a,b,c,d]=mat(s,/\((\d+)x \+ (\d+)\)\((\d+)x - (\d+)\)/).map(Number);const f=x=>(a*x+b)*(c*x-d),v=(f(1)-f(-1))/2;result=expectNumbers(q,[v]);evidence={a,b,c,d,atOne:f(1),atMinusOne:f(-1)};method='从原乘积在正负1的函数值提取奇次系数';break;}
 case 'g7-quadratic-factorization':{
  const [p]=mat(s,/把 (.*?) 分解因式/);const [A,B,C]=poly(p);const factors=[...norm(q.answer).matchAll(/\(x \+ (\d+)\)/g)].map(m=>+m[1]);must(A===1&&factors.length===2,'因式格式');const [r,t]=factors;const checks=[-7,0,11].map(x=>({x,left:A*x*x+B*x+C,right:(x+r)*(x+t)}));must(checks.every(x=>x.left===x.right),'因式恒等失败');result=factors;evidence={coefficients:[A,B,C],checks};method='解析最终因式答案，在三点验证至多二次多项式恒等';break;}
 case 'g7-power-laws':{
  const [a,m,b,n,c,d]=nums(s);must(a===b&&b===c&&m>=0&&n>=0&&d>=0,'幂条件');const numerator=BigInt(a)**BigInt(m)*BigInt(b)**BigInt(n),den=BigInt(c)**BigInt(d);must(numerator%den===0n,'结果非整数');const v=Number(numerator/den);result=expectNumbers(q,[v]);evidence={bases:[a,b,c],powers:[m,n,d],directResult:v};method='最终幂表达式逐项BigInt求幂整除';break;}
 case 'g7-coordinate-midpoint':{
  const [ax,ay,bx,by]=nums(s);const [x,y]=nums(q.answer);must(x-ax===bx-x&&y-ay===by-y,'中点向量失败');result=[x,y];evidence={A:[ax,ay],B:[bx,by],M:[x,y],AM:[x-ax,y-ay],MB:[bx-x,by-y]};method='从题干和答案坐标独立检查向量AM=MB';break;}
 case 'g7-adjacent-supplementary':{
  const parts=[...s.matchAll(/\(([^()]*)\)°/g)].map(x=>poly(x[1]));must(parts.length===2,'角度表达式');const [_,a,b]=parts[0],[__,c,d]=parts[1],out=[];for(let x=-100;x<=100;x++){const A=a*x+b,B=c*x+d;if(A>0&&B>0&&A+B===180)out.push(x);}must(out.length===1,'角方程不唯一');result=expectNumbers(q,out);evidence={parts,solutions:out};method='按题干角式枚举，检查两角为正且互补';break;}
 case 'g7-population-variance':{
  const [list]=mat(s,/求数据 (.*?) 的方差/),data=nums(list),n=data.length;const mean=new R(sum(data),n);let variance=new R(0);for(const x of data){const d=new R(x).minus(mean);variance=variance.plus(d.times(d));}variance=variance.over(n);result=expectRat(q,variance);evidence={data,mean:mean.text(),variance:variance.text()};method='从最终列表逐项求均值及偏差平方的精确分数平均';break;}
 case 'g8-simplify-radical':{
  const [N]=nums(s),[k,d]=nums(q.answer);must(k>0&&d>0&&k*k*d===N,'根式平方不符');for(let t=2;t*t<=d;t++)must(d%(t*t)!==0,'根式未最简');result=[k,d];evidence={N,k,d,squared:k*k*d};method='最终根式答案平方还原，穷举检查被开方数无平方因子';break;}
 case 'g8-square-root-integer-part':{
  const [N]=nums(s),[n]=nums(q.answer);must(n>=0&&n*n<=N&&(n+1)*(n+1)>N,'整数部分边界');result=[n];evidence={N,lowerSquare:n*n,upperSquare:(n+1)**2};method='直接检查答案整数平方的上下界';break;}
 case 'g8-rational-cancellation':{
  const [a,b,a2,c,a3]=nums(s);must(a===a2&&a===a3,'公因子不一致');const [v,excluded]=nums(q.answer);must(excluded===-a,'定义域错');const tests=[-a-3,-a-1,-a+2].map(x=>({x,result:new R((x+a)*(x+b)-(x+a)*(x+c),x+a).text()}));must(tests.every(t=>new R(v).equal(rat(t.result))),'约分结果错');result=[v,excluded];evidence={a,b,c,tests};method='提取最终分式、检查原分母零点和三点低次恒等式';break;}
 case 'g8-rational-equation':{
  const [aa,denom,cc,dd]=mat(s,/(\d+)\/\((.*?)\) = (\d+)\/(\d+)/),a=+aa,c=+cc,d=+dd,[_,u,v]=poly(denom);const out=[];for(let x=-1000;x<=1000;x++)if(u*x+v!==0&&new R(a,u*x+v).equal(new R(c,d)))out.push(x);must(out.length===1&&u*c!==0,'分式方程唯一性');result=expectNumbers(q,out);evidence={a,denominator:[u,v],c,d,solutions:out};method='从最终原式精确分数代入所有整数候选，排除禁值';break;}
 case 'g8-right-triangle-hypotenuse':{
  const [a,b]=nums(s),[c]=nums(q.answer);must(a>0&&b>0&&c>0&&c*c===a*a+b*b,'斜边约束');result=[c];evidence={legs:[a,b],hypotenuse:c,left:c*c,right:a*a+b*b};method='检查可见边长和最终答案的勾股约束及正值';break;}
 case 'g8-isosceles-altitude':{
  const [base,leg]=nums(s),[h]=nums(q.answer);must(base>0&&2*leg>base&&h>0,'三角形退化');must(new R(base*base,4).plus(h*h).equal(leg*leg),'高不符');result=[h];evidence={base,leg,h,halfBase:base/2};method='依据对称顶点坐标重建两腰，验证距离与非退化';break;}
 case 'g8-regular-polygon-turns':{
  const [angleText]=mat(s,/外角为 \((.*?)\)°/),angle=rat(angleText),[n]=nums(q.answer);must(n>=3&&angle.times(n).equal(360),'外角闭合失败');result=[n];evidence={angle:angle.text(),sides:n,total:angle.times(n).text()};method='最终边数乘精确外角验证一周闭合，检查至少三边';break;}
 case 'g8-similar-area-side':{
  const [A,B,a]=nums(s),[b]=nums(q.answer);must(A>0&&B>A&&a>0&&b>0&&A*b*b===B*a*a,'相似比约束');result=[b];evidence={A,B,a,b,areaCross:A*b*b,sideCross:B*a*a};method='将最终对应边回代相似面积与边长平方比例';break;}
 case 'g8-linear-function-two-points':{
  const [x1,y1,x2,y2]=nums(s),[A,k,b]=poly(q.answer);must(A===0&&x1!==x2&&k*x1+b===y1&&k*x2+b===y2,'一次函数回代');result=[k,b];evidence={points:[[x1,y1],[x2,y2]],answerCoefficients:[k,b]};method='独立解析最终函数式，回代题干两点并确认横坐标不同';break;}
 case 'g8-two-plan-threshold':{
  const [A,a,B,b]=nums(s);const out=[];for(let x=1;x<=1000;x++)if(A+a*x<=B+b*x)out.push(x);must(out.length&&b>a,'阈值不存在');result=expectNumbers(q,[out[0]]);evidence={A,a,B,b,first:out[0],previousCostA:out[0]>1?A+a*(out[0]-1):null};method='由两条最终收费函数逐小时比较，检查斜率保证持续成立';break;}
 case 'g9-quadratic-roots':{
  const [p]=mat(s,/方程 (.*?) = 0/),[A,B,C]=poly(p),D=B*B-4*A*C;must(A!==0&&D>=0,'二次方程条件');const roots=[(-B-Math.sqrt(D))/(2*A),(-B+Math.sqrt(D))/(2*A)].sort((a,b)=>a-b);result=expectNumbers(q,roots);evidence={coefficients:[A,B,C],discriminant:D,roots};method='从最终二次多项式系数独立套求根公式并比较两根';break;}
 case 'g9-discriminant-parameter':{
  const [bb]=mat(s,/x² \+ (\d+)x \+ m = 0/),b=+bb,[m]=nums(q.answer);const vertex=-b/2;must(vertex*vertex+b*vertex+m<0,'未有两交点');must(vertex*vertex+b*vertex+m+1>=0,'非最大整数');result=[m];evidence={b,m,vertexHeight:vertex*vertex+b*vertex+m,nextHeight:vertex*vertex+b*vertex+m+1};method='以最终整数参数检查顶点低于x轴，并排除下一整数';break;}
 case 'g9-root-symmetric-expression':{
  const [p]=mat(s,/方程 (.*?) = 0/),[A,B,C]=poly(p),D=B*B-4*A*C;must(D>=0,'非实根');const r=(-B-Math.sqrt(D))/(2*A),t=(-B+Math.sqrt(D))/(2*A);result=expectNumbers(q,[r*r+t*t]);evidence={coefficients:[A,B,C],roots:[r,t],directSquares:r*r+t*t};method='从最终题干显式求两根，再直接求平方和';break;}
 case 'g9-parabola-translation':{
  const [old,uu,vv]=mat(s,/y = (.*?) 向右平移 (\d+) 个单位，再向上平移 (\d+) 个单位/);const u=+uu,v=+vv,p=old.replace(/\s/g,'');let a,h,k;
  const m=p.match(/^(\d*)\(x([+-])(\d+)\)²\+(\d+)$/);
  if(m){a=+(m[1]||1);h=m[2]==='+'?-Number(m[3]):Number(m[3]);k=+m[4];}else{const co=poly(p);a=co[0];must(co[1]===0,'顶点式解析');h=0;k=co[2];}
  const f=x=>a*((x-u)-h)**2+k+v,C=f(0),A=(f(1)+f(-1)-2*C)/2,B=(f(1)-f(-1))/2,X=-B/(2*A),Y=f(X);result=expectNumbers(q,[X,Y]);evidence={a,h,k,u,v,recovered:[A,B,C],vertex:[X,Y]};method='题干函数按平移定义重建，由三点展开一般式求新顶点';break;}
 case 'g9-quadratic-three-conditions':{
  const pairs=[...s.matchAll(/\((-?\d+), (-?\d+)\)/g)].map(m=>[+m[1],+m[2]]);must(pairs.length===3,'三点不足');let A=new R(0),B=new R(0),C=new R(0);
  for(let j=0;j<3;j++){const[x,y]=pairs[j],[x1]=pairs[(j+1)%3],[x2]=pairs[(j+2)%3];const k=new R(y,(x-x1)*(x-x2));A=A.plus(k);B=B.plus(k.times(-(x1+x2)));C=C.plus(k.times(x1*x2));}
  must([A,B,C].every(x=>x.d===1n),'非整数系数');const coeff=[A,B,C].map(x=>Number(x.n));result=expectPoly(q,coeff);evidence={points:pairs,lagrangeCoefficients:coeff};method='从最终三点用拉格朗日插值求系数，独立于零点式和高斯消元';break;}
 case 'g9-inverse-linear-intersection':{
  const [kk,cc]=mat(s,/y = (\d+)\/x 与 y = x \+ (\d+)/),K=+kk,c=+cc;const D=c*c+4*K,x=(-c+Math.sqrt(D))/2;must(x>0&&x+c>0,'非第一象限');result=expectNumbers(q,[x,x+c]);evidence={K,c,discriminant:D,intersection:[x,x+c]};method='从最终函数联立，求根公式选择唯一正根';break;}
 case 'g9-two-draws-without-replacement':{
  const [r,b]=nums(s),N=r+b;let all=0,ok=0;for(let a=0;a<N;a++)for(let c=0;c<N;c++)if(a!==c){all++;if((a<r)===(c<r))ok++;}const p=new R(ok,all);result=expectRat(q,p);evidence={r,b,orderedTotal:all,sameColor:ok};method='按最终球数完整枚举不放回有序抽取';break;}
 case 'g9-two-independent-numbers':{
  const [nn,tt]=mat(s,/从1至(\d+)的整数.*和恰好为(\d+)/),n=+nn,target=+tt;let ok=0;for(let a=1;a<=n;a++)for(let b=1;b<=n;b++)if(a+b===target)ok++;const p=new R(ok,n*n);result=expectRat(q,p);evidence={n,target,orderedTotal:n*n,favorable:ok};method='从最终范围双循环枚举有放回独立样本';break;}
 case 'g9-remainder-search':{
  const[m,a,n,b]=mat(s,/N除以(\d+)余(\d+)，除以(\d+)余(\d+)/).map(Number);must(a>=0&&a<m&&b>=0&&b<n,'余数越界');let smallest=null;for(let x=1;x<=m*n;x++)if(x%m===a&&x%n===b){smallest=x;break;}must(smallest!==null,'无解');result=expectNumbers(q,[smallest]);evidence={m,a,n,b,smallest};method='最终两组模数余数直接穷举最小正整数';break;}
 case 'g9-integer-product-maximum':{
  const [nn]=mat(s,/x \+ y = (\d+)/),N=+nn;let max=-1,pair=null;for(let x=1;x<=N-x;x++){const y=N-x,p=x*y;if(p>max){max=p;pair=[x,y];}}result=expectNumbers(q,[max,...pair]);evidence={N,max,pair};method='最终固定和下完整枚举无序正整数对及乘积';break;}
 default:throw new Error(`没有最终题面解析器: ${q.family}`);
 }
 return {id:q.id,family:q.family,status:'passed',method,evidence,result,checkedAt:DATE,contentSha256:crypto.createHash('sha256').update(JSON.stringify(q)).digest('hex')};
}
function main(){
 const questions=JSON.parse(fs.readFileSync(path.join(DIR,'questions.json'),'utf8'));
 must(questions.length===1000,'最终题数不为1000');
 const results=questions.map(q=>{try{return readAndSolve(q);}catch(e){throw new Error(`${q.id}: ${e.message}`);}});
 const report={checkedAt:DATE,questionCount:questions.length,passed:results.length,failed:0,input:'questions.json visible stems and answers; no generation audit values read',results};
 fs.writeFileSync(path.join(DIR,'verify-audit.json'),JSON.stringify(report,null,2)+'\n','utf8');
 console.log(`PASS: ${results.length}/${questions.length} final visible question texts independently parsed and mathematically rechecked.`);
}
if(require.main===module)main();
module.exports={readAndSolve};
