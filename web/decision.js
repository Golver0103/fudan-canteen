// 组合和多人方案都用分作为金额单位。价格只参与预算约束。
const cents=n=>Math.round(n*100), yuan=n=>'¥'+(n/100).toFixed(2), place=d=>d.canteen+' '+d.floor+'楼', stall=d=>place(d)+' · '+d.window;
const partList=h=>h.items||[h];
function role(d){
 if(d.by_weight||/暂停/.test(d.note))return '';
 if(/饮料站|饮品/.test(d.window)||d.category==='饮品')return '饮料';
 if(/^(米饭|杂粮饭|白米饭)$/.test(d.name))return '米饭';
 if(/^(杭白菜|豆芽|土豆丝|芹菜香干|土豆条|红烧豆腐|家常豆腐|青椒藕片|白灼秋葵|韭菜千张|凉拌土豆丝|葱油海带丝|辣白菜|绝味黄瓜|干锅手撕包菜|凉拌云丝|木耳拌腐竹)$/.test(d.name))return '素菜';
 if(/^(快餐|小炒|小炒菜|蒸菜|热菜|卤味烧腊|凉菜)$/.test(d.category)&&/肉|排骨|鱼|鸡腿|三杯鸡|虾仁|鸭|猪耳/.test(d.name)&&!/[饭面汤]$/.test(d.name))return '荤菜';
 if(/^(加料|加餐|点心|小吃|蛋类|粽子|凉菜|小食|炸串|靓汤|咸粥|无糖粥|有糖粥|粥汤|夏季新品)$/.test(d.category)||/^(煎蛋|鸡排|蒸蛋|番茄炒蛋|油条|馒头|烤肠)$/.test(d.name)||/汤$/.test(d.name))return '小吃';
 return /饭|粉$|面$|面\/粉|馄饨|饺|米线|汉堡|三明治|能量碗|色拉|披萨|套餐|肉卷|拉法卷|鸡腿卷|叻沙|年糕|烩饼|炒码|肠粉/.test(d.name)||/烤肉套餐|蘸水菜|油泼鸡|砂锅|特色锡纸煲|铁板烧|铁板烤肉|西式主食/.test(d.category)?'主餐':''
}
function taste(){
 const exact=new Map(),windows=new Map(),last=new Map();
 for(const h of profile.history){
  for(const x of partList(h)){
   exact.set(x.id,(exact.get(x.id)||0)+1);
   if(h.rating&&(!last.has(x.id)||last.get(x.id).date<h.date))last.set(x.id,h)
  }
  for(const w of new Set(partList(h).map(stall)))windows.set(w,(windows.get(w)||0)+1)
 }
 const recent=recentMeals();
 return d=>{
  const value=last.get(d.id)?.rating||0,n=exact.get(d.id)||0,w=windows.get(stall(d))||0;
  let points=(saved.has(d.id)?8:0)+Math.min(n*2,6)+Math.min(w,4)+value*12-(recent.has(d.id)?10:0);
  if(value<0)points=-25;
  return {points,why:[value<0?'上次反馈想少吃':value>0?'上次反馈喜欢':'',saved.has(d.id)?'已收藏':'',n?'记录过 '+n+' 次':w?'常去窗口':''].filter(Boolean).join('，')}
 }
}
function match(d,likes){return likes.length?likes.filter(t=>d.name.includes(t)).length/likes.length:0}
function eligible(d,avoid){return !avoid.some(t=>d.name.includes(t))}
function locations(rows){
 const map=new Map();
 for(const d of rows){const key=place(d);if(!map.has(key))map.set(key,[]);map.get(key).push(d)}
 return map
}
function party(rows,people){
 const plans=[];
 for(const [where,list] of locations(rows.filter(d=>role(d)==='主餐'))){
  const choices=people.map(p=>list.filter(d=>cents(d.price)<=p.limit&&eligible(d,p.avoid))
   .map(d=>({d,ratio:p.likes.length?match(d,p.likes):1})).sort((a,b)=>b.ratio-a.ratio)[0]);
  if(choices.some(x=>!x))continue;
  const ratios=choices.map(x=>x.ratio);
  plans.push({where,choices,min:Math.min(...ratios),total:ratios.reduce((a,b)=>a+b,0)})
 }
 return plans.sort((a,b)=>b.min-a.min||b.total-a.total)
}
const blank='留空不限';
function groupUI(){
 modal('多人聚餐','<p>在三个食堂里找同一楼层。每人选一份主餐，先照顾偏好满足最少的人，再比较全组。排除词只查菜名。</p><div id="members"></div><div class="tools"><button id="plus">增加一人</button><button id="minus">减少一人</button><button class="solid" id="solve">找共同楼层</button></div><div id="answers"></div>');
 let count=0;
 function add(){
  const i=++count;
  $('members').insertAdjacentHTML('beforeend','<div class="person"><b>'+i+'</b><input type="number" min="0" step="1" id="b'+i+'" aria-label="第'+i+'人预算" placeholder="预算 ¥"><input id="l'+i+'" aria-label="第'+i+'人想吃" placeholder="想吃"><input id="a'+i+'" aria-label="第'+i+'人排除" placeholder="排除"></div>');
  $('answers').innerHTML=''
 }
 add();add();
 $('plus').onclick=add;
 $('minus').onclick=()=>{if(count>2){$('members').lastElementChild.remove();count--;$('answers').innerHTML=''}};
 $('members').oninput=()=>$('answers').innerHTML='';
 $('solve').onclick=()=>{
  const people=[];
  for(let i=1;i<=count;i++){
   const el=$('b'+i);if(!el.reportValidity())return;
   people.push({limit:el.value===''?Infinity:cents(+el.value),likes:words($('l'+i).value),avoid:words($('a'+i).value)})
  }
  const plans=party(allRows,people);
  $('answers').innerHTML=plans.map(({where,choices},j)=>'<section class="plan"><strong>'+(j?'备选':'首选')+' · '+esc(where)+'</strong><b>'+yuan(choices.reduce((s,x)=>s+cents(x.d.price),0))+'</b>'+choices.map(({d,ratio},i)=>'<div class="entry">'+art(d)+(i+1)+'　'+esc(d.name)+'　¥'+d.price+'<br><small>'+esc(d.window)+' · '+esc(d.unit)+' · '+(!people[i].likes.length?'无偏好':ratio===1?'符合偏好':ratio?'部分符合':'未匹配偏好')+'</small></div>').join('')+'</section>').join('')||'<p>没有能让所有人都点到主餐的共同楼层。请检查各自的预算和排除词。</p>'
 }
}
function combinations(rows,types,limit,likes,avoid){
 const rate=taste(),result=[];
 for(const [where,list] of locations(rows.filter(d=>eligible(d,avoid)))){
  const buckets=types.map(k=>list.filter(d=>role(d)===k));
  function step(i,items,sum){
   if(i===types.length){
    const score=100*likes.filter(w=>items.some(d=>d.name.includes(w))).length+items.reduce((a,d)=>a+rate(d).points,0);
    result.push({items,sum,score,where});return
   }
   for(const d of buckets[i]){
    const cost=sum+cents(d.price);
    if(cost<=limit)step(i+1,items.concat(d),cost)
   }
  }
  step(0,[],0)
 }
 return result.sort((a,b)=>b.score-a.score)
}
function comboUI(){
 modal('自动餐品搭配','<p>同一食堂、同一楼层取餐，允许跨窗口。总预算包括所有单品，按菜单基础规格计算。</p><div class="duo"><label class="field">范围<select id="scope"></select></label><label class="field">整餐预算（元）<input id="cap" type="number" min="0" step="1" placeholder="'+blank+'"></label></div><label class="field">搭配方式<select id="kind"><option>主餐＋饮料</option><option>主餐＋小吃</option><option>米饭＋荤菜＋素菜</option></select></label><div class="duo"><label class="field">优先菜名<input id="cl"></label><label class="field">排除菜名<input id="ca"></label></div><div class="tools"><button id="mix" class="solid">生成搭配</button><button id="swap" hidden>换一批</button></div><div id="menuPlans"></div>');
 options('scope',[['','全部食堂'],...unique(allRows.map(d=>d.canteen)).map(x=>[x,x])]);
 $('scope').value=$('canteen').value;
 $('cap').value=$('budget').value;$('cl').value=$('likes').value;$('ca').value=$('avoid').value;
 let plans=[],offset=0;
 function display(){
  const subset=plans.slice(offset,offset+3);
  $('swap').hidden=plans.length<=3;
  $('menuPlans').innerHTML=subset.map(({items,sum,where},i)=>'<section class="plan"><strong>'+esc(where)+'</strong><b>'+yuan(sum)+'</b>'+items.map(d=>'<div class="entry">'+art(d)+esc(d.name)+'　¥'+d.price+'<br><small>'+esc(d.window)+' · '+esc(d.unit)+'</small></div>').join('')+'<button id="take'+i+'">整套记一餐</button></section>').join('')||'<p>没有满足条件的同层搭配。试试全部食堂或其他搭配方式。</p>';
  subset.forEach((p,i)=>$('take'+i).onclick=()=>logMeal(p.items[0],p.items))
 }
 function generate(){
  $('menuPlans').innerHTML='';$('swap').hidden=true;
  if(!$('cap').reportValidity())return;
  const scope=$('scope').value;
  plans=combinations(allRows.filter(d=>!scope||d.canteen===scope),$('kind').value.split('＋'),$('cap').value===''?Infinity:cents(+$('cap').value),words($('cl').value),words($('ca').value));
  // 把不同主餐放到前面，避免前三套只换饮料。
  const seen=new Set(),rest=[],first=[];
  for(const p of plans){let k=p.items[p.items.length===3?1:0].id;(seen.has(k)?rest:first).push(p);seen.add(k)}
  plans=first.concat(rest);offset=0;display()
 }
 $('mix').onclick=generate;
 for(const id of ['scope','kind','cap','cl','ca'])$(id).oninput=()=>{$('menuPlans').innerHTML='';$('swap').hidden=true};
 $('swap').onclick=()=>{offset=offset+3>=plans.length?0:offset+3;display()};
 generate()
}
function annual(history,y){
 const monthly=Array(12).fill(0),windows=new Map(),pairs=new Map(),foods=new Map();
 const meals=history.filter(h=>h.date.slice(0,4)===String(y));
 const inc=(m,k)=>m.set(k,(m.get(k)||0)+1);
 for(const h of meals){
  monthly[+h.date.slice(5,7)-1]+=cents(h.price);
  const items=partList(h);
  for(const w of new Set(items.map(stall)))inc(windows,w);
  for(const d of items)inc(foods,d.name);
  if(items.length>1)inc(pairs,items.map(d=>d.name).sort().join(' ＋ '))
 }
 const top=m=>[...m].sort((a,b)=>b[1]-a[1]);
 return {count:meals.length,total:monthly.reduce((a,b)=>a+b,0),monthly,windows:top(windows),pairs:top(pairs),foods:top(foods)}
}
function report(){
 modal('年度用餐报告','<div class="line"><b>'+esc(profile.name)+'</b><select aria-label="年份" id="year"></select></div><div id="story"></div>');
 const ys=unique([localDay().slice(0,4),...profile.history.map(h=>h.date.slice(0,4))]).sort().reverse();
 options('year',ys.map(y=>[y,y+' 年']));
 if(profile.history.length)$('year').value=profile.history.map(h=>h.date.slice(0,4)).sort().pop();
 function draw(){
  const {count,total,monthly,windows,pairs,foods}=annual(profile.history,$('year').value);
  const bars=(title,items)=>'<h3>'+title+'</h3>'+(items.length?items.slice(0,5).map(([k,v])=>'<div class="entry"><b style="float:right">'+v+' 次</b>'+esc(k)+'<div class="track"><i style="width:'+100*v/items[0][1]+'%"></i></div></div>').join(''):'<p>还没有整套搭配记录。可在自动搭配中点「整套记一餐」。</p>');
  $('story').innerHTML=count?'<div class="annual">年度记录总金额<strong>'+yuan(total)+'</strong>'+count+' 餐　·　平均每餐 '+yuan(Math.round(total/count))+'　·　到访 '+windows.length+' 个窗口</div><h3>每月实付金额</h3><div class="months">'+monthly.map((n,i)=>'<div><small>'+(i+1)+'月</small><br><b>'+yuan(n)+'</b><div class="track"><i style="width:'+100*n/Math.max(...monthly,1)+'%"></i></div></div>').join('')+'</div>'+bars('最常去的窗口',windows)+bars('最常吃的搭配',pairs)+bars('最常吃的菜品',foods)+'<p><small>只统计此档案已保存的餐次。每餐同一窗口计一次，跨窗口分别计次。搭配按整套餐品名称统计，不区分顺序。</small></p>':'<div class="bio">这一年还没有记录。选择一道菜或一套搭配，点「记一餐」开始。</div>'
 }
 $('year').onchange=draw;draw()
}
$('party').onclick=groupUI;$('combo').onclick=comboUI;$('review').onclick=report;
