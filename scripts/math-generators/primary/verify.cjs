/* 从已输出的题干读取数值与条件，独立重建答案；不导入生成器及其变量。 */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const dir=__dirname;
const questions=JSON.parse(fs.readFileSync(path.join(dir,'questions.json'),'utf8'));
const audit=JSON.parse(fs.readFileSync(path.join(dir,'audit.json'),'utf8'));
const results=[];
function decimal(n,scale=10){const whole=Math.trunc(n/scale),rem=n-whole*scale;if(!rem)return String(whole);let tail=String(rem).padStart(Math.log10(scale),'0');while(tail.endsWith('0'))tail=tail.slice(0,-1);return whole+'.'+tail;}
function f(n,d){for(let k=Math.min(n,d);k>=2;k--){if(n%k===0&&d%k===0){n/=k;d/=k;break;}}return d===1?String(n):n+'/'+d;}
function mins(h,m){return h*60+m;}
function time(m){return Math.floor(m/60)+'时'+String(m%60).padStart(2,'0')+'分';}
function count(a,n){let s=0;for(let j=0;j<n;j++)s+=a;return s;}
function cents(s,scale=100){const [whole,part='']=String(s).split('.');return Number(whole)*scale+Number(part.padEnd(Math.log10(scale),'0'));}
for(const q of questions){
 const tokens=q.stem.match(/\d+(?:\.\d+)?/g)||[],v=tokens.map(Number),[a,b,c,d]=v;let expected;
 switch(q.family){
 case 'make-ten':{let x=a;for(let k=0;k<b;k++)x++;expected=String(x);break;}
 case 'take-away':expected=(a-b)+'颗';break;
 case 'missing-addend':{const list=[];for(let n=0;n<=100;n++)if(a+n===b)list.push(n);assert.equal(list.length,1);expected=String(list[0]);break;}
 case 'queue-position':{let n=a;while(n-a+1<b)n++;expected=n+'人';break;}
 case 'difference':expected=(a-b)+'张';break;
 case 'three-groups':expected=(a+b+c)+'个';break;
 case 'order-three':expected=[a,b,c].sort((x,y)=>x-y).join('＜');break;
 case 'place-value':expected=String(a)+String(b);break;
 case 'money-jiao':expected=(b*10-a)+'角';break;
 case 'repeat-pattern':{const seq=q.stem.match(/“([^”]+)”/)[1].split('、');let j=0;for(let k=1;k<a;k++){j++;if(j===seq.length)j=0;}expected=seq[j];break;}
 case 'equal-groups':expected=count(a,b)+'支';break;
 case 'equal-share':{let n=0;while(n*b<a)n++;assert.equal(n*b,a);expected=n+'块';break;}
 case 'shopping-change':expected=(c-count(a,b))+'元';break;
 case 'division-remainder':{let n=0,left=a;while(left>=b){left-=b;n++;}expected=`${n}袋，剩${left}个`;break;}
 case 'clock-end':expected=time(mins(a,b)+c);break;
 case 'length-m-cm':expected=(count(100,a)+b)+'厘米';break;
 case 'multiple-comparison':expected=count(a,b)+'朵';break;
 case 'sum-difference':{let small=0;while(small+(small+b)<a)small++;assert.equal(small+(small+b),a);expected=`甲${small+b}张，乙${small}张`;break;}
 case 'closed-route':expected=(a+b+c)+'米';break;
 case 'data-compare':expected=`${a+b+c}人；多${b-c}人`;break;
 case 'rectangle-perimeter':expected=(a+b+a+b)+'厘米';break;
 case 'rectangle-tiling':expected=`${count(a,b)}个；${count(a,b)}平方厘米`;break;
 case 'rectangle-missing-side':{let l=1;while(l+b+l+b<a)l++;assert.equal(l+b+l+b,a);expected=l+'厘米';break;}
 case 'elapsed-time':{let m=0,now=mins(a,b);while(now<mins(c,d)){m++;now++;}expected=m+'分钟';break;}
 case 'round-hundreds':{let best=0;for(let n=100;n<=2000;n+=100)if(Math.abs(n-a)<=Math.abs(best-a))best=n;expected=String(best);break;}
 case 'same-denominator':expected=f(b+c,a);break;
 case 'unit-fraction-of-set':expected=(a/b)+'本';break;
 case 'stock-after-sales':expected=(count(a,b)-c)+'本';break;
 case 'minimum-vehicles':{let n=0;while(n*b<a)n++;expected=n+'辆';break;}
 case 'outfit-combinations':{let n=0;for(let j=0;j<a;j++)for(let k=0;k<b;k++)n++;expected=n+'种';break;}
 case 'max-remainder':{let n=b*a;while(Math.floor((n+1)/a)===b)n++;expected=String(n);break;}
 case 'distributive':expected=String(count(a,b)+count(c,d));break;
 case 'decimal-money-add':expected=decimal(cents(tokens[0])+cents(tokens[1]),100)+'元';break;
 case 'mass-decimal':expected=decimal(count(1000,a)+b,1000)+'千克';break;
 case 'missing-average':{assert(/^四轮投篮练习的命中次数平均是\d+次，前三轮分别命中\d+次、\d+次、\d+次。第四轮命中多少次？$/.test(q.stem),'平均数题必须明确练习轮次');let x=0;while(b+c+d+x<4*a)x++;assert.equal(b+c+d+x,4*a);expected=x+'次';break;}
 case 'divisibility-range':{const list=[];for(let n=a;n<=b;n++)if(n%6===0)list.push(n);expected=list.join('、');break;}
 case 'border-area':{let area=0;for(let x=0;x<a;x++)for(let y=0;y<b;y++)if(x<c||x>=a-c||y<c||y>=b-c)area++;expected=area+'平方厘米';break;}
 case 'constant-speed':{let dist=count(a,b),t=0;while(count(c,t)<dist)t++;assert.equal(count(c,t),dist);expected=t+'分钟';break;}
 case 'linear-planting':{let n=0;for(let x=0;x<=a;x+=b)n++;expected=n+'棵';break;}
 case 'constant-step-sequence':{let value=a;for(let n=1;n<c;n++)value+=b;expected=String(value);break;}
 case 'linear-equation':{let solution=0;while(a*solution+b<c)solution++;assert.equal(a*solution+b,c);expected='x = '+solution;break;}
 case 'decimal-product':expected=decimal(count(cents(tokens[0],10),b))+'米';break;
 case 'decimal-quotient':{const price=cents(tokens[0],10),cash=cents(tokens[1],10);let n=0,left=cash;while(left>=price){left-=price;n++;}assert.equal(left,0);expected=n+'瓶';break;}
 case 'triangle-area':expected=(a*b/2)+'平方厘米';break;
 case 'trapezoid-area':expected=(a*c/2+b*c/2)+'平方厘米';break;
 case 'parallelogram-height':{let h=1;while(count(b,h)<a)h++;assert.equal(count(b,h),a);expected=h+'厘米';break;}
 case 'cuboid-volume':{let countCells=0;for(let x=0;x<a;x++)for(let y=0;y<b;y++)for(let z=0;z<c;z++)countCells++;expected=`${countCells}立方厘米；${countCells}个`;break;}
 case 'meeting-time':{let left=0,right=a,t=0;while(left<right){left+=b;right-=c;t++;}assert.equal(left,right);expected=t+'分钟';break;}
 case 'unlike-fractions':expected=f(b+d,b*d);break;
 case 'greatest-equal-packs':{let max=1;for(let p=1;p<=Math.min(a,b);p++)if(a%p===0&&b%p===0)max=p;expected=`${max}份；每份红珠${a/max}颗、蓝珠${b/max}颗`;break;}
 default:throw new Error('未覆盖题型 '+q.family);
 }
 assert.equal(q.answer,expected,`${q.id} 最终题干重解失败：${q.stem}`);
 const row={id:q.id,status:'passed',method:'从最终题面抽取数值及条件，独立算法重新求解并与输出答案逐字比较',inputTokens:tokens,expectedAnswer:expected,actualAnswer:q.answer};
 results.push(row);
 const original=audit.results.find(r=>r.id===q.id);assert(original);original.finalStemCheck=row;
}
assert.equal(results.length,1000);
audit.independentFinalStemRecheck={count:results.length,passed:results.length,failed:0,script:'verify.cjs',method:'仅读取最终questions.json；不导入generate.cjs及其预设参数。'};
fs.writeFileSync(path.join(dir,'audit.json'),JSON.stringify(audit,null,2)+'\n');
fs.writeFileSync(path.join(dir,'verification-independent.json'),JSON.stringify({checkedAt:'2026-12-09',count:results.length,results},null,2)+'\n');
console.log(`最终题面独立重解：${results.length} / ${results.length} 通过`);
