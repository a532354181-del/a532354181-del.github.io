'use strict';
// Independent final-text solver. No import of generation parameters or audit answers.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const ROOT=__dirname,DATE='2026-12-09';
const questions=JSON.parse(fs.readFileSync(path.join(ROOT,'questions.json'),'utf8'));
const contentHash=q=>crypto.createHash('sha256').update(JSON.stringify({stem:q.stem,options:q.options,answer:q.answer,analysis:q.analysis})).digest('hex');
const match=(s,re)=>{const m=s.match(re);assert(m,'题面解析失败：'+s);return m.slice(1);};
const nums=(s,re)=>match(s,re).map(Number);
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const fraction=(a,b)=>{const g=gcd(a,b);a/=g;b/=g;return b===1?String(a):`${a}/${b}`;};
function choose(n,k){if(n<k)return 0;let out=1;for(let j=0;j<k;j++)out=out*(n-j)/(j+1);return out;}
const days=['星期一','星期二','星期三','星期四','星期五','星期六','星期日'];
const results=[];
for(const q of questions){
 assert.equal(q.contentHash,contentHash(q),q.id+' 内容哈希不符');
 assert(q.origin==='original'&&q.stage==='小学'&&q.year===null&&q.family.startsWith('r4-'));
 assert(Array.isArray(q.options)&&q.options.length===0&&q.analysis.length>=2);
 const s=q.stem;let expected,method,evidence;
 switch(q.family){
 case 'r4-neighbor-integers':{
  const [n]=nums(s,/^与(\d+)相邻的前一个整数和后一个整数各是多少？按从小到大的顺序回答。$/);const below=[],above=[];for(let v=0;v<=n+2;v++){if(v<n)below.push(v);if(v>n)above.push(v);}expected=`${Math.max(...below)}、${Math.min(...above)}`;method='从最终整数左右候选集合取紧邻边界';evidence={n,previous:Math.max(...below),next:Math.min(...above)};break;}
 case 'r4-digit-card-extremes':{
  const [raw]=match(s,/^有三张数字卡，分别写着(\d、\d、\d)。任选两张，每张最多用一次，组成两位数。能组成的最小数和最大数分别是多少？$/),digits=raw.split('、').map(Number),all=[];assert(new Set(digits).size===3&&digits.every(x=>x>=1&&x<=9));for(let x=0;x<3;x++)for(let y=0;y<3;y++)if(x!==y)all.push(digits[x]*10+digits[y]);all.sort((a,b)=>a-b);expected=`${all[0]}、${all.at(-1)}`;method='从题干的三张卡完整枚举所有有序选法';evidence={digits,all};break;}
 case 'r4-swap-positions':{
  const [a,b]=nums(s,/^10名同学排成一列，从前往后数，甲站第(\d+)，乙站第(\d+)。甲、乙只交换彼此的位置，其他人不动。交换后甲、乙各站第几？$/);assert(a!==b&&a>=1&&a<=10&&b>=1&&b<=10);const people=Array(10).fill('其他');people[a-1]='甲';people[b-1]='乙';const temp=people[a-1];people[a-1]=people[b-1];people[b-1]=temp;expected=`甲第${people.indexOf('甲')+1}，乙第${people.indexOf('乙')+1}。`;method='给题面位置放入人物标签，实际交换再查找';evidence={a,b,people};break;}
 case 'r4-equalize-transfer':{
  const [a,b]=nums(s,/^甲堆有(\d+)颗珠子，乙堆有(\d+)颗珠子。只从甲堆向乙堆移珠子，要移几颗才能使两堆一样多？$/),valid=[];for(let k=0;k<=a;k++)if(a-k===b+k)valid.push(k);assert.equal(valid.length,1);expected=valid[0]+'颗';method='枚举所有合法转移数并检验两堆同时变化';evidence={a,b,valid};break;}
 case 'r4-reverse-distribution':{
  const [added,people,each]=nums(s,/^一个盒子里原有一些糖，先放入(\d+)颗，再把盒中所有糖平均分给(\d+)人，每人得到(\d+)颗，没有剩余。盒子原有多少颗糖？$/);let total=0;for(let p=0;p<people;p++)total+=each;const original=total-added;assert(original>=0);expected=original+'颗';method='从各人实际所得累加总量，再逆撤销后来加入量';evidence={added,people,each,original};break;}
 case 'r4-calendar-weekends':{
  const [n,w]=match(s,/^某个月一共有(\d+)天，这个月的1号是(星期[一二三四五六日])。这个月的星期六和星期日合起来一共有多少天？$/),N=Number(n),start=days.indexOf(w),dates=[];assert(N>=28&&N<=31&&start>=0);let weekday=start;for(let date=1;date<=N;date++){if(weekday===5||weekday===6)dates.push(date);weekday++;if(weekday===7)weekday=0;}expected=dates.length+'天';method='从1号逐日推进星期，收集所有周六周日日期';evidence={N,start,dates};break;}
 case 'r4-shared-matchsticks':{
  const [n]=nums(s,/^用等长火柴摆(\d+)个一样大的正方形，排成直的一行；每个相邻正方形共用完整的一条边，除此之外没有重合。每条边只用1根火柴，共需多少根？$/);let horizontal=0,vertical=0;for(let x=0;x<n;x++)horizontal+=2;for(let x=0;x<=n;x++)vertical++;expected=(horizontal+vertical)+'根';method='按上下水平边与所有竖直边分别直接枚举';evidence={n,horizontal,vertical};break;}
 case 'r4-coin-combinations':{
  const [money]=nums(s,/^只用2元和5元的代币，恰好凑成(\d+)元。每种代币都可以不用，不区分同面额代币，也不计摆放顺序。一共有多少种组合？$/),solutions=[];for(let two=0;two*2<=money;two++)for(let five=0;five*5<=money;five++)if(two*2+five*5===money)solutions.push({two,five});expected=solutions.length+'种';method='二维穷举非负整数组合，不采用生成器奇偶计数公式';evidence={money,solutions};break;}
 case 'r4-pigeonhole-socks':{
  const [colors,each,target]=nums(s,/^袋中有(\d+)种颜色的袜子，每种(\d+)只。不看颜色，每次取1只且不放回。至少取多少只，才能保证其中有某一种颜色的袜子不少于(\d+)只？$/);assert(colors>=1&&each>=target&&target>=2);const maxFail=Array(colors).fill(target-1).reduce((s,x)=>s+x,0);expected=(maxFail+1)+'只';method='每种颜色在失败状态最多target−1只，构造最大失败分布并加1';evidence={colors,each,target,maxFail,feasibleCounterexample:true};break;}
 case 'r4-fraction-order':{
  const [a,b,c,d,a2,b2,c2,d2]=nums(s,/^比较(\d+)\/(\d+)与(\d+)\/(\d+)的大小，在“(\d+)\/(\d+) □ (\d+)\/(\d+)”的方框里填“＜”“＞”或“＝”。$/);assert(a===a2&&b===b2&&c===c2&&d===d2&&b>0&&d>0);const left=a*d,right=c*b;expected=left<right?'＜':left>right?'＞':'＝';method='从最终两个分数分别提取分子分母并比较整数交叉乘积';evidence={a,b,c,d,left,right};break;}
 case 'r4-grid-rectangles':{
  const [rows,cols]=nums(s,/^一个方格图有(\d+)行、(\d+)列小正方形。只把边完全落在网格线上、边与外框平行的长方形计入，正方形也算长方形。图中共有多少个长方形？$/);let count=0;for(let top=0;top<rows;top++)for(let bottom=top+1;bottom<=rows;bottom++)for(let left=0;left<cols;left++)for(let right=left+1;right<=cols;right++)count++;expected=count+'个';method='四重循环枚举四条不同边界，不使用选线公式';evidence={rows,cols,count};break;}
 case 'r4-page-digit-count':{
  const [last,digit]=nums(s,/^一本册子的页码从1写到(\d+)，每个页码按通常十进制写法，不在前面补0。数字(\d)在这些页码中一共出现多少次？同一页码中出现两次要计两次。$/);assert(last>0&&digit>=0&&digit<=9);let total=0;for(let p=1;p<=last;p++){let value=p;while(value>0){if(value%10===digit)total++;value=Math.floor(value/10);}}expected=total+'次';method='对每个最终页码用余10和除10逐位读取，统计重复位';evidence={last,digit,total};break;}
 case 'r4-two-club-overlap':{
  const [A,B,both]=nums(s,/^参加阅读活动的有(\d+)人，参加绘画活动的有(\d+)人，其中两项都参加的有(\d+)人。至少参加这两项活动中一项的共有多少人？$/);assert(both<=Math.min(A,B));const onlyA=A-both,onlyB=B-both;expected=(onlyA+onlyB+both)+'人';method='分解成只读、只画、两项都参加三个互斥区域';evidence={A,B,both,onlyA,onlyB};break;}
 case 'r4-staircase-routes':{
  const [height,jump]=nums(s,/^有(\d+)级台阶，每一步只允许向上走1级或(\d+)级，要恰好到顶。走过的步长先后顺序不同就算不同走法。一共有多少种走法？$/);assert(jump>=2);let total=0;const counts=[];for(let large=0;large*jump<=height;large++){const small=height-large*jump,ways=choose(small+large,large);counts.push({large,small,ways});total+=ways;}expected=total+'种';method='按大步的个数分类，枚举这些大步在全部步数中的位置';evidence={height,jump,counts,total};break;}
 case 'r4-heads-and-legs':{
  const [heads,legs]=nums(s,/^笼中只有鸡和兔，共(\d+)个头、(\d+)条腿。每只鸡2条腿，每只兔4条腿。鸡和兔各有多少只？$/),pairs=[];for(let chicken=0;chicken<=heads;chicken++)for(let rabbit=0;rabbit<=heads;rabbit++)if(chicken+rabbit===heads&&2*chicken+4*rabbit===legs)pairs.push([chicken,rabbit]);assert.equal(pairs.length,1);expected=`鸡${pairs[0][0]}只，兔${pairs[0][1]}只`;method='从最终总头数、总腿数二维枚举所有非负整数解';evidence={heads,legs,pairs};break;}
 case 'r4-future-age-ratio':{
  const [diff,years]=nums(s,/^甲现在比乙大(\d+)岁。(\d+)年后，甲的年龄恰好是乙的3倍。甲、乙现在各多少岁？$/),solutions=[];for(let young=1;young<=diff;young++){const older=young+diff;if(older+years===3*(young+years))solutions.push([older,young]);}assert.equal(solutions.length,1);expected=`甲${solutions[0][0]}岁，乙${solutions[0][1]}岁`;method='枚举当前较小年龄并正向推进给定年数，回代两个条件';evidence={diff,years,solutions,uniqueFromNonzeroCoefficient:true};break;}
 case 'r4-catch-up-time':{
  const [gap,fast,slow]=nums(s,/^乙在甲前方(\d+)米。两人同时沿同一直线同向匀速前进，甲每分钟走(\d+)米，乙每分钟走(\d+)米，途中不停留。甲几分钟后首次追上乙？$/);assert(fast>slow&&gap>0);let A=0,B=gap,t=0;while(A<B){A+=fast;B+=slow;t++;assert(t<=1000);}assert.equal(A,B,'本批应为整分钟追及');expected=t+'分钟';method='以实际每分钟位移同步模拟两人位置并检查第一次相等';evidence={gap,fast,slow,t,meetingLocation:A};break;}
 case 'r4-missing-divisible-digit':{
  const [h,u,hAgain,uAgain]=nums(s,/^三位数(\d)□(\d)的百位是(\d)、个位是(\d)，方框表示一个0至9的数字。方框填哪些数字时，这个三位数能被9整除？按从小到大写出全部答案。$/);assert(h===hAgain&&u===uAgain&&h>=1);const digits=[];for(let t=0;t<=9;t++){const value=100*h+10*t+u;if(value%9===0)digits.push(t);}expected=digits.join('、');method='直接组成十个候选三位数逐个做整数除法，保留全部解';evidence={h,u,digits};break;}
 case 'r4-perimeter-area-maximum':{
  const [P]=nums(s,/^一个长方形的周长是(\d+)厘米，两条邻边的长度都必须是正整数厘米，允许正方形。怎样取这两条边才能使面积最大？求最大面积，边长先写较短者。$/);let best=-1,pairs=[];for(let w=1;w<=P;w++)for(let l=w;l<=P;l++)if(2*(w+l)===P){const area=w*l;if(area>best){best=area;pairs=[[w,l]];}else if(area===best)pairs.push([w,l]);}assert.equal(pairs.length,1);expected=`${pairs[0][0]}厘米和${pairs[0][1]}厘米；${best}平方厘米`;method='由最终周长完整枚举所有整数无序邻边对及面积，排除并列遗漏';evidence={P,best,pairs};break;}
 case 'r4-one-true-box':{
  const [n,target]=nums(s,/^编号1至(\d+)的盒子中，只有一个藏着奖品。三句话分别是：①奖品在1号盒；②奖品不在(\d+)号盒；③奖品不在1号盒。已知恰好一句是真话，奖品在哪个盒子里？$/);assert(target>=1&&target<=n);const valid=[];for(let prize=1;prize<=n;prize++){const truths=[prize===1,prize!==target,prize!==1];if(truths.filter(Boolean).length===1)valid.push(prize);}assert.equal(valid.length,1);expected=valid[0]+'号盒';method='按每个候选奖品位置计算三句话的真值，要求真话恰一条';evidence={n,target,valid};break;}
 case 'r4-shortest-grid-paths':{
  const [right,up]=nums(s,/^在网格上，从起点到终点需要向右走(\d+)格、向上走(\d+)格。每步只能向右或向上走1格，不可回头。不同先后步序算不同路线，共有多少条路线？$/);function walk(x,y){if(x===right&&y===up)return 1;return(x<right?walk(x+1,y):0)+(y<up?walk(x,y+1):0);}const total=walk(0,0);expected=total+'条';method='直接枚举每条只右上移动的完整路径，不读取生成器递推表';evidence={right,up,total};break;}
 case 'r4-combined-work':{
  const [A,B]=nums(s,/^完成同一项工作，甲单独做需要(\d+)小时，乙单独做需要(\d+)小时。两人的工作效率各自保持不变，同时合作且互不妨碍，完成这项工作需要多少小时？答案写成整数或最简分数。$/);assert(A>0&&B>0);const unit=gcd(A,B),common=A/unit*B,rateA=common/A,rateB=common/B;expected=fraction(common,rateA+rateB)+'小时';method='把工作总量定为两个单独用时的最小公倍数，算整数效率后除以效率和';evidence={A,B,totalWorkUnits:common,rateA,rateB};break;}
 case 'r4-water-displacement':{
  const [l,w,before,after]=nums(s,/^一个长方体水槽内部长(\d+)厘米、宽(\d+)厘米，原来水深(\d+)厘米。放入一个不吸水的物体并使它完全浸没后，水深变成(\d+)厘米，没有水溢出。这个物体的体积是多少立方厘米？$/);assert(after>before&&l>0&&w>0);let volume=0;for(let z=before;z<after;z++)for(let x=0;x<l;x++)for(let y=0;y<w;y++)volume++;expected=volume+'立方厘米';method='逐层枚举新增水位范围内的单位体积格，利用完全浸没条件';evidence={l,w,before,after,volume};break;}
 case 'r4-painted-cube-two-faces':{
  const [n,total]=nums(s,/^一个大正方体的六个面全部涂色，再沿每条棱等分为(\d+)段，切成(\d+)个相同的小正方体。恰好有两个面涂色的小正方体有多少个？$/);assert(n>=2&&n**3===total);let count=0;for(let x=0;x<n;x++)for(let y=0;y<n;y++)for(let z=0;z<n;z++){let faces=0;for(const k of [x,y,z]){if(k===0)faces++;if(k===n-1)faces++;}if(faces===2)count++;}expected=count+'个';method='最终边分段数构造全部小立方体，逐块计算暴露于外表面的面数';evidence={n,total,count};break;}
 case 'r4-round-trip-average':{
  const [distance,v1,v2]=nums(s,/^一条路线单程长(\d+)米。去程速度是每分钟(\d+)米，原路返回的速度是每分钟(\d+)米，途中没有停留。整个往返过程的平均速度是多少米\/分钟？答案写成整数或最简分数。$/);assert(distance>0&&v1>0&&v2>0);const common=v1*v2/gcd(v1,v2),timeNumerator=distance*(common/v1)+distance*(common/v2);expected=fraction(2*distance*common,timeNumerator)+'米/分钟';method='用共同时间分母精确相加两段实际用时，再取总路程与总用时之比';evidence={distance,v1,v2,timeNumerator,timeDenominator:common};break;}
 case 'r4-successive-fraction-removal':{
  const [total,d1,d2]=nums(s,/^盒中原有(\d+)颗珠子，第一次取出原有总数的1\/(\d+)，第二次取出第一次取出后剩余珠子的1\/(\d+)。两次取出后还剩多少颗？$/);assert(d1>=2&&d2>=2&&total%d1===0);const first=total/d1,remaining=total-first;assert(remaining%d2===0);const second=remaining/d2;expected=(remaining-second)+'颗';method='按题干顺序执行两次取出，第二次重新确定整体并检查颗数整数';evidence={total,d1,d2,first,remaining,second};break;}
 case 'r4-bounded-distributions':{
  const [total,cap]=nums(s,/^把(\d+)颗相同的糖全部分给甲、乙、丙三人，每人至少1颗、最多(\d+)颗。不区分糖的个体，三人的所得数量不同就算不同方案，共有多少种方案？$/);let count=0;const triples=[];for(let a=1;a<=cap;a++)for(let b=1;b<=cap;b++)for(let c=1;c<=cap;c++)if(a+b+c===total){count++;triples.push([a,b,c]);}assert(count>0);expected=count+'种';method='完整枚举三个有姓名接收者的合法有序三元组';evidence={total,cap,count,triples};break;}
 case 'r4-light-counterfeit-weighing':{
  const [n]=nums(s,/^有(\d+)枚外观相同的硬币，其中恰有1枚假币，已知假币比真币轻，所有真币同重。只用没有砝码的两盘天平，要保证在最坏情况下找出假币，至少需要称几次？每次可按之前结果调整方案。$/);assert(n>=2);let capacity=1,minimum=0;while(capacity<n){capacity*=3;minimum++;}let candidate=n;const splitTrace=[];while(candidate>1){const q0=Math.floor(candidate/3),rem=candidate%3,left=rem===2?q0+1:q0,right=left,unweighed=candidate-left-right;assert(left===right&&left>0&&unweighed>=0);splitTrace.push([left,right,unweighed]);candidate=Math.max(left,right,unweighed);}assert(splitTrace.length===minimum);expected=minimum+'次';method='三结果信息容量给下界；实际构造两盘等枚数的分组并跟踪最坏分支，证实可达到';evidence={n,capacity,lowerCapacity:capacity/3,splitTrace};break;}
 case 'r4-clock-hand-angle':{
  const [hour,minute]=nums(s,/^一个正常走时的12小时钟表在(\d+)时(\d+)分，时针和分针之间较小的夹角是多少度？时针在两整点之间也均匀移动。$/);assert(hour>=1&&hour<=12&&minute>=0&&minute<60);const h=(60*(hour%12)+minute)%720,m=12*minute,delta=Math.abs(h-m),halfUnits=Math.min(delta,720-delta);assert(halfUnits%2===0,'本批为整数角');expected=(halfUnits/2)+'度';method='在720个半度刻度上定位两指针，以环上两条路径的较短者求角';evidence={hour,minute,hourHalfDegreePosition:h,minuteHalfDegreePosition:m,halfUnits};break;}
 case 'r4-cut-surface-increase':{
  const [l,w,h,n,nAgain]=nums(s,/^一个长方体长(\d+)厘米、宽(\d+)厘米、高(\d+)厘米。沿垂直于长边的方向平行切割，把长等分成(\d+)段，得到(\d+)个小长方体，不损失材料。所有小长方体的表面积之和比原来增加多少平方厘米？$/);assert(n===nAgain&&n>=2&&l>0&&w>0&&h>0);const before=2*(l*w+l*h+w*h),after=2*l*w+2*l*h+2*n*w*h;expected=(after-before)+'平方厘米';method='四个侧面总面积守恒，另计算各小块两个端面总面积，比较分割前后总表面积';evidence={l,w,h,n,before,after};break;}
 default:throw new Error('缺少最终题面解算器：'+q.family);
 }
 assert.equal(q.answer,expected,`${q.id} 答案不符\n${q.stem}\n实际 ${q.answer}\n预期 ${expected}`);
 results.push({id:q.id,family:q.family,status:'passed',method,checkedAt:DATE,contentHash:contentHash(q),independentAnswer:expected,source:'questions.json visible stem',evidence});
}
assert.equal(results.length,600);assert.equal(new Set(questions.map(q=>q.id)).size,600);assert.equal(new Set(questions.map(q=>q.stem)).size,600);
const familyCounts={};questions.forEach(q=>familyCounts[q.family]=(familyCounts[q.family]||0)+1);assert.equal(Object.keys(familyCounts).length,30);assert(Object.values(familyCounts).every(n=>n===20));
const report={checkedAt:DATE,total:600,passed:600,failed:0,input:'questions.json.stem/options/answer/analysis',contentHashFields:['stem','options','answer','analysis'],independentOfGenerator:true,limits:['从最终题面读取条件并按数学结构重解；不读取audit参数。','哈希覆盖题干、选项、答案、解析以确认核验对应内容；哈希本身不是数学正确性的证明。','数学程序校验不等于教师逐题审定；年级为练习编排建议。'],familyCounts,results};
fs.writeFileSync(path.join(ROOT,'verify-audit.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({total:600,passed:600,failed:0,families:30,contentHash:'stem/options/answer/analysis'}));
