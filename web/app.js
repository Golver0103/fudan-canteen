'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={fav:'M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z',importBtn:'M12 16V3m-5 5 5-5 5 5M3 15v6h18v-6',random:'M3 6h3c6 0 6 12 12 12h3m-4-4 4 4-4 4M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-4-4 4 4-4 4',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6'};
const icon=id=>'<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+icons[id]+'"/></svg>';
for(const id of Object.keys(icons))$(id).insertAdjacentHTML(id==='search'?'beforebegin':'afterbegin',icon(id));
const unique=a=>[...new Set(a)], words=s=>unique(s.trim().split(/[，、,\s]+/).filter(Boolean));
function read(key,fallback){try{return JSON.parse(localStorage.getItem('cdt12'+key))??fallback}catch{return fallback}}
function save(key,v){try{localStorage.setItem('cdt12'+key,JSON.stringify(v))}catch{$('notice').textContent='浏览器未允许本地保存，本次操作在当前页面有效。'}}
let extras=read('extra',[]), saved=new Set(), allRows, current, floor=0, selected=new Set(), onlyFav=false, shown=10, ranked=[], last;
function options(id,items){$(id).innerHTML=items.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('')}
function init(target){
 allRows=base.concat(extras);
 options('canteen',unique(allRows.map(d=>d.canteen)).map(x=>[x,x.endsWith('食堂')?x:x+'食堂']));
 if(target)$('canteen').value=target;
 reset()
}
function reset(){
 grams={};
 current=allRows.filter(d=>d.canteen===$('canteen').value);
 floor=0;selected.clear();onlyFav=false;
 for(const id of ['search','budget','likes','avoid'])$(id).value='';
 $('sort').selectedIndex=0;
 for(const k of ['budget','likes','avoid'])$(k).value=profile.preferences[k];
 const floors=unique(current.map(d=>d.floor)).sort((a,b)=>a-b);
 options('prefer',[['','不限'],...floors.map(f=>[f,f+' 楼'])]);
 $('summary').textContent=floors.length+' 个楼层　/　'+unique(current.map(d=>d.window)).length+' 个窗口　/　'+current.length+' 条菜单记录';
 refresh(true);
}
function chip(label,on,click,id){
 const b=document.createElement('button');b.textContent=label;b.className=on?'on':'';b.setAttribute('aria-pressed',on);b.onclick=click;$(id).append(b)
}
function refresh(resetCat=false){
 const at=current.filter(d=>!floor||d.floor===floor);
 $('floors').replaceChildren();$('windows').replaceChildren();
 for(const f of [0,...unique(current.map(d=>d.floor)).sort((a,b)=>a-b)]){
  chip(f?f+' 楼':'不限',floor===f,()=>{floor=f;selected.clear();$('prefer').value='';refresh(true)},'floors')
 }
 for(const w of unique(at.map(d=>d.window))){
  chip(w,selected.has(w),()=>{if(selected.has(w))selected.delete(w);else selected.add(w);refresh()},'windows')
 }
 $('all').textContent=selected.size?'已选 '+selected.size+' 个 · 清空':'全部窗口';
 $('prefLabel').hidden=!!floor;
 const old=$('cat').value,cats=unique(at.filter(d=>!selected.size||selected.has(d.window)).map(d=>d.category));
 options('cat',[['','全部品类'],...cats.map(c=>[c,c])]);
 if(!resetCat&&cats.includes(old))$('cat').value=old;
 render()
}
function recommend(){
 const kw=$('search').value.trim().toLowerCase(), cat=$('cat').value, max=$('budget').value, likes=words($('likes').value), avoid=words($('avoid').value), pref=Number($('prefer').value);
 const recent=recentMeals(),feedback=taste();
 const pool=current.filter(d=>!d.by_weight&&(!floor||d.floor===floor)&&(!selected.size||selected.has(d.window))&&(!cat||cat===d.category)&&(!onlyFav||saved.has(d.id))&&(!max||d.price<=Number(max))&&!avoid.some(w=>d.name.includes(w))&&[d.name,d.window,d.category].some(s=>s.toLowerCase().includes(kw)));
 const customized=profile.history.length||saved.size;
 const weight=(likes.length?50:0)+(pref?10:0)+(customized?25:0);
 return pool.map(d=>{
  const hits=likes.filter(w=>d.name.includes(w));
  const prior=feedback(d);
  const score=weight?+(100*((customized?Math.min(25,Math.max(0,10+prior.points)):0)+50*hits.length/(likes.length||1)+(pref===d.floor?10:0))/weight).toFixed(2):null;
  let why=[];
  if(hits.length)why.push('菜名包含“'+hits.join('、')+'”');

  if(pref===d.floor)why.push('位于你优先选择的楼层');
  if(max)why.push(+max===d.price?'正好符合预算':'比预算低 '+Number((max-d.price).toFixed(2))+' 元');
  if(prior.why)why.push(prior.why);
  const repeat=recent.has(d.id);
  if(repeat)why.push('最近吃过');
  return {d,score,repeat,reason:why.join('，')||'符合筛选条件，来自'+d.window+'窗口'}
 }).sort((a,b)=>{
  const diff=a.d.price-b.d.price,s=$('sort').selectedIndex;
  return (s===1?diff:s===2?-diff:0)||b.score-a.score||Number(a.repeat)-Number(b.repeat)
 })
}
function card({d,score,reason}){
 const liked=saved.has(d.id), max=$('budget').value;
 const extras=d.alternatives.filter(a=>!max||a.price<=+max).map(a=>esc(a.unit)+' 另售 ¥'+a.price);
 if(d.note)extras.push(esc(d.note));
 return '<article>'+art(d)+'<div class="copy"><h3>'+esc(d.name)+'</h3><div class="location">'+esc(d.canteen)+'　'+d.floor+' 楼　'+esc(d.window)+'　/　'+esc(d.category)+'</div><div class="reason">'+esc(reason)+'</div><div class="extra">'+extras.join('　')+'</div><button class="log" data-eat="'+esc(d.id)+'">记一餐</button></div><div class="end"><button data-id="'+esc(d.id)+'" aria-label="收藏'+esc(d.name)+'" aria-pressed="'+liked+'" class="heart '+(liked?'kept':'')+'">'+icon('fav')+'</button><div><span class="cost">¥'+d.price+'</span> <small>/ '+esc(d.unit)+'</small></div>'+(score===null?'':'<span class="score">推荐指数 <b>'+score+'</b>/100</span>')+'</div></article>'
}
let grams={};
function tile(i){return '<span class="tile" aria-hidden="true" style="background-position:'+(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></span>'}
function showPot(){
 const kw=$('search').value.trim().toLowerCase(), cat=$('cat').value, groups=new Map();
 const area=$('canteen').value, unit=area==='旦苑'?'克':'两';
 const methods=area==='北区'?potData.methods:area==='南区'?['麻辣香锅','麻辣烫','麻辣拌']:[];
 for(const d of current){
  if(onlyFav||!d.by_weight||(floor&&floor!==d.floor)||(selected.size&&!selected.has(d.window))||(cat&&cat!==d.category))continue;
  if(!groups.has(d.window))groups.set(d.window,[]);
  groups.get(d.window).push(d);
 }
 const panels=[],active=[];
 for(const [w,items] of groups){
  if(![w,...methods,...items.flatMap(d=>[d.name,d.category])].some(x=>x.includes(kw)))continue;
  const opened=selected.size||kw||cat||!ranked.length||$('panel'+items[0].id)?.open;
  const fields=items.map((d,i)=>{
   if(!d.price)return '<label>'+tile(3)+'米饭<b>随餐免费</b></label>';
   active.push(d);
   return '<label>'+(w==='南粉北面'?art(d):tile(i%2+1+Number(area==='北区'&&i===2)*2))+esc(d.name)+'<b>¥'+d.price+' / '+esc(d.unit)+'</b><input type="number" min="0" step="'+(unit==='克'?50:0.5)+'" id="qty'+d.id+'" value="'+esc(grams[d.id]||'')+'" placeholder="0 '+unit+'"></label>'
  }).join('');
  panels.push('<details class="potbox" id="panel'+items[0].id+'" '+(opened?'open':'')+'><summary>'+esc(w)+'　'+area+items[0].floor+'楼 · 按'+unit+'估价</summary><div class="potgrid">'+fields+'</div><output id="sum'+items[0].id+'"></output><p class="muted">1 两 = 50 克，按实际称重结算。'+(area==='北区'?'按香锅和米饭估算，其他做法请向窗口确认。选菜时左荤右素。':'')+'</p>'+(methods.length?'<div class="styles">'+methods.map((name,i)=>'<div>'+tile(area==='南区'?[0,8,7][i]:i<2?i:i+2)+esc(name)+'</div>').join('')+'</div>':'')+'</details>')
 }
 $('pot').innerHTML=panels.join('');
 function sum(){
  for(const [w,items] of groups){
   const out=$('sum'+items[0].id);if(!out)continue;
   let amount=0;
   for(const d of items.filter(x=>x.price)){
    const v=grams[d.id]=$('qty'+d.id).value;
    amount+=+v<0?NaN:+v*d.price/(unit==='两'?1:d.unit==='500g'?500:50)
   }
   amount=+amount.toFixed(2);
   out.textContent=!Number.isFinite(amount)?'请输入非负重量':'预计 ¥'+amount.toFixed(2)+($('budget').value&&amount>+$('budget').value?'，超出预算':'')
  }
 }
 for(const d of active)$('qty'+d.id).oninput=sum;
 sum();return panels.length>0
}
function render(keep=false){
 if(!keep)shown=10;
 ranked=recommend();const potVisible=showPot();
 $('count').textContent=current.filter(d=>saved.has(d.id)).length;
 $('fav').classList.toggle('on',onlyFav);$('title').textContent=onlyFav?'我的收藏':'推荐菜单';
 $('total').textContent=potVisible&&!ranked.length?'称重菜单':'共 '+ranked.length+' 款';
 $('list').innerHTML=ranked.slice(0,shown).map(card).join('')||'<div class="empty"><h3>没有符合条件的菜品</h3><p>'+(onlyFav?'可以先点菜品旁的爱心收藏，再回来查看。':'试试提高预算或减少筛选条件。')+'</p><button id="again">重置筛选</button></div>';
 if(potVisible&&!ranked.length)$('list').innerHTML='';
 if($('again'))$('again').onclick=reset;
 $('more').hidden=ranked.length<=shown;$('random').disabled=!ranked.length
}
function modal(title,html){$('modalTitle').textContent=title;$('body').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
function pick(){
 const fresh=ranked.filter(x=>!x.repeat);
 const choices=fresh.length?fresh:ranked;
 let i=Math.floor(Math.random()*choices.length);
 if(choices.length>1&&choices[i].d.id===last)i=(i+1)%choices.length;
 last=choices[i].d.id;modal('这次吃这个',card(choices[i])+'<button class="solid" id="next">再换一道</button>');$('next').onclick=pick;$('next').disabled=choices.length===1
}
document.addEventListener('click',e=>{
 const log=e.target.closest("[data-eat]");if(log)return logMeal(allRows.find(x=>x.id===log.dataset.eat));
 const b=e.target.closest('[data-id]');if(!b)return;
 const id=b.dataset.id;if(saved.has(id))saved.delete(id);else saved.add(id);
 profile.favorites=[...saved];persist();b.classList.toggle('kept',saved.has(id));b.setAttribute('aria-pressed',saved.has(id));render(true)
});
$('clear').onclick=reset;$('canteen').onchange=reset;$('all').onclick=()=>{selected.clear();refresh(true)};
$('advanced').onclick=()=>{$('advanced').textContent=$('filters').classList.toggle('expanded')?'收起条件 －':'更多条件 ＋'};
$('fav').onclick=()=>{onlyFav=!onlyFav;render()};
$('more').onclick=()=>{shown+=10;render(true)};
for(const id of ['sort','cat','prefer','budget','search','likes','avoid'])$(id).oninput=()=>render();
$('random').onclick=pick;$('close').onclick=()=>$('modal').close();
$('about').onclick=()=>modal('推荐指数怎么算？','<p>先按窗口、品类、搜索、预算和排除词筛选，再给剩下的菜品打分。</p><p>价格只用于预算筛选与手动排序。优先菜名、楼层和个人记录分别占 50、10、25 份，仅对已启用项折算百分制。个人记录考虑收藏、吃过的次数、用餐反馈和窗口，最近吃过会减分。没有任何偏好或历史时按菜单顺序展示。</p><p>组合反馈作用于整套中的各项。排除词仅按菜名匹配，具体配料请向窗口确认。</p>');
const header='食堂,楼层,窗口,菜名,价格,分类,规格,备注';
function parseCSV(text){
 let rows=[],r=[],s='',quoted=false;
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n';
 for(let i=0;i<text.length;i++){
  let c=text[i];
  if(c==='"'){
   if(quoted&&text[i+1]==='"'){s+='"';i++}else quoted=!quoted;
  }else if(!quoted&&(c===','||c==='\n')){
   r.push(s.trim());s='';
   if(c==='\n'){rows.push(r);r=[]}
  }else s+=c;
 }
 if(quoted||rows.shift().join(',')!==header)throw Error('请使用随包模板，保留表头并保存为 CSV UTF-8。');
 let keys=new Set(base.map(d=>JSON.stringify([d.canteen,d.floor,d.window,d.name,d.unit]))), result=[];
 rows.forEach((row,i)=>{
  if(!row.some(Boolean))return;
  let [canteen,f,window,name,p,category,unit,note]=row;
  window=(window||'').replace(/（暂称）$|（暂存）$/,'').trim();
  let floor=Number((f||'').replace(/[楼Ff]$/,'')),price=Number((p||'').replace(/元$/,''));
  if(row.length>8||!canteen||!window||!name||!Number.isSafeInteger(floor)||floor<=0||!Number.isFinite(price)||price<=0)throw Error('第 '+(i+2)+' 行有误，请检查前五列、楼层及价格。');
  unit=unit||'份';
  let key=JSON.stringify([canteen,floor,window,name,unit]);
  if(keys.has(key))throw Error('第 '+(i+2)+' 行菜品重复。');
  keys.add(key);result.push({canteen,floor,window,name,price,unit,category:category||'其他',note:note||'',alternatives:[],id:'X'+key});
 });
 if(!result.length)throw Error('这是空模板。请先在第 2 行起填写菜品。');
 return result;
}
$('importBtn').onclick=()=>{
 modal('导入新增食堂菜单','<p>用 Excel 填写 data 文件夹中的新增食堂菜单.csv，前五列必填。保存为 CSV UTF-8 后选择该文件。</p><p>导入后保留三个食堂的内置菜单，并替换本浏览器上一次导入的 '+extras.length+' 条附加记录。请把所有新增菜放在同一张表中。</p><input style="width:100%" type="file" accept=".csv" id="file"><p role="status" id="message"></p><button class="solid" id="apply" disabled>确认导入</button> <button id="sample">下载空白模板</button>');
 $('sample').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+header+'\r\n'],{type:'text/csv;charset=utf-8'}));a.download='新增食堂菜单.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 $('file').onchange=async()=>{
  $('apply').disabled=true;
  const file=$('file').files[0];if(!file)return;
  try{
   let added=parseCSV(await file.text());
   $('message').textContent='可导入 '+added.length+' 条，涉及 '+unique(added.map(d=>d.canteen)).join('、')+'。';
   $('apply').disabled=false;
   $('apply').onclick=()=>{extras=added;$('modal').close();$('notice').textContent='成功导入 '+added.length+' 条菜单记录。';save('extra',extras);init(added[0].canteen)}
  }catch(e){$('message').textContent=e.message}
 }
};
// PROFILE_MODULE
