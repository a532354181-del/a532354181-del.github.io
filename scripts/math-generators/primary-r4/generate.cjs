'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const OUT=__dirname,DATE='2026-12-09';
const grades=['一年级','二年级','三年级','四年级','五年级'];
const questions=[],papers=[],results=[],coverage=[];
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const fraction=(a,b)=>{const g=gcd(a,b);return b/g===1?String(a/g):`${a/g}/${b/g}`;};
const sum=a=>a.reduce((s,x)=>s+x,0);
const choose=(n,k)=>{if(n<k||n<0)return 0;let v=1;for(let j=1;j<=k;j++)v=v*(n-j+1)/j;return v;};
const contentHash=q=>crypto.createHash('sha256').update(JSON.stringify({stem:q.stem,options:q.options,answer:q.answer,analysis:q.analysis})).digest('hex');
const rec=(stem,answer,analysis,params,method,checks,evidence)=>({stem,answer,analysis,params,method,checks,evidence});
function family(grade,key,title,topics,difficulty,difference,make){
 const id='r4-'+key,paperId='primary-r4-paper-'+key;
 coverage.push({family:id,title,grade:grades[grade-1],count:20,differenceFromPrevious:difference,topics,difficulty});
 papers.push({id:paperId,title:`本站原创·${grades[grade-1]}·${title}`,stage:'小学',grade:grades[grade-1],year:null,district:'通用练习（非上海真题）',examType:'原创专项练习',publisher:'本站原创',url:'https://a532354181-del.github.io/math-quality.html',kind:'本站原创',note:'本站新编专项练习，非上海真题、非商业练习册摘录。年级仅为练习编排建议；提高和拓展题不代表学校统一教学进度。'});
 for(let i=0;i<20;i++){
  const r=make(i);assert(r.checks.length&&r.checks.every(v=>v===true),id+' '+i+' generation check');
  const q={id:`primary-r4-${key}-${String(i+1).padStart(2,'0')}`,paperId,number:String(i+1),stage:'小学',grade:grades[grade-1],year:null,type:'解答题',topics,stem:r.stem,options:[],answer:r.answer,analysis:r.analysis,sourceNote:`本站原创变式：${title}；并非上海真题或练习册摘录。`,origin:'original',family:id,difficulty,practiceTrack:difficulty==='拓展'?(grade>=4?'小升初拓展':'思维拓展'):'专项练习',verified:true,verification:{method:r.method,status:'passed',checkedAt:DATE}};
  q.contentHash=contentHash(q);questions.push(q);
  results.push({id:q.id,family:id,status:'passed',method:r.method,checkedAt:DATE,params:r.params,answer:r.answer,checks:r.checks,evidence:r.evidence,contentHash:q.contentHash});
 }
}

family(1,'neighbor-integers','相邻整数',['数感','相邻数'],'基础','旧库数位组成与三数排序；本类确定前驱和后继两个边界。',i=>{
 const n=11+i,a=n-1,b=n+1;
 return rec(`与${n}相邻的前一个整数和后一个整数各是多少？按从小到大的顺序回答。`,`${a}、${b}`,[`前一个整数比${n}少1，是${a}。`,`后一个整数比${n}多1，是${b}。`],{n},'整数相邻差与中间值复核',[a+1===n&&b-1===n,b-a===2],{previous:a,next:b});
});
const digitTriples=[];for(let a=1;a<=7;a++)for(let b=a+1;b<=7;b++)for(let c=b+1;c<=7;c++)digitTriples.push([a,b,c]);
family(1,'digit-card-extremes','数字卡组数的极值',['数感','数字排列'],'提高','从三个不同数字中选两个并安排数位，是选择排列的极值，不是已知数位直接组成数。',i=>{
 const digits=digitTriples[i],small=digits[0]*10+digits[1],big=digits[2]*10+digits[1],all=[];for(const a of digits)for(const b of digits)if(a!==b)all.push(10*a+b);
 return rec(`有三张数字卡，分别写着${digits.join('、')}。任选两张，每张最多用一次，组成两位数。能组成的最小数和最大数分别是多少？`,`${small}、${big}`,[`最小数先选最小的十位${digits[0]}，再选剩下最小的个位${digits[1]}，得到${small}。`,`最大数先选最大的十位${digits[2]}，再选剩下最大的个位${digits[1]}，得到${big}。`],{digits},'枚举全部六个不重复用卡的排列后取极值',[Math.min(...all)===small,Math.max(...all)===big,new Set(all).size===6],{allNumbers:all});
});
family(1,'swap-positions','交换队列位置',['位置','逻辑'],'基础','旧库由前后序号求队长；本类跟踪交换后两个人的位置。',i=>{
 const a=1+i%5,b=6+Math.floor(i/5),line=Array.from({length:10},(_,j)=>j+1);[line[a-1],line[b-1]]=[line[b-1],line[a-1]];
 return rec(`10名同学排成一列，从前往后数，甲站第${a}，乙站第${b}。甲、乙只交换彼此的位置，其他人不动。交换后甲、乙各站第几？`,`甲第${b}，乙第${a}。`,[`甲走到乙原来的位置，所以甲变成第${b}。`,`乙走到甲原来的位置，所以乙变成第${a}。`],{a,b},'用十个位置的数组实际交换并重新查找',[line.indexOf(a)+1===b,line.indexOf(b)+1===a],{positionAfterSwap:{A:b,B:a}});
});
family(1,'equalize-transfer','移物使两堆一样多',['数量关系','守恒'],'提高','旧库比较差或由和差分配；本类每移动一件同时改变两堆，求最小转移量。',i=>{
 const b=2+i%5,k=1+Math.floor(i/5),a=b+2*k,target=a-k,valid=[];for(let n=0;n<=a;n++)if(a-n===b+n)valid.push(n);
 return rec(`甲堆有${a}颗珠子，乙堆有${b}颗珠子。只从甲堆向乙堆移珠子，要移几颗才能使两堆一样多？`,`${k}颗`,[`移${k}颗后，甲堆有${a} − ${k} = ${target}（颗）。`,`乙堆有${b} + ${k} = ${target}（颗），两堆相等；少移或多移都不相等。`],{a,b},'枚举可移动颗数，确认相等条件只有一个解',[valid.length===1&&valid[0]===k,a+b===2*target],{validTransfers:valid});
});

family(2,'reverse-distribution','倒推原有数量',['逆向思考','两步应用'],'提高','先增加后平均分，反向恢复初始量；不同于直接求每份或求剩余。',i=>{
 const add=2+i%4,people=2+Math.floor(i/4),each=4+i%3,original=people*each-add;
 return rec(`一个盒子里原有一些糖，先放入${add}颗，再把盒中所有糖平均分给${people}人，每人得到${each}颗，没有剩余。盒子原有多少颗糖？`,`${original}颗`,[`分糖时共有${people} × ${each} = ${people*each}（颗）。`,`去掉后来放入的${add}颗，原有${people*each} − ${add} = ${original}（颗）。`],{add,people,each},'将候选原有量按原操作正向还原，检查平均分及余数',[original>0,(original+add)/people===each,(original+add)%people===0],{restoredTotal:original+add});
});
const weekdays=['星期一','星期二','星期三','星期四','星期五','星期六','星期日'];
family(2,'calendar-weekends','日历中的周末天数',['周期','日历计数'],'提高','旧库循环图形只问指定位置；本类计数完整月份中两类星期出现的总次数并处理末尾不足一周。',i=>{
 const start=i%7,days=28+Math.floor(i/7),extra=Array.from({length:days%7},(_,j)=>(start+j)%7).filter(d=>d>=5).length,answer=2*Math.floor(days/7)+extra,weekendDates=[];for(let date=1;date<=days;date++)if((start+date-1)%7>=5)weekendDates.push(date);
 return rec(`某个月一共有${days}天，这个月的1号是${weekdays[start]}。这个月的星期六和星期日合起来一共有多少天？`,`${answer}天`,[`${days}天包含${Math.floor(days/7)}个完整星期，每个完整星期有2天周末，共${2*Math.floor(days/7)}天。`,`末尾还余${days%7}天，其中周末有${extra}天，所以合计${answer}天。`],{start,days},'逐日列出全部周末日期，与整周加末尾余天方法核对',[weekendDates.length===answer],{weekendDates});
});
family(2,'shared-matchsticks','共边正方形的火柴数',['图形计数','共边'],'提高','计数共享边所需材料，不是矩形周长或单位方格面积。',i=>{
 const n=2+i,answer=3*n+1,edges=new Set();for(let x=0;x<n;x++){edges.add(`h${x},0`);edges.add(`h${x},1`);edges.add(`v${x}`);edges.add(`v${x+1}`);}
 return rec(`用等长火柴摆${n}个一样大的正方形，排成直的一行；每个相邻正方形共用完整的一条边，除此之外没有重合。每条边只用1根火柴，共需多少根？`,`${answer}根`,[`第1个正方形用4根，每增加1个正方形，共用1条边，只需添3根。`,`共需4 + ${n-1} × 3 = ${answer}（根）。`],{n},'建立每条水平边与竖直边的唯一标识，去重计数',[edges.size===answer],{uniqueEdges:edges.size});
});
family(2,'coin-combinations','两种面额的凑钱方案',['枚举','组合'],'拓展','不是已知件数求总价或找零；要求枚举所有面额组合的数量。',i=>{
 const money=10+i,maxFive=Math.floor(money/5),parity=money%2,count=Math.floor((maxFive-parity)/2)+1,solutions=[];for(let f=0;f*5<=money;f++)if((money-5*f)%2===0)solutions.push({two:(money-5*f)/2,five:f});
 return rec(`只用2元和5元的代币，恰好凑成${money}元。每种代币都可以不用，不区分同面额代币，也不计摆放顺序。一共有多少种组合？`,`${count}种`,[`依次试5元代币的枚数，可行枚数为${solutions.map(x=>x.five).join('、')}，其余金额均能用2元代币补足。`,`这些组合互不相同且没有遗漏，所以共有${count}种。`],{money},'逐个枚举5元枚数，检查余款为非负偶数',[solutions.length===count,solutions.every(s=>2*s.two+5*s.five===money)],{solutions});
});

family(3,'pigeonhole-socks','保证同色的最少抽取数',['抽屉原理','最坏情形'],'拓展','旧库进一法按总人数分车；本类依靠最坏颜色分布求必然保证。',i=>{
 const colors=2+i%5,target=2+Math.floor(i/5),each=target+2,answer=colors*(target-1)+1;
 return rec(`袋中有${colors}种颜色的袜子，每种${each}只。不看颜色，每次取1只且不放回。至少取多少只，才能保证其中有某一种颜色的袜子不少于${target}只？`,`${answer}只`,[`最坏时，每种颜色都只取到${target-1}只，共${colors} × ${target-1} = ${answer-1}只，仍没有达到要求。`,`再取1只，必有一种颜色达到${target}只，所以最少取${answer}只。`],{colors,target,each},'构造少一只仍失败的分布，并验证各色上限相加的必要性',[each>=target,colors*(target-1)===answer-1,answer<=colors*each],{counterexample:Array(colors).fill(target-1),upperBoundWithoutSuccess:answer-1});
});
family(3,'fraction-order','异分母分数大小比较',['分数意义','大小比较'],'提高','旧库做分数加法；本类只判断大小，包含相等情形。',i=>{
 const a=1+i%4,b=5+i%3,c=1+Math.floor(i/4),d=8+i%5,l=a*d,r=c*b,sign=l<r?'＜':l>r?'＞':'＝',L=b*d/gcd(b,d);
 return rec(`比较${a}/${b}与${c}/${d}的大小，在“${a}/${b} □ ${c}/${d}”的方框里填“＜”“＞”或“＝”。`,sign,[`把两个分数化成分母${L}的分数，分别为${a*(L/b)}/${L}和${c*(L/d)}/${L}。`,`分母相同，比较分子，得到${a}/${b} ${sign} ${c}/${d}。`],{a,b,c,d},'用交叉乘积与同分母分子两条路径核对大小',[Math.sign(l-r)===Math.sign(a*(L/b)-c*(L/d)),b>0&&d>0],{leftCross:l,rightCross:r,commonDenominator:L});
});
family(3,'grid-rectangles','方格图中的长方形总数',['几何计数','枚举'],'拓展','旧库按单位格求面积；本类计算所有不同大小的网格长方形。',i=>{
 const rows=1+i%4,cols=2+Math.floor(i/4),answer=choose(rows+1,2)*choose(cols+1,2);let count=0;for(let h=1;h<=rows;h++)for(let w=1;w<=cols;w++)count+=(rows-h+1)*(cols-w+1);
 return rec(`一个方格图有${rows}行、${cols}列小正方形。只把边完全落在网格线上、边与外框平行的长方形计入，正方形也算长方形。图中共有多少个长方形？`,`${answer}个`,[`从${rows+1}条横网格线中选两条，有${choose(rows+1,2)}种；从${cols+1}条竖网格线中选两条，有${choose(cols+1,2)}种。`,`每组选出的两横两竖唯一围成一个长方形，共${choose(rows+1,2)} × ${choose(cols+1,2)} = ${answer}（个）。`],{rows,cols},'按所有宽高分别计数可放置位置，与选边界线方法核对',[count===answer],{countBySizes:count});
});
family(3,'page-digit-count','页码中某数字出现次数',['计数','数位'],'提高','不是按数位组成或按整除筛选；须区分页数与数字出现次数。',i=>{
 const last=35+i,digit=1+i%4;let count=0,byPage=[];for(let p=1;p<=last;p++){const n=String(p).split('').filter(x=>x===String(digit)).length;if(n)byPage.push([p,n]);count+=n;}let alternative=0;for(let p=1;p<=last;p++){let n=p;while(n){if(n%10===digit)alternative++;n=Math.floor(n/10);}}
 return rec(`一本册子的页码从1写到${last}，每个页码按通常十进制写法，不在前面补0。数字${digit}在这些页码中一共出现多少次？同一页码中出现两次要计两次。`,`${count}次`,[`逐个检查1至${last}的页码，含这个数字的页码及次数为${byPage.map(([p,n])=>`${p}（${n}次）`).join('、')}。`,`把各页出现次数相加，共${count}次；数的是数字出现次数，不是页数。`],{last,digit},'字符串逐字符计数与除10取位的独立整数算法核对',[count===alternative],{pages:byPage});
});
family(3,'two-club-overlap','两个活动的重叠人数',['集合思想','容斥'],'提高','旧库统计分类互斥求和；本类两项活动有人重复，必须去掉重复计数。',i=>{
 const a=12+i,b=10+i%5,both=2+Math.floor(i/4),answer=a+b-both,A=Array.from({length:a},(_,j)=>j),B=[...A.slice(0,both),...Array.from({length:b-both},(_,j)=>a+j)];
 return rec(`参加阅读活动的有${a}人，参加绘画活动的有${b}人，其中两项都参加的有${both}人。至少参加这两项活动中一项的共有多少人？`,`${answer}人`,[`直接相加得${a+b}人，但两项都参加的${both}人各被计算了两次。`,`减去多算的${both}人：${a} + ${b} − ${both} = ${answer}（人）。`],{a,b,both},'构造带身份的两份名单并取并集，核对重叠条件',[new Set([...A,...B]).size===answer,A.filter(x=>B.includes(x)).length===both],{unionCount:new Set([...A,...B]).size});
});
family(3,'staircase-routes','跨台阶的不同走法',['递推','路径计数'],'拓展','旧库等差数列的固定增量；本类最后一步分类产生不同递推计数。',i=>{
 const n=3+i%10,step=2+Math.floor(i/10),ways=Array(n+1).fill(0);ways[0]=1;for(let k=1;k<=n;k++)ways[k]=ways[k-1]+(k>=step?ways[k-step]:0);const enumerate=k=>k===0?1:k<0?0:enumerate(k-1)+enumerate(k-step),answer=ways[n];
 return rec(`有${n}级台阶，每一步只允许向上走1级或${step}级，要恰好到顶。走过的步长先后顺序不同就算不同走法。一共有多少种走法？`,`${answer}种`,[`最后一步若走1级，前面须到第${n-1}级；若走${step}级，前面须到第${n-step}级，两类不重复。`,`从0级的1种空走法开始逐级计算，1至${n}级的走法数依次是${ways.slice(1).join('、')}，因此答案是${answer}种。`],{n,step},'分别用动态递推与递归枚举所有步长序列核对',[enumerate(n)===answer],{waysByHeight:ways});
});

family(4,'heads-and-legs','鸡兔同笼',['假设法','数量关系'],'提高','不同于旧库和差分配；用每只腿数差修正全部假设，是两类整数数量反推。',i=>{
 const heads=8+i,rabbits=2+i%6,chickens=heads-rabbits,legs=2*chickens+4*rabbits,valid=[];for(let r=0;r<=heads;r++)if(4*r+2*(heads-r)===legs)valid.push(r);
 return rec(`笼中只有鸡和兔，共${heads}个头、${legs}条腿。每只鸡2条腿，每只兔4条腿。鸡和兔各有多少只？`,`鸡${chickens}只，兔${rabbits}只`,[`假设全是鸡，只有${heads*2}条腿，比实际少${legs-heads*2}条。`,`把1只鸡换成1只兔多2条腿，所以兔有${legs-heads*2} ÷ 2 = ${rabbits}只，鸡有${heads-rabbits}只。`],{heads,legs},'枚举兔数并同时检查头数腿数及唯一性',[valid.length===1&&valid[0]===rabbits,chickens>0&&rabbits>0],{allRabbitSolutions:valid});
});
family(4,'future-age-ratio','年龄差不变与未来倍数',['年龄问题','不变量'],'提高','利用时间变化中年龄差不变，不是静态和差数量或普通倍数计算。',i=>{
 const child=6+i%5,years=2+Math.floor(i/5),diff=2*(child+years),adult=child+diff;
 return rec(`甲现在比乙大${diff}岁。${years}年后，甲的年龄恰好是乙的3倍。甲、乙现在各多少岁？`,`甲${adult}岁，乙${child}岁`,[`年龄差始终是${diff}岁；${years}年后差相当于乙年龄的2倍，所以那时乙是${diff/2}岁。`,`现在乙是${diff/2} − ${years} = ${child}岁，甲是${child} + ${diff} = ${adult}岁。`],{diff,years},'将当前年龄推进指定年数，检查倍数与年龄差',[adult-child===diff,adult+years===3*(child+years),child>0],{futureA:adult+years,futureB:child+years});
});
family(4,'catch-up-time','同向追及',['行程问题','速度差'],'提高','旧库相遇使用速度和；本类领先距离以速度差缩小，不能相加。',i=>{
 const fast=90+i,slow=fast-(5+i%5),t=4+Math.floor(i/5),gap=(fast-slow)*t;let lead=gap,elapsed=0;while(lead>0){lead-=fast-slow;elapsed++;}
 return rec(`乙在甲前方${gap}米。两人同时沿同一直线同向匀速前进，甲每分钟走${fast}米，乙每分钟走${slow}米，途中不停留。甲几分钟后首次追上乙？`,`${t}分钟`,[`甲每分钟比乙多走${fast} − ${slow} = ${fast-slow}（米），领先距离每分钟缩小这么多。`,`追及时间 = ${gap} ÷ ${fast-slow} = ${t}（分钟）。`],{gap,fast,slow},'按分钟同步更新前后位置，确认首次相等',[elapsed===t&&lead===0,fast>slow,gap+slow*t===fast*t],{meetingPosition:fast*t});
});
family(4,'missing-divisible-digit','补数字使整数能被9整除',['整除特征','数位约束'],'提高','旧库区间内筛倍数；本类反求一个数位且必须保留全部可能数字。',i=>{
 const h=1+i%8,u=1+Math.floor(i/8),valid=[];for(let t=0;t<=9;t++)if((h+t+u)%9===0)valid.push(t);
 return rec(`三位数${h}□${u}的百位是${h}、个位是${u}，方框表示一个0至9的数字。方框填哪些数字时，这个三位数能被9整除？按从小到大写出全部答案。`,valid.join('、'),[`一个数能被9整除，当且仅当各位数字之和能被9整除；这里数字和为${h+u}加上方框内的数。`,`逐一检查0至9，符合条件的是${valid.join('、')}，这些都是答案。`],{hundreds:h,ones:u},'按数字和规则筛选后直接检查完整三位数除以9的余数',[valid.every(t=>(100*h+10*t+u)%9===0),Array.from({length:10},(_,t)=>t).filter(t=>(100*h+10*t+u)%9===0).join(',')===valid.join(',')],{allDigits:valid});
});
family(4,'perimeter-area-maximum','定周长的整数边长面积最值',['最优化','长方形'],'拓展','旧库求给定长方形周长面积；本类穷尽整数边长并证明哪种分配最大。',i=>{
 const half=9+i,p=2*half,w=Math.floor(half/2),l=half-w,answer=w*l,areas=[];for(let x=1;x<=Math.floor(half/2);x++)areas.push({short:x,long:half-x,area:x*(half-x)});
 return rec(`一个长方形的周长是${p}厘米，两条邻边的长度都必须是正整数厘米，允许正方形。怎样取这两条边才能使面积最大？求最大面积，边长先写较短者。`,`${w}厘米和${l}厘米；${answer}平方厘米`,[`两条邻边的和是${p} ÷ 2 = ${half}厘米；在和固定时，两边相差越小，乘积越大。`,`正整数条件下取${w}厘米和${l}厘米，面积为${w} × ${l} = ${answer}平方厘米。`],{perimeter:p},'枚举全部无序整数边长对，核对唯一最大面积',[Math.max(...areas.map(x=>x.area))===answer,areas.filter(x=>x.area===answer).length===1],{candidates:areas});
});
family(4,'one-true-box','恰有一句真话的盒子判断',['逻辑推理','真假陈述'],'提高','旧库没有真假命题的互斥关系；本类验证所有候选位置并确定唯一解。',i=>{
 const target=2+i,n=target+1,valid=[];for(let box=1;box<=n;box++)if(Number(box===1)+Number(box!==target)+Number(box!==1)===1)valid.push(box);
 return rec(`编号1至${n}的盒子中，只有一个藏着奖品。三句话分别是：①奖品在1号盒；②奖品不在${target}号盒；③奖品不在1号盒。已知恰好一句是真话，奖品在哪个盒子里？`,`${target}号盒`,[`①和③互相否定，无论奖品在哪个盒子，这两句话中恰有一句真话。`,`既然总共只有一句真话，②必须是假话，因此奖品就在${target}号盒。`],{n,target},'逐个枚举奖品位置，计算三句话真值之和',[valid.length===1&&valid[0]===target],{allValidLocations:valid});
});
family(4,'shortest-grid-paths','单调网格最短路线',['路径计数','递推'],'拓展','旧库两类物品独立搭配；本类计算固定右步上步的先后排列。',i=>{
 const right=2+i%5,up=2+Math.floor(i/5),answer=choose(right+up,right),dp=Array.from({length:up+1},()=>Array(right+1).fill(1));for(let y=1;y<=up;y++)for(let x=1;x<=right;x++)dp[y][x]=dp[y-1][x]+dp[y][x-1];
 return rec(`在网格上，从起点到终点需要向右走${right}格、向上走${up}格。每步只能向右或向上走1格，不可回头。不同先后步序算不同路线，共有多少条路线？`,`${answer}条`,[`到每个内点的路线，按最后一步来自左边或下边分成两类，因此等于这两个相邻点路线数之和；下边界和左边界都只有1条路线。`,`逐格相加，到终点左邻点有${dp[up][right-1]}条、下邻点有${dp[up-1][right]}条，所以共有${dp[up][right-1]} + ${dp[up-1][right]} = ${answer}条。`],{right,up},'组合数计算与整张网格动态递推交叉检验',[dp[up][right]===answer],{dynamicGrid:dp});
});

family(5,'combined-work','两人合作完成一项工作',['工作效率','分数应用'],'拓展','分数运算被放入单位工作量模型，需取效率和的倒数而不是直接加用时。',i=>{
 const A=2+i%5,B=3+Math.floor(i/5),num=A*B,den=A+B,answer=fraction(num,den),g=gcd(num,den),n=num/g,d=den/g;
 return rec(`完成同一项工作，甲单独做需要${A}小时，乙单独做需要${B}小时。两人的工作效率各自保持不变，同时合作且互不妨碍，完成这项工作需要多少小时？答案写成整数或最简分数。`,`${answer}小时`,[`把工作总量看作1，甲、乙每小时分别完成1/${A}和1/${B}，合作每小时完成${fraction(A+B,A*B)}。`,`完成全部工作的时间是1除以合作效率，得到${answer}小时。`],{A,B},'用候选时间分别求两人完成的工作量，并以整数交叉乘积验证总量为1',[n*B+n*A===d*A*B,n>0&&d>0],{timeNumerator:n,timeDenominator:d,workNumerator:n*(A+B),unitWorkDenominator:d*A*B});
});
family(5,'water-displacement','排水法测物体体积',['体积','守恒'],'提高','旧库给长宽高求长方体；本类用水位变化反求浸没物体体积。',i=>{
 const l=10+i%5,w=6+Math.floor(i/5),before=3+i%2,delta=2+i%3,after=before+delta,answer=l*w*delta;
 return rec(`一个长方体水槽内部长${l}厘米、宽${w}厘米，原来水深${before}厘米。放入一个不吸水的物体并使它完全浸没后，水深变成${after}厘米，没有水溢出。这个物体的体积是多少立方厘米？`,`${answer}立方厘米`,[`水面上升${after} − ${before} = ${delta}厘米，水槽底面积为${l} × ${w} = ${l*w}平方厘米。`,`物体排开的水的体积就是物体体积，为${l*w} × ${delta} = ${answer}立方厘米。`],{l,w,before,after},'水槽新旧占用总体积作差，并检查水量守恒',[l*w*after-l*w*before===answer,after>before],{volumeBefore:l*w*before,volumeAfter:l*w*after});
});
family(5,'painted-cube-two-faces','涂色立方体的两面涂色小块',['空间计数','分类'],'拓展','旧库长方体单位块总数；本类依表面位置分类，只计棱上非顶点小块。',i=>{
 const n=3+i,answer=12*(n-2);let count=0;for(let x=0;x<n;x++)for(let y=0;y<n;y++)for(let z=0;z<n;z++)if([x,y,z].filter(v=>v===0||v===n-1).length===2)count++;
 return rec(`一个大正方体的六个面全部涂色，再沿每条棱等分为${n}段，切成${n*n*n}个相同的小正方体。恰好有两个面涂色的小正方体有多少个？`,`${answer}个`,[`恰有两个面涂色的小块在12条棱上，但不包括大正方体的8个顶点。`,`每条棱去掉两端后有${n-2}个，共12 × ${n-2} = ${answer}个。`],{n},'枚举全部三维小块坐标，计数恰有两个坐标位于边界者',[count===answer],{enumeratedCubes:n*n*n,twoBoundaryCoordinates:count});
});
family(5,'round-trip-average','等路程往返的平均速度',['平均速度','行程应用'],'拓展','旧库固定路程变速求时间；本类总路程除总时间，不能取两速度算术平均。',i=>{
 const v1=6+i%5,v2=12+Math.floor(i/5),distance=v1*v2/gcd(v1,v2)*(2+i%3),time=distance/v1+distance/v2,answer=fraction(2*v1*v2,v1+v2);
 return rec(`一条路线单程长${distance}米。去程速度是每分钟${v1}米，原路返回的速度是每分钟${v2}米，途中没有停留。整个往返过程的平均速度是多少米/分钟？答案写成整数或最简分数。`,`${answer}米/分钟`,[`去程用${distance} ÷ ${v1} = ${distance/v1}分钟，回程用${distance} ÷ ${v2} = ${distance/v2}分钟，总用时${time}分钟。`,`总路程为${distance*2}米，平均速度为总路程除以总时间，即${fraction(distance*2,time)}米/分钟。`],{distance,v1,v2},'按两段实际用时求平均，与等路程化简式作精确分数核对',[fraction(distance*2,time)===answer,Number.isInteger(time)],{outwardMinutes:distance/v1,returnMinutes:distance/v2,totalDistance:2*distance});
});
family(5,'successive-fraction-removal','连续按剩余量取出',['分数应用','动态整体'],'提高','旧库求总量的几分之一；本类第二次的单位整体是第一次取出后的剩余量。',i=>{
 const d1=2+i%4,d2=3+Math.floor(i/4),k=3+i%2,total=d1*d2*k,left=(d1-1)*(d2-1)*k,first=total/d1,second=(total-first)/d2;
 return rec(`盒中原有${total}颗珠子，第一次取出原有总数的1/${d1}，第二次取出第一次取出后剩余珠子的1/${d2}。两次取出后还剩多少颗？`,`${left}颗`,[`第一次取出${total} ÷ ${d1} = ${first}颗，还剩${total-first}颗。`,`第二次从剩余量中取出${total-first} ÷ ${d2} = ${second}颗，最后剩${total-first} − ${second} = ${left}颗。`],{total,d1,d2},'按每次取出量逐次扣减，再与剩余分率乘积核对',[total-first-second===left,Number.isInteger(first)&&Number.isInteger(second)],{firstRemoved:first,secondRemoved:second,final:left});
});
family(5,'bounded-distributions','每人有上限的分配方案',['组合计数','限制条件'],'拓展','旧库平均分求每份；本类不要求平均而要枚举所有有上下界的带姓名分配。',i=>{
 const total=6+i%5,cap=4+Math.floor(i/5),answer=choose(total-1,2)-3*choose(total-cap-1,2)+3*choose(total-2*cap-1,2)-choose(total-3*cap-1,2),byA=[];for(let a=1;a<=cap;a++){let count=0;for(let b=1;b<=cap;b++){const c=total-a-b;if(c>=1&&c<=cap)count++;}byA.push(count);}
 return rec(`把${total}颗相同的糖全部分给甲、乙、丙三人，每人至少1颗、最多${cap}颗。不区分糖的个体，三人的所得数量不同就算不同方案，共有多少种方案？`,`${answer}种`,[`按甲得到1至${cap}颗分类，各类中给乙、丙的合法分配数依次是${byA.join('、')}。`,`三人的身份固定，以上各类互不重叠，把各类数目相加得${answer}种。`],{total,cap},'带上限隔板公式与按甲乙枚举并反算丙的计数交叉验证',[sum(byA)===answer,answer>0],{countsByAmountForA:byA});
});
family(5,'light-counterfeit-weighing','已知较轻假币的称量次数',['逻辑','最坏情形'],'拓展','旧库无三分信息搜索；本类含下界证明及能达到下界的称量策略。',i=>{
 const n=4+5*i;let weighs=0,capacity=1;while(capacity<n){capacity*=3;weighs++;}let left=n,steps=0;while(left>1){left=Math.ceil(left/3);steps++;}
 return rec(`有${n}枚外观相同的硬币，其中恰有1枚假币，已知假币比真币轻，所有真币同重。只用没有砝码的两盘天平，要保证在最坏情况下找出假币，至少需要称几次？每次可按之前结果调整方案。`,`${weighs}次`,[`每次称量最多区分左轻、右轻、平衡三种结果，${weighs-1}次最多区分${3**(weighs-1)}种情况，小于${n}，所以至少${weighs}次。`,`每次把候选币分为尽量均衡的三组，取其中等量的两组比较，按轻的一组或未称的一组继续；每轮候选数最多变为原来的三分之一向上取整，${weighs}次可缩至1枚。`],{n},'比较信息容量下界，并模拟每轮最坏候选数上界',[3**(weighs-1)<n&&3**weighs>=n,steps===weighs],{capacityAfterWeighs:3**weighs,worstCaseRounds:steps});
});
family(5,'clock-hand-angle','整点与半点时针夹角',['角度','时钟模型'],'拓展','旧库时刻与经过时间；本类跟踪时针连续移动形成的两个角位置。',i=>{
 const hour=1+i%10,minute=i<10?0:30,hourAngle=30*hour+minute/2,minuteAngle=6*minute,diff=Math.abs(hourAngle-minuteAngle),answer=Math.min(diff,360-diff),halfDegrees=Math.abs(60*hour+minute-12*minute);
 return rec(`一个正常走时的12小时钟表在${hour}时${String(minute).padStart(2,'0')}分，时针和分针之间较小的夹角是多少度？时针在两整点之间也均匀移动。`,`${answer}度`,[`分针从12点方向转过${minuteAngle}度；时针转过${hour} × 30 + ${minute} × 0.5 = ${hourAngle}度。`,`两角位置相差${diff}度，取它和360 − ${diff}中的较小者，得到${answer}度。`],{hour,minute},'全部换成半度的整数刻度算位置，再检查较小角范围',[Math.min(halfDegrees,720-halfDegrees)===2*answer,answer>=0&&answer<=180],{hourAngle,minuteAngle});
});
family(5,'cut-surface-increase','长方体切割新增表面积',['表面积','切割'],'提高','旧库体积与本批涂色分类均不计算新增切面；本类用成对新切面守恒。',i=>{
 const l=30+i,w=3+i%5,h=4+Math.floor(i/5),pieces=2+i%4,answer=2*(pieces-1)*w*h,oldSurface=2*(l*w+l*h+w*h),newSurface=2*(l*w+l*h+pieces*w*h);
 return rec(`一个长方体长${l}厘米、宽${w}厘米、高${h}厘米。沿垂直于长边的方向平行切割，把长等分成${pieces}段，得到${pieces}个小长方体，不损失材料。所有小长方体的表面积之和比原来增加多少平方厘米？`,`${answer}平方厘米`,[`分成${pieces}段需要${pieces-1}个切面，每次切开新增两个面积为${w} × ${h} = ${w*h}平方厘米的面。`,`新增表面积为2 × ${pieces-1} × ${w*h} = ${answer}平方厘米。`],{l,w,h,pieces},'分别计算分割前后全部表面积，作差核对新增面法',[newSurface-oldSurface===answer,pieces>=2&&l>0&&w>0&&h>0],{oldSurface,newSurface});
});

assert.equal(coverage.length,30);assert.equal(questions.length,600);
assert.equal(new Set(questions.map(q=>q.id)).size,600);assert.equal(new Set(questions.map(q=>q.stem)).size,600);
for(const q of questions){assert(q.analysis.length>=2);assert(!/NaN|Infinity|undefined|\d\.\d{10,}/.test(JSON.stringify(q)));assert(q.contentHash===contentHash(q));}
const gradeCounts=Object.fromEntries(grades.map(g=>[g,questions.filter(q=>q.grade===g).length]));
for(const [file,data] of [['questions.json',questions],['papers.json',papers],['audit.json',{checkedAt:DATE,total:600,passed:600,failed:0,contentHashFields:['stem','options','answer','analysis'],families:coverage,gradeCounts,results}],['coverage-plan.json',{total:600,families:coverage,gradeCounts,relationship:'已读取旧work/scale/coverage.json，按旧小学50类逐项比较；本批新增30种问题结构，各20道参数化变式，不冒充600种独立考法。'}]])fs.writeFileSync(path.join(OUT,file),JSON.stringify(data,null,2)+'\n');
console.log(JSON.stringify({total:600,families:30,gradeCounts,generationChecks:'passed'}));
require('child_process').execFileSync(process.execPath,[path.join(OUT,'verify.cjs')],{stdio:'inherit'});
