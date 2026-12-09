/* 本站小学原创专项题。运行 node generate.cjs 会重新生成并逐题校验，不依赖网络。 */
'use strict';
const fs=require('fs');
const path=require('path');
const assert=require('assert/strict');
const OUT=__dirname;
const DATE='2026-12-09';
const questions=[], papers=[], audits=[], families=[];
const grades=['一年级','二年级','三年级','四年级','五年级'];
const sum=a=>a.reduce((s,x)=>s+x,0);
const gcd=(a,b)=>b?gcd(b,a%b):a;
const frac=(n,d)=>{const g=gcd(n,d);return d/g===1?String(n/g):`${n/g}/${d/g}`;};
const decimal=(n,scale=10)=>{assert(Number.isInteger(n)&&n>=0);const places=String(scale).length-1;const s=String(n%scale).padStart(places,'0').replace(/0+$/,'');return `${Math.floor(n/scale)}${s?'.'+s:''}`;};
const repeated=(a,n)=>sum(Array.from({length:n},()=>a));
const clock=n=>`${Math.floor(n/60)}时${String(n%60).padStart(2,'0')}分`;
const ck=(name,passed,evidence)=>({name,passed:!!passed,evidence:String(evidence)});
const q=(stem,answer,analysis,method,checks,type='解答题')=>({stem,answer,analysis,method,checks,type});
function family(g,key,title,topics,difficulty,build){
  const paperId=`primary-original-g${g}-${key}`;
  papers.push({id:paperId,title:`本站原创·${grades[g-1]}·${title}`,stage:'小学',grade:grades[g-1],year:null,district:'通用练习（非上海真题）',examType:'原创专项练习',publisher:'本站原创',url:'https://a532354181-del.github.io/math-quality.html',kind:'本站原创',note:'本站新编的20道专项练习，非上海真题、非教材或商业练习册摘录。年级为练习建议；生成时每题均有第二种数学方法校验，未声称教师逐题审定。'});
  families.push({id:key,title,grade:grades[g-1],count:20,topics,difficulty});
  for(let i=0;i<20;i++){
    const x=build(i),id=`primary-o-g${g}-${key}-${String(i+1).padStart(2,'0')}`;
    assert(x.checks.length>=1&&x.checks.every(c=>c.passed),`${id} 校验失败: ${JSON.stringify(x.checks)}`);
    assert(x.analysis.length>=2&&x.analysis.every(s=>s.length>5));
    const item={id,paperId,number:String(i+1),stage:'小学',grade:grades[g-1],year:null,type:x.type,topics,stem:x.stem,options:[],answer:x.answer,analysis:x.analysis,sourceNote:`本站原创变式：${title}。题目情境及数值为本站新编，并非上海真题或练习册摘录；年级为练习建议。`,origin:'original',family:key,difficulty,verification:{method:x.method,status:'passed',checkedAt:DATE},verified:true};
    questions.push(item);
    audits.push({id,family:key,grade:item.grade,input:{stem:item.stem,numericTokens:item.stem.match(/\d+(?:\.\d+)?/g)||[]},answer:item.answer,method:x.method,status:'passed',checkedAt:DATE,checks:x.checks});
  }
}

// 一年级：数、运算、位置、钱币与循环规律。
family(1,'make-ten','凑十加法',['20以内加法','凑十法'],'基础',i=>{
  const a=6+i%5,b=5+Math.floor(i/5),r=a+b,need=10-a;
  return q(`计算：${a} + ${b}。`,String(r),[`从${b}中取${need}与${a}凑成10，${b}还剩${b-need}。`,`10 + ${b-need} = ${r}。`],'用数轴逐个加1，再以减法逆运算核验',[ck('逐个计数',a+Array.from({length:b}).length===r,`${a}向后数${b}个数到${r}`),ck('逆运算',r-b===a,`${r}−${b}=${a}`)],'计算题');
});
family(1,'take-away','取走后求剩余',['20以内减法','数量关系'],'基础',i=>{
  const a=11+i%10,b=1+Math.floor(i/10)+i%3,r=a-b;
  return q(`盒里原有${a}颗玻璃珠，取走${b}颗，还剩多少颗？`,`${r}颗`,[`求剩余，用原有数量减去取走数量。`,`${a} − ${b} = ${r}（颗）。`],'枚举保留的小物件并以加法还原总数',[ck('枚举剩余',Array.from({length:a},(_,j)=>j).filter(j=>j>=b).length===r,`删去前${b}个后剩${r}个`),ck('还原总数',r+b===a,`${r}+${b}=${a}`)]);
});
family(1,'missing-addend','求缺少的加数',['加减法关系','填未知数'],'基础',i=>{
  const a=2+i%5,total=12+Math.floor(i/5),r=total-a;
  return q(`在方框里填一个数，使等式成立：${a} + □ = ${total}。`,String(r),[`未知加数等于和减去已知加数。`,`${total} − ${a} = ${r}，所以方框内填${r}。`],'穷举0至20的整数并验证解唯一',[ck('唯一解',Array.from({length:21},(_,n)=>n).filter(n=>a+n===total).join(',')===String(r),`只有${a}+${r}=${total}`)],'填空题');
});
family(1,'queue-position','前后序号求人数',['序数','排队问题'],'提高',i=>{
  const front=1+i%5,back=2+Math.floor(i/5),r=front+back-1;
  return q(`一列小朋友站成一队，小禾从前往后数排第${front}，从后往前数排第${back}。这队一共有多少人？`,`${r}人`,[`小禾前面有${front-1}人，后面有${back-1}人。`,`加上小禾自己：${front-1} + 1 + ${back-1} = ${r}（人）。`],'枚举队列长度，反算从后序号并检验唯一',[ck('反算位置',r-front+1===back,`总数${r}时，从后数为${back}`),ck('唯一队长',Array.from({length:20},(_,j)=>j+1).filter(n=>n>=front&&n-front+1===back).join(',')===String(r),`1至20人中唯一符合的是${r}`)]);
});
family(1,'difference','比较多几或少几',['数量比较','减法'],'基础',i=>{
  const a=2+i%5,b=a+3+Math.floor(i/5),r=b-a;
  return q(`小乔有${b}张贴纸，小安有${a}张贴纸。小安比小乔少几张？`,`${r}张`,[`把两人的贴纸一一配对，未配对的就是相差的数量。`,`${b} − ${a} = ${r}（张）。`],'一一配对计数，并补足较少数量',[ck('未配对枚举',Array.from({length:b},(_,j)=>j).filter(j=>j>=a).length===r,`未配对${r}张`),ck('补足核验',a+r===b,`${a}+${r}=${b}`)]);
});
family(1,'three-groups','三个部分求总数',['连加','部分与整体'],'基础',i=>{
  const a=1+i%4,b=2+Math.floor(i/4),c=3+i%3,r=a+b+c;
  return q(`三个盘子分别放${a}个、${b}个和${c}个橘子。一共放了多少个橘子？`,`${r}个`,[`先合并前两个盘子：${a} + ${b} = ${a+b}（个）。`,`再加第三盘：${a+b} + ${c} = ${r}（个）。`],'独立创建三组物件并计数总长度',[ck('集合计数',[...Array(a),...Array(b),...Array(c)].length===r,`三组物件合并后为${r}个`),ck('分拆还原',r-a-b===c,`总数减去前两盘为${c}`)]);
});
family(1,'order-three','三个数的大小排序',['数的大小','排序'],'基础',i=>{
  const a=i+1,b=i+2,c=i+4+i%3,r=`${a}＜${b}＜${c}`;
  return q(`把${c}、${a}、${b}按从小到大的顺序排列，用“＜”连接。`,r,[`比较三个数，最小的是${a}。`,`剩下${b}小于${c}，所以顺序是${r}。`],'用独立比较排序检查顺序及元素保持',[ck('排序核验',[c,a,b].sort((x,y)=>x-y).join(',')===[a,b,c].join(','),r),ck('严格递增',a<b&&b<c,`相邻差为${b-a}和${c-b}`)],'填空题');
});
family(1,'place-value','十和一个位组成数',['数位','两位数'],'基础',i=>{
  const t=2+i%7,u=1+Math.floor(i/7),r=t*10+u;
  return q(`一个两位数由${t}个十和${u}个一组成。这个数是多少？`,String(r),[`${t}个十是${t*10}。`,`${t*10} + ${u} = ${r}。`],'把答案转为十位和个位数字反读',[ck('十位反读',Math.floor(r/10)===t,`${r}的十位是${t}`),ck('个位反读',r%10===u,`${r}的个位是${u}`)],'填空题');
});
family(1,'money-jiao','整元付款按角找零',['人民币','元与角'],'提高',i=>{
  const pay=1+Math.floor(i/9),price=1+i%9,r=pay*10-price;
  return q(`买一张卡片要${price}角，付出${pay}元，应找回多少角？`,`${r}角`,[`1元是10角，所以${pay}元是${pay*10}角。`,`${pay*10} − ${price} = ${r}（角）。`],'以1角钱币逐个模拟付款及找零',[ck('钱币计数',Array.from({length:pay*10},(_,j)=>j).slice(price).length===r,`付款${pay*10}枚1角，留下${r}枚`),ck('金额守恒',price+r===pay*10,`${price}+${r}=${pay*10}角`)]);
});
family(1,'repeat-pattern','周期图形规律',['规律','位置'],'提高',i=>{
  const seq=i<10?['圆','三角形','正方形']:['正方形','圆','三角形','圆'],n=5+i,r=seq[(n-1)%seq.length];
  return q(`从左往右按“${seq.join('、')}”这一组反复排列图形。第${n}个图形是什么？`,r,[`每${seq.length}个图形重复一组，从第1个开始计数。`,`第${n}个处在某组的第${(n-1)%seq.length+1}个，所以是${r}。`],'逐项构造完整序列，独立核对目标位置',[ck('序列展开',Array.from({length:Math.ceil(n/seq.length)},()=>seq).flat()[n-1]===r,`展开前${n}项，第${n}项为${r}`)],'填空题');
});

// 二年级：乘除、余数、时间、测量、数量关系和数据。
family(2,'equal-groups','相同数量的多组求总数',['乘法意义','表内乘法'],'基础',i=>{
  const a=2+i%5,n=3+Math.floor(i/5),r=a*n;
  return q(`每盒彩笔有${a}支，${n}盒同样的彩笔一共有多少支？`,`${r}支`,[`有${n}个${a}，可以用乘法求和。`,`${a} × ${n} = ${r}（支）。`],'用重复加法独立核验乘法',[ck('重复加法',repeated(a,n)===r,`${Array(n).fill(a).join('+')}=${r}`),ck('分组还原',r/n===a,`平均分成${n}组，每组${a}`)]);
});
family(2,'equal-share','平均分求每份数量',['除法意义','平均分'],'基础',i=>{
  const groups=2+i%5,each=3+Math.floor(i/5),total=groups*each;
  return q(`把${total}块积木平均放进${groups}个盒子，每个盒子放多少块？`,`${each}块`,[`平均分成${groups}份，求每份数量，用除法。`,`${total} ÷ ${groups} = ${each}（块）。`],'逐块轮流分入盒子并检查每盒相等',[ck('轮流分配',Array.from({length:groups},(_,g)=>Array.from({length:total},(_,j)=>j).filter(j=>j%groups===g).length).every(n=>n===each),`${groups}个盒子各${each}块`)]);
});
family(2,'shopping-change','购买多件后找零',['乘减应用','人民币'],'提高',i=>{
  const price=2+i%5,count=2+Math.floor(i/5),pay=50,r=pay-price*count;
  return q(`一本小本子${price}元，买${count}本，付给售货员50元，应找回多少元？`,`${r}元`,[`买本子共花${price} × ${count} = ${price*count}（元）。`,`找回50 − ${price*count} = ${r}（元）。`],'逐本扣款，再核对找零加消费等于付款',[ck('逐次扣款',Array.from({length:count}).reduce(v=>v-price,pay)===r,`从50元连续扣${count}次${price}元，余${r}元`),ck('守恒',r+price*count===pay&&r>=0,`找零加总价为50元`)]);
});
family(2,'division-remainder','按固定数量分装及余数',['有余数除法'],'提高',i=>{
  const d=3+i%5,n=2+Math.floor(i/5),rem=1+i%(d-1),total=d*n+rem;
  return q(`有${total}个乒乓球，每袋装${d}个，可以装满几袋，还剩几个？`,`${n}袋，剩${rem}个`,[`先求${total}里最多有几个${d}。`,`${total} ÷ ${d} = ${n}……${rem}，所以装满${n}袋，剩${rem}个。`],'逐次减去每袋数量，检验余数范围',[ck('逐次装袋',(()=>{let left=total,k=0;while(left>=d){left-=d;k++;}return k===n&&left===rem;})(),`装${n}袋后余${rem}`),ck('合法余数',rem>=0&&rem<d,`0≤${rem}<${d}`)]);
});
family(2,'clock-end','已知开始和经过时间求结束',['时与分','经过时间'],'提高',i=>{
  const start=8*60+5+i*2,mins=15+i%5*5,end=start+mins;
  return q(`一次阅读从上午${clock(start)}开始，持续${mins}分钟。阅读在上午几时几分结束？`,clock(end),[`把${mins}分钟加到开始时刻上。`,`${clock(start)}再过${mins}分钟是${clock(end)}。`],'逐分钟拨动时钟，并逆推时差',[ck('逐分推进',Array.from({length:mins}).reduce(v=>v+1,start)===end,`逐分钟到${clock(end)}`),ck('逆算时差',end-start===mins,`终点减起点为${mins}分钟`)]);
});
family(2,'length-m-cm','米和厘米的复名数转换',['长度单位','米与厘米'],'基础',i=>{
  const m=1+i%4,cm=5+Math.floor(i/4)*10,r=m*100+cm;
  return q(`一根绳子长${m}米${cm}厘米，它一共长多少厘米？`,`${r}厘米`,[`${m}米是${m*100}厘米。`,`再加${cm}厘米：${m*100} + ${cm} = ${r}（厘米）。`],'按100厘米一组拆回应有的米和厘米',[ck('单位拆回',Math.floor(r/100)===m&&r%100===cm,`${r}厘米拆为${m}米${cm}厘米`)],'填空题');
});
family(2,'multiple-comparison','求一个数的几倍',['倍数关系','表内乘法'],'基础',i=>{
  const a=2+i%5,k=2+Math.floor(i/5),r=a*k;
  return q(`蓝花有${a}朵，红花的朵数是蓝花的${k}倍。红花有多少朵？`,`${r}朵`,[`红花的数量相当于${k}份蓝花，每份${a}朵。`,`${a} × ${k} = ${r}（朵）。`],'把答案每次减去一份，份数应为给定倍数',[ck('分份核验',(()=>{let x=r,n=0;while(x>0){x-=a;n++;}return x===0&&n===k;})(),`${r}朵分为${k}组，每组${a}朵`)]);
});
family(2,'sum-difference','已知和与差分配数量',['和差问题','数量关系'],'拓展',i=>{
  const small=3+i%5,diff=2+Math.floor(i/5),big=small+diff,total=small+big;
  return q(`甲、乙一共有${total}张卡片，甲比乙多${diff}张。甲、乙各有多少张？`, `甲${big}张，乙${small}张`,[`从总数里去掉甲多出的${diff}张，剩${total-diff}张恰好平均分成两份。`,`乙有${total-diff} ÷ 2 = ${small}（张），甲有${small} + ${diff} = ${big}（张）。`],'枚举非负整数分配，核对和差条件和唯一性',[ck('唯一分配',Array.from({length:total+1},(_,n)=>n).filter(n=>n+(n+diff)===total).join(',')===String(small),`只有乙${small}、甲${big}同时满足和与差`)]);
});
family(2,'closed-route','封闭路线的总长度',['长度计算','连加'],'基础',i=>{
  const a=8+i,b=6+i%5,c=7+i%4,r=a+b+c;
  return q(`一条封闭步道由三段组成，三段分别长${a}米、${b}米、${c}米。沿步道完整走一圈，共走多少米？`,`${r}米`,[`走一圈需要走完三段，先算前两段：${a} + ${b} = ${a+b}（米）。`,`再加第三段：${a+b} + ${c} = ${r}（米）。`],'按每米标记逐段累加并倒减检查',[ck('逐米计数',[...Array(a),...Array(b),...Array(c)].length===r,`全部标记${r}米`),ck('倒减',r-c-b===a,`倒减第二、三段后为${a}米`)]);
});
family(2,'data-compare','从分类数据求总数与差',['统计','数据比较'],'提高',i=>{
  const a=5+i%5,b=8+Math.floor(i/5),c=3+i%3,total=a+b+c,d=b-c;
  return q(`调查记录如下：喜欢苹果的有${a}人，喜欢香蕉的有${b}人，喜欢梨的有${c}人，每人只选一种。共调查多少人？喜欢香蕉的比喜欢梨的多多少人？`,`${total}人；多${d}人`,[`三类互不重叠，总人数为${a} + ${b} + ${c} = ${total}（人）。`,`香蕉与梨相差${b} − ${c} = ${d}（人）。`],'建立互斥分类名单计数，并核对差量',[ck('名单总数',[...Array(a).fill('苹果'),...Array(b).fill('香蕉'),...Array(c).fill('梨')].length===total,`互斥名单共${total}人`),ck('差量补足',c+d===b,`${c}+${d}=${b}`)]);
});

// 三年级：平面图形、分数初步、两步应用与简单枚举。
family(3,'rectangle-perimeter','长方形周长',['长方形','周长'],'基础',i=>{
  const l=12+i,w=3+i%6,r=2*(l+w);
  return q(`一个长方形长${l}厘米、宽${w}厘米。它的周长是多少厘米？`,`${r}厘米`,[`长和宽的和为${l} + ${w} = ${l+w}（厘米）。`,`周长为${l+w} × 2 = ${r}（厘米）。`],'独立累加四条边的长度',[ck('四边累加',sum([l,w,l,w])===r,`${l}+${w}+${l}+${w}=${r}`)]);
});
family(3,'rectangle-tiling','方格铺满长方形求面积',['长方形','面积'],'基础',i=>{
  const l=7+i,w=3+i%5,r=l*w;
  return q(`一块长方形纸长${l}厘米、宽${w}厘米。用边长1厘米的正方形方格铺满且不重叠，需要多少个方格？纸的面积是多少平方厘米？`,`${r}个；${r}平方厘米`,[`每排可放${l}个1平方厘米的方格，一共可放${w}排。`,`${l} × ${w} = ${r}，所以需${r}个方格，面积为${r}平方厘米。`],'枚举所有行列格子并计数',[ck('网格枚举',Array.from({length:w},()=>Array.from({length:l},()=>1)).flat().length===r,`${w}行${l}列共${r}格`)]);
});
family(3,'rectangle-missing-side','已知周长求长方形另一边',['长方形','逆向求边'],'提高',i=>{
  const l=10+i,w=3+i%5,p=2*(l+w);
  return q(`一个长方形的周长是${p}厘米，宽是${w}厘米。它的长是多少厘米？`,`${l}厘米`,[`长与宽的和为${p} ÷ 2 = ${l+w}（厘米）。`,`长为${l+w} − ${w} = ${l}（厘米）。`],'枚举正整数长，逐条累加四边检验唯一',[ck('唯一长',Array.from({length:p},(_,j)=>j+1).filter(n=>n+w+n+w===p).join(',')===String(l),`只有长${l}厘米时四边和为${p}`)]);
});
family(3,'elapsed-time','跨整点的经过时间',['时间计算','时与分'],'提高',i=>{
  const start=9*60+35+i,end=11*60+5+i%6,r=end-start;
  return q(`手工课上午${clock(start)}开始，上午${clock(end)}结束，中间没有休息。这节课持续多少分钟？`,`${r}分钟`,[`从${clock(start)}到10时00分经过${600-start}分钟。`,`从10时00分到${clock(end)}经过${end-600}分钟，共${600-start} + ${end-600} = ${r}（分钟）。`],'逐分钟计数从起点到终点的区间',[ck('分钟枚举',Array.from({length:end-start},(_,j)=>start+j).length===r,`起点至终点有${r}个一分钟区间`),ck('回到终点',start+r===end,`开始时刻加${r}分钟等于结束时刻`)]);
});
family(3,'round-hundreds','四舍五入到整百数',['近似数','四舍五入'],'基础',i=>{
  const n=146+i*37,r=Math.floor((n+50)/100)*100;
  return q(`把${n}四舍五入到最接近的整百数，结果是多少？若恰好在两个整百数中间，则取较大的那个。`,String(r),[`看${n}的十位数字，十位是${Math.floor(n/10)%10}。`,`${Math.floor(n/10)%10>=5?'十位达到5，向前一百进一':'十位不足5，舍去十位和个位'}，结果是${r}。`],'比较所有候选整百数的绝对距离，平距取大',[ck('最短距离',Array.from({length:12},(_,j)=>j*100).sort((a,b)=>Math.abs(n-a)-Math.abs(n-b)||b-a)[0]===r,`与${n}最近的整百数为${r}`)],'填空题');
});
family(3,'same-denominator','同分母分数相加',['分数初步','同分母加法'],'基础',i=>{
  const d=7+Math.floor(i/4),a=1+i%4,b=1+i%2,n=a+b,r=frac(n,d);
  return q(`一条纸带平均分成${d}份，先涂其中的${a}份，再涂另外${b}份，两次没有重复。一共涂了这条纸带的几分之几？答案写成最简分数。`,r,[`每份是整条纸带的1/${d}，两次共涂${a} + ${b} = ${n}份。`,`共涂${n}/${d}，约成最简分数为${r}。`],'枚举互不重叠的已涂格子，并用交叉乘法核验约分',[ck('涂格计数',new Set([...Array.from({length:a},(_,j)=>j),...Array.from({length:b},(_,j)=>a+j)]).size===n&&n<=d,`涂${n}个不同格，共${d}格`),ck('分数等值',(()=>{const [p,s=1]=r.split('/').map(Number);return p*d===n*s&&gcd(p,s)===1;})(),`${r}与${n}/${d}等值且最简`)]);
});
family(3,'unit-fraction-of-set','求总量的几分之一',['分数初步','平均分'],'基础',i=>{
  const d=2+i%5,part=3+Math.floor(i/5),total=d*part;
  return q(`把${total}本书平均分成${d}份，取其中1份。这1份是全部书的1/${d}，共有多少本？`,`${part}本`,[`求${total}本书的1/${d}，就是把它平均分成${d}份。`,`${total} ÷ ${d} = ${part}（本）。`],'轮流分书到各份并检查每份计数',[ck('轮流分配',Array.from({length:d},(_,g)=>Array.from({length:total},(_,j)=>j).filter(j=>j%d===g).length).every(v=>v===part),`各份均为${part}本`)]);
});
family(3,'stock-after-sales','多次取出后求库存',['两步应用','乘减运算'],'提高',i=>{
  const boxes=5+i%5,each=8+Math.floor(i/5),sold=7+i,total=boxes*each,r=total-sold;
  return q(`书架原有${boxes}层书，每层${each}本。借出${sold}本后，书架上还剩多少本？`,`${r}本`,[`原有书${boxes} × ${each} = ${total}（本）。`,`借出后剩${total} − ${sold} = ${r}（本）。`],'以每层数组建立库存，再逐本借出',[ck('库存模拟',Array.from({length:boxes},()=>Array(each).fill(1)).flat().slice(sold).length===r,`逐本取出${sold}本后余${r}本`),ck('总数还原',r+sold===total,`余书加借书为${total}本`)]);
});
family(3,'minimum-vehicles','有余数时进一求最少车辆',['有余数除法','最少数量'],'提高',i=>{
  const capacity=8+i%5,n=3+Math.floor(i/5),total=capacity*n+1+i%(capacity-1),r=Math.ceil(total/capacity);
  return q(`共有${total}名同学乘车，每辆车最多坐${capacity}名同学，所有同学都要有座位。不考虑其他乘员，至少需要多少辆车？`,`${r}辆`,[`${total} ÷ ${capacity} = ${r-1}……${total-capacity*(r-1)}。`,`${r-1}辆坐不下，余下的人还要1辆，因此至少${r}辆。`],'逐个枚举车数，检验容量充足与少一辆不足',[ck('最小可行数',Array.from({length:total},(_,j)=>j+1).find(n=>n*capacity>=total)===r,`首次足够的车数为${r}`),ck('最优边界',(r-1)*capacity<total&&r*capacity>=total,`${r-1}辆不足而${r}辆足够`)]);
});
family(3,'outfit-combinations','独立两类物品的搭配数',['搭配','枚举计数'],'拓展',i=>{
  const tops=2+i%4,bottoms=3+Math.floor(i/4),r=tops*bottoms;
  return q(`有${tops}件不同的上衣和${bottoms}条不同的裤子。每次选1件上衣和1条裤子，任何上衣都可配任何裤子，共有多少种不同搭配？`,`${r}种`,[`固定1件上衣时，能分别搭配${bottoms}条裤子，有${bottoms}种。`,`共有${tops}件上衣，所以搭配数为${tops} × ${bottoms} = ${r}（种）。`],'枚举上衣裤子的有序对，去重计数',[ck('有序对枚举',new Set(Array.from({length:tops},(_,a)=>Array.from({length:bottoms},(_,b)=>`${a},${b}`)).flat()).size===r,`不同有序对共${r}个`)]);
});

// 四年级：数的性质、小数、统计、行程与结构规律。
family(4,'max-remainder','最大余数求被除数',['有余数除法','逆运算'],'提高',i=>{
  const divisor=12+i,quotient=7+i%6,rem=divisor-1,r=divisor*quotient+rem;
  return q(`一道整数除法的除数是${divisor}，商是${quotient}。当余数取允许的最大整数时，被除数是多少？`,String(r),[`余数要小于除数${divisor}，所以最大余数是${rem}。`,`被除数 = ${divisor} × ${quotient} + ${rem} = ${r}。`],'从被除数逐次减除数，并验证再增加1会改变商',[ck('逐减商余',(()=>{let left=r,k=0;while(left>=divisor){left-=divisor;k++;}return k===quotient&&left===rem;})(),`商${quotient}余${rem}`),ck('最大边界',Math.floor((r+1)/divisor)===quotient+1,`被除数增加1时商变为${quotient+1}`)]);
});
family(4,'distributive','用乘法分配律简算',['运算律','乘法分配律'],'基础',i=>{
  const a=13+i,b=17+i%7,c=100-b,r=a*100;
  return q(`用简便方法计算：${a} × ${b} + ${a} × ${c}。`,String(r),[`两项有共同因数${a}，可写成${a} × (${b} + ${c})。`,`括号内为100，所以原式 = ${a} × 100 = ${r}。`],'分别用重复加法计算两项，再合并核验',[ck('直接逐加',repeated(a,b)+repeated(a,c)===r,`独立相加得到${r}`)],'计算题');
});
family(4,'decimal-money-add','两种小数价格求和',['小数加法','人民币'],'基础',i=>{
  const a=125+i*17,b=280+i%5*23,r=a+b;
  return q(`一支笔${decimal(a,100)}元，一块橡皮${decimal(b,100)}元。各买1件，一共多少元？`,`${decimal(r,100)}元`,[`按相同数位对齐，把两个价格相加。`,`${decimal(a,100)} + ${decimal(b,100)} = ${decimal(r,100)}（元）。`],'全部换算成整数分相加，再拆回元与分',[ck('分币计数',repeated(1,a)+repeated(1,b)===r,`${a}分+${b}分=${r}分`),ck('逆减',r-a===b,`总分数减第一件等于${b}分`)]);
});
family(4,'mass-decimal','千克和克换成小数千克',['质量单位','小数意义'],'基础',i=>{
  const kg=1+i%4,gram=125+Math.floor(i/4)*150,total=kg*1000+gram;
  return q(`一袋米重${kg}千克${gram}克。用千克作单位，写成小数是多少千克？`,`${decimal(total,1000)}千克`,[`1000克等于1千克，${gram}克是${decimal(gram,1000)}千克。`,`${kg} + ${decimal(gram,1000)} = ${decimal(total,1000)}（千克）。`],'从答案的整数千克与千分位克数恢复原质量',[ck('质量还原',Math.floor(total/1000)===kg&&total%1000===gram,`${total}克拆回${kg}千克${gram}克`)],'填空题');
});
family(4,'missing-average','已知平均数求缺少数据',['平均数','逆向应用'],'提高',i=>{
  const avg=12+i,a=avg-3,b=avg+1,c=avg-2,r=avg+4;
  return q(`四轮投篮练习的命中次数平均是${avg}次，前三轮分别命中${a}次、${b}次、${c}次。第四轮命中多少次？`,`${r}次`,[`四轮总命中次数为${avg} × 4 = ${avg*4}。`,`前三轮共${a+b+c}次，第四轮为${avg*4} − ${a+b+c} = ${r}（次）。`],'以相对平均数的盈亏相抵核验',[ck('盈亏平衡',(a-avg)+(b-avg)+(c-avg)+(r-avg)===0,`相对平均数的偏差：−3、+1、−2、+4，合计0`),ck('唯一数据',Array.from({length:avg*4+1},(_,n)=>n).filter(n=>a+b+c+n===avg*4).join(',')===String(r),`唯一缺项为${r}`)]);
});
family(4,'divisibility-range','区间内同时被两个数整除',['倍数','数的整除'],'提高',i=>{
  const low=11+i*3,high=low+29,r=Array.from({length:high-low+1},(_,j)=>low+j).filter(n=>n%2===0&&n%3===0);
  return q(`在${low}至${high}之间（包含两端）的整数中，哪些数既能被2整除，又能被3整除？按从小到大写出。`,r.join('、'),[`既能被2整除又能被3整除的整数，就是6的倍数。`,`在指定范围内依次找到${r.join('、')}。`],'逐数检查末位偶数和各位数字和能被3整除',[ck('数位规则交叉核验',Array.from({length:high-low+1},(_,j)=>low+j).filter(n=>Number(String(n).slice(-1))%2===0&&sum(String(n).split('').map(Number))%3===0).join(',')===r.join(','),`数位规则所得列表：${r.join(',')}`)],'填空题');
});
family(4,'border-area','长方形内留边后的面积',['组合面积','长方形'],'提高',i=>{
  const l=18+i,w=10+i%5,border=1+i%2,inner=(l-2*border)*(w-2*border),r=l*w-inner;
  return q(`一张长${l}厘米、宽${w}厘米的长方形纸，四周向内各留${border}厘米宽的边框，中间是长方形画面。边框的面积是多少平方厘米？`,`${r}平方厘米`,[`画面长${l-2*border}厘米、宽${w-2*border}厘米，面积为${inner}平方厘米。`,`边框面积 = 整张面积 − 画面面积 = ${l*w} − ${inner} = ${r}（平方厘米）。`],'把边框分成上下两条及不重叠的左右两条',[ck('边条分割',2*l*border+2*(w-2*border)*border===r,`上下${2*l*border}，中段左右${2*(w-2*border)*border}，合计${r}`),ck('尺寸合法',l>2*border&&w>2*border,`画面两边长均大于0`)]);
});
family(4,'constant-speed','同一路程变速求时间',['速度时间路程','等路程'],'提高',i=>{
  const t=4+i%5,v=30+Math.floor(i/5)*10,newV=v*2,newT=t*5,distance=v*t*10;
  return q(`一辆玩具车每分钟行${v}米，用${t*10}分钟走完一段路。若同一路程改为每分钟${newV}米，需要多少分钟？`,`${newT}分钟`,[`路程为${v} × ${t*10} = ${distance}（米）。`,`新用时为${distance} ÷ ${newV} = ${newT}（分钟）。`],'用逐分钟行驶累加验证新用时，并检查速度倍增时间减半',[ck('逐分钟路程',repeated(newV,newT)===distance,`${newT}分钟累计${distance}米`),ck('等路程比例',newT*2===t*10,`速度为2倍，用时为一半`)]);
});
family(4,'linear-planting','直线两端都种的间隔问题',['植树问题','间隔计数'],'提高',i=>{
  const gap=3+i%5,segments=6+Math.floor(i/5),length=gap*segments,r=segments+1;
  return q(`在一条长${length}米的直线步道一侧种树，从起点到终点每隔${gap}米种1棵，两端都种。一共要种多少棵？`,`${r}棵`,[`共有${length} ÷ ${gap} = ${segments}个间隔。`,`两端都种时，树的棵数比间隔数多1，所以为${segments} + 1 = ${r}（棵）。`],'按0米起逐一枚举植树位置并核对终点',[ck('位置枚举',Array.from({length:length+1},(_,n)=>n).filter(n=>n%gap===0).length===r,`位置0、${gap}、…、${length}共${r}个`)]);
});
family(4,'constant-step-sequence','等差排列求指定位置',['数列规律','递推'],'提高',i=>{
  const first=2+i%5,d=3+Math.floor(i/5),n=8+i%4,r=first+(n-1)*d;
  return q(`一列数从${first}开始，以后每个数都比前一个大${d}。这列数的第${n}个数是多少？`,String(r),[`从第1个到第${n}个，要增加${n-1}次${d}。`,`第${n}个数为${first} + ${n-1} × ${d} = ${r}。`],'按递推逐项生成，不使用通项公式',[ck('递推核验',Array.from({length:n-1}).reduce(v=>v+d,first)===r,`逐项增加${d}，第${n}项为${r}`)],'填空题');
});

// 五年级：小数运算、简易方程、面积体积、相遇及分数。
family(5,'linear-equation','一步合并后的简易方程',['简易方程','数量关系'],'提高',i=>{
  const a=3+i%5,x=4+Math.floor(i/5),b=7+i,c=a*x+b;
  return q(`解方程：${a}x + ${b} = ${c}。`, `x = ${x}`, [`两边同时减去${b}，得到${a}x = ${c-b}。`,`两边再同时除以${a}，得x = ${x}。`],'回代原等式并检查正系数保证解唯一',[ck('原式回代',a*x+b===c,`${a}×${x}+${b}=${c}`),ck('唯一性',a!==0,`x的系数${a}不为0`)],'计算题');
});
family(5,'decimal-product','小数乘整数的实际数量',['小数乘法','数量关系'],'基础',i=>{
  const length=12+i,count=3+i%5,r=length*count;
  return q(`每条彩带长${decimal(length)}米，${count}条同样长的彩带一共长多少米？`,`${decimal(r)}米`,[`把每条长度${decimal(length)}米重复相加${count}次，可以写成乘法。`,`${decimal(length)} × ${count} = ${decimal(r)}（米）。`],'换成整数分米逐条累加，再换回米',[ck('分米逐加',repeated(length,count)===r,`${count}条各${length}分米，共${r}分米`),ck('逆分配',r/count===length,`总分米数平均分回每条为${length}`)]);
});
family(5,'decimal-quotient','小数总价求购买件数',['小数除法','数量关系'],'基础',i=>{
  const price=15+i,count=4+i%5,total=price*count;
  return q(`每瓶饮料售价${decimal(price)}元，用${decimal(total)}元恰好能买多少瓶？没有其他费用。`,`${count}瓶`,[`购买瓶数 = 总价 ÷ 单价。`,`${decimal(total)} ÷ ${decimal(price)} = ${count}（瓶）。`],'将钱化为整数角，逐瓶扣款直到恰好归零',[ck('逐瓶扣款',(()=>{let left=total,n=0;while(left>=price){left-=price;n++;}return n===count&&left===0;})(),`扣${count}次${price}角后余0角`)]);
});
family(5,'triangle-area','三角形的底和对应高求面积',['三角形','面积'],'基础',i=>{
  const b=6+i,h=4+2*(i%5),r=b*h/2;
  return q(`一个三角形的底是${b}厘米，这条底对应的高是${h}厘米。它的面积是多少平方厘米？`,`${r}平方厘米`,[`与它等底等高的平行四边形面积为${b} × ${h} = ${b*h}（平方厘米）。`,`三角形面积是其一半：${b*h} ÷ 2 = ${r}（平方厘米）。`],'把两个同样三角形拼成平行四边形核对面积守恒',[ck('拼形面积',r+r===b*h,`两个三角形合计${2*r}平方厘米，等于底乘高`),ck('正尺寸',b>0&&h>0,`底${b}、高${h}均为正`)]);
});
family(5,'trapezoid-area','梯形面积',['梯形','面积'],'基础',i=>{
  const a=3+i%5,b=9+Math.floor(i/5),h=4+2*(i%4),r=(a+b)*h/2;
  return q(`一个梯形的上底是${a}厘米，下底是${b}厘米，高是${h}厘米。面积是多少平方厘米？`,`${r}平方厘米`,[`上、下底的和为${a} + ${b} = ${a+b}（厘米）。`,`梯形面积为${a+b} × ${h} ÷ 2 = ${r}（平方厘米）。`],'沿对角线分成两个同高三角形，分别计算面积',[ck('分成两三角形',a*h/2+b*h/2===r,`两个三角形面积${a*h/2}与${b*h/2}，和为${r}`),ck('形状合法',a>0&&b>a&&h>0,`上下底与高为正，下底大于上底`)]);
});
family(5,'parallelogram-height','由平行四边形面积反求高',['平行四边形','逆向求高'],'提高',i=>{
  const b=7+i,h=3+i%6,area=b*h;
  return q(`一个平行四边形面积是${area}平方厘米，选定的一条底长${b}厘米。这条底对应的高是多少厘米？`,`${h}厘米`,[`平行四边形面积 = 底 × 对应高。`,`对应高 = ${area} ÷ ${b} = ${h}（厘米）。`],'用求出的高恢复剪拼长方形，并枚举整数高核验',[ck('恢复面积',repeated(b,h)===area,`${h}行每行${b}个单位格，面积${area}`),ck('唯一正整数高',Array.from({length:area},(_,j)=>j+1).filter(n=>b*n===area).join(',')===String(h),`唯一符合面积的整数高为${h}`)]);
});
family(5,'cuboid-volume','长方体体积与单位小正方体',['长方体','体积'],'基础',i=>{
  const l=5+i%5,w=3+Math.floor(i/5),h=2+i%4,r=l*w*h;
  return q(`一个长方体长${l}厘米、宽${w}厘米、高${h}厘米。它的体积是多少立方厘米？若由棱长1厘米的小正方体拼成，需要多少个？`,`${r}立方厘米；${r}个`,[`每层有${l} × ${w} = ${l*w}个单位小正方体。`,`共${h}层，需要${l*w} × ${h} = ${r}个，每个1立方厘米，所以总体积为${r}立方厘米。`],'枚举三个方向的所有单位格坐标并计数',[ck('三维格点计数',Array.from({length:l},()=>Array.from({length:w},()=>Array(h).fill(1))).flat(2).length===r,`单位小正方体坐标共${r}组`)]);
});
family(5,'meeting-time','同时相向而行求相遇时间',['行程问题','相遇问题'],'提高',i=>{
  const v1=45+i,v2=35+i%5,t=4+i%4,d=(v1+v2)*t;
  return q(`甲、乙相距${d}米，同时从两端沿同一直线相向步行，速度分别为每分钟${v1}米和每分钟${v2}米，途中不停留。几分钟后相遇？`,`${t}分钟`,[`每分钟两人的间距减少${v1} + ${v2} = ${v1+v2}（米）。`,`相遇时间为${d} ÷ ${v1+v2} = ${t}（分钟）。`],'按每分钟双方实际位置推进，检查第一次相遇',[ck('逐分钟位置',Array.from({length:t+1},(_,n)=>({n,a:v1*n,b:d-v2*n})).find(o=>o.a>=o.b)?.n===t,`第${t}分钟两位置同为${v1*t}米`),ck('路程合计',v1*t+v2*t===d,`双方路程${v1*t}+${v2*t}=${d}`)]);
});
family(5,'unlike-fractions','异分母分数相加',['分数加法','通分'],'提高',i=>{
  const a=2+i%4,b=7+Math.floor(i/4),L=a*b/gcd(a,b),n=L/a+L/b,r=frac(n,L);
  return q(`计算1/${a} + 1/${b}，结果写成最简分数。`,r,[`两个分母的最小公倍数是${L}，通分为${L/a}/${L} + ${L/b}/${L}。`,`分子相加得${n}/${L}，约分后为${r}。`],'用共同单位格计数，再以交叉乘法核对原两分数和',[ck('公共格计数',Array.from({length:L/a}).length+Array.from({length:L/b}).length===n,`两组分别含${L/a}、${L/b}个单位格`),ck('交叉乘积',(()=>{const [p,s=1]=r.split('/').map(Number);return p*a*b===(a+b)*s&&gcd(p,s)===1;})(),`${r}与原式通分后的分数等值且最简`)],'计算题');
});
family(5,'greatest-equal-packs','两类物品同样分装求最多份数',['公因数','最优化'],'拓展',i=>{
  const k=2+Math.floor(i/5),red=(3+i%5)*k,blue=(5+i%7)*k,packs=gcd(red,blue),a=red/packs,b=blue/packs;
  return q(`有${red}颗红珠和${blue}颗蓝珠，要分成若干份。每份红珠数量相同、蓝珠数量也相同，两种珠子都正好分完。最多能分成多少份？每份红珠、蓝珠各多少颗？`,`${packs}份；每份红珠${a}颗、蓝珠${b}颗`,[`份数必须同时整除${red}和${blue}，它们的最大公因数是${packs}。`,`最多分${packs}份，每份红珠${red} ÷ ${packs} = ${a}颗、蓝珠${blue} ÷ ${packs} = ${b}颗。`],'穷举所有可行份数取最大，并按每份数量恢复库存',[ck('最大份数枚举',Array.from({length:Math.min(red,blue)},(_,j)=>j+1).filter(n=>red%n===0&&blue%n===0).at(-1)===packs,`所有共同约数中最大为${packs}`),ck('库存恢复',repeated(a,packs)===red&&repeated(b,packs)===blue,`分别恢复${red}颗红珠、${blue}颗蓝珠`)]);
});

assert.equal(questions.length,1000);
assert.equal(families.length,50);
assert.equal(new Set(questions.map(x=>x.id)).size,1000);
assert.equal(new Set(questions.map(x=>x.stem)).size,1000,'存在重复题干');
for(const grade of grades) assert.equal(questions.filter(q=>q.grade===grade).length,200);
for(const f of families) assert(questions.filter(q=>q.family===f.id).length<=25);
for(const item of questions){
  const s=JSON.stringify(item);
  assert(!/NaN|Infinity|undefined|−负数|\d\.\d{10,}/.test(s),`${item.id}存在非法显示`);
  assert(item.origin==='original'&&item.year===null&&item.verification.status==='passed');
}
const audit={checkedAt:DATE,questionCount:questions.length,familyCount:families.length,gradeCounts:Object.fromEntries(grades.map(g=>[g,questions.filter(q=>q.grade===g).length])),passed:audits.length,failed:0,methodology:'每题先用解析中的方法求解，再用逆运算、离散枚举、单位变换、分拆拼合或回代中的不同方法检查；具体证据见results。另有verify.cjs从最终题面重新读取条件，检查输出答案。单元范围、唯一题干及非法字符串亦逐项检测。这是程序与编写者的数学复核，不代表教师或第三方人工逐题审定。',families,results:audits};
fs.writeFileSync(path.join(OUT,'questions.json'),JSON.stringify(questions,null,2)+'\n','utf8');
fs.writeFileSync(path.join(OUT,'papers.json'),JSON.stringify(papers,null,2)+'\n','utf8');
fs.writeFileSync(path.join(OUT,'audit.json'),JSON.stringify(audit,null,2)+'\n','utf8');
fs.writeFileSync(path.join(OUT,'QA说明.txt'),`小学原创专项练习 QA说明\n日期：${DATE}\n\n本批1000题均为本站新编，非上海真题，也不是商业练习册摘录。上海小学一至五年级各200题；年级为练习建议，未声称逐单元对齐现行教材。\n50种实质题型，每类20题。难度分为基础、提高、拓展；钱币、时间、单位、几何、统计、规律、应用题均有覆盖。每类内为参数化变式，目的在同一知识点的分层练习，不把这些变式称为1000种不同考法。\n\n复跑方式：node work/scale/primary/generate.cjs\n输出：questions.json、papers.json、audit.json。无网络依赖。\n所有题有可计算条件、答案和至少两条解析。每题生成后执行第二种方法核验：逆运算、枚举、单位变换、图形分拆拼合、回代等；audit.json逐题保留方法与检查证据。任一检查失败会终止生成。\n通用检查：总数1000、每年级200、50类且每类不超过25、ID唯一、题干唯一、无NaN/Infinity/undefined或浮点尾巴、明确原创来源。所有分数用整数约分，货币与小数换成整数基本单位计算，避免浮点误差。\n\n核验边界：程序验证的是数学条件和答案，不代表官方题库认证或教师逐题审定。文字语义仍需要同行抽查；外部复核记录由集成方另存。题干都可以完全用文字求解，不依赖缺失图片。\n`, 'utf8');
console.log(JSON.stringify({questions:questions.length,papers:papers.length,families:families.length,passed:audits.length,gradeCounts:audit.gradeCounts}));
require('child_process').execFileSync(process.execPath,[path.join(OUT,'verify.cjs')],{stdio:'inherit'});
