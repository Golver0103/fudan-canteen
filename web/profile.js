// 个人档案只写入本浏览器，备份一次仅包含当前用户。
const localDay=(now=new Date())=>new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
function freshProfile(name){
 return {name,favorites:[],history:[],preferences:{likes:'',avoid:'',budget:'',days:3}}
}
function checkProfile(p){
 const text=(v,n)=>typeof v==='string'&&v.length<=n;
 const price=v=>typeof v==='number'&&v>=0&&Number.isFinite(v);
 const date=v=>text(v,10)&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 const id=v=>text(v,2048)&&v.length>0;
 const pref=p?.preferences;
 if(!p||!text(p.name,24)||!p.name.trim()||!pref||!text(pref.likes,200)||!text(pref.avoid,200)||
 !text(pref.budget,20)||(pref.budget!==''&&(!/^\d+(\.\d+)?$/.test(pref.budget)||!price(+pref.budget)))||
 ![0,1,3,7].includes(pref.days)||!Array.isArray(p.favorites)||!p.favorites.every(id)||!Array.isArray(p.history))
 throw Error('档案格式有误，请选择本站导出的个人 JSON 文件。');
 const out=freshProfile(p.name.trim());
 out.preferences={likes:pref.likes,avoid:pref.avoid,budget:pref.budget,days:pref.days};
 out.favorites=unique(p.favorites);
 out.history=p.history.map(h=>{
  if(!h||!date(h.date)||!id(h.id)||![h.name,h.canteen,h.window,h.unit].every(t=>text(t,1024)&&t.trim())||!price(h.price)||!Number.isSafeInteger(h.floor)||h.floor<1)throw Error('用餐记录格式有误，未导入。');
  const extra={};
  if(h.rating!==undefined){
   if(![-1,0,1].includes(h.rating))throw Error('反馈信息有误');
   extra.rating=h.rating
  }
  if(h.items!==undefined){
   if(!Array.isArray(h.items)||h.items.length<2||h.items.length>3)throw Error('搭配数量有误');
   extra.items=h.items.map(x=>{
    if(!x||!id(x.id)||![x.name,x.window,x.unit,x.canteen].every(t=>text(t,1024)&&t.trim())||!Number.isSafeInteger(x.floor)||x.floor<1||!price(x.price))throw Error('搭配明细有误');
    return {id:x.id,name:x.name,window:x.window,unit:x.unit,canteen:x.canteen,floor:x.floor,price:x.price}
   })
  }
  return {...extra,date:h.date,id:h.id,name:h.name,window:h.window,canteen:h.canteen,floor:h.floor,price:h.price,unit:h.unit}
 });
 return out
}
function backup(p){return JSON.stringify({format:'CDT-profile',version:2,exportedAt:new Date().toISOString(),profile:checkProfile(p)},null,2)}
function restore(str){
 const obj=JSON.parse(str.replace(/^\uFEFF/,''));
 if(obj?.format!=='CDT-profile'||![1,2].includes(obj.version))throw Error('文件类型或版本不支持。请使用本站导出的个人档案。');
 return checkProfile(obj.profile)
}
let profiles=[],profile,blocked=false;
try{
 const store=JSON.parse(localStorage.getItem('cdt15_profiles'));
 if(store){
  profiles=store.list.map(checkProfile);profile=profiles[store.active];if(!profile)throw Error()
 }
}catch{blocked=true}
if(!profile){
 profile=freshProfile('我的档案');profiles=[profile];
 const old=read('saved',[]);
 if(Array.isArray(old))profile.favorites=old.filter(v=>typeof v==='string'&&v.length&&v.length<=2048)
}
function persist(){
 try{
  if(blocked)throw Error();
  localStorage.setItem('cdt15_profiles',JSON.stringify({active:profiles.indexOf(profile),list:profiles}));
  return true
 }catch{
  $('notice').textContent='本地存储不可用或空间不足。请在关闭网页前导出 JSON。';
  return false
 }
}
function activate(p){
 profile=p;saved=new Set(p.favorites);last=null;
 $('me').textContent='我的档案';$('me').title=p.name;
 $('notice').textContent='当前档案 · '+p.name;
 persist();init($('canteen').value)
}
function addProfile(p){
 let original=p.name,i=2;
 while(profiles.some(x=>x.name===p.name))p.name=original.slice(0,15)+' ('+(i++)+')';
 profiles.push(p);activate(p)
}
function recentMeals(){
 const day=Date.parse(localDay());
 return new Set(profile.history.filter(h=>{
  const diff=(day-Date.parse(h.date))/86400000;
  return diff>=0&&diff<profile.preferences.days
 }).flatMap(h=>partList(h).map(x=>x.id)))
}
function logMeal(d,items=null){
 if(items)d={...d,name:items.map(x=>x.name).join(' ＋ '),price:items.reduce((s,x)=>s+cents(x.price),0)/100,unit:'整套',window:unique(items.map(x=>x.window)).join('、'),alternatives:[]};
 const opts=[d,...d.alternatives];
 modal('记一餐','<div class="bio">'+(items||[d]).map(art).join('')+'<strong>'+esc(d.name)+'</strong>'+esc(d.canteen)+' · '+esc(d.window)+' · '+esc(profile.name)+'</div><label class="field">日期<input id="mealDay" type="date" max="'+localDay()+'" value="'+localDay()+'"></label><label class="field">规格<select id="mealSize"></select></label><label class="field">实付金额（元）<input id="paid" type="number" min="0" step=".01" value="'+d.price+'"></label><label class="field">这餐感觉如何？<select id="rating"><option value="0">先不评价</option><option value="1">喜欢，还想吃</option><option value="-1">以后少推荐</option></select></label><button id="record"  class="solid">保存记录</button>');
 options('mealSize',opts.map((o,i)=>[i,o.unit+' · ¥'+o.price]));
 $('mealSize').onchange=()=>$('paid').value=opts[+$('mealSize').value].price;
 $('record').onclick=()=>{
  if(!$('mealDay').value||!$('mealDay').reportValidity()||!$('paid').value||!$('paid').reportValidity())return alert('请检查用餐日期与金额。');
  const {id,name,window,canteen,floor}=d;
  const extra={rating:+$('rating').value};
  if(items)extra.items=items.map(({id,name,canteen,floor,window,unit,price})=>({id,name,canteen,floor,window,unit,price}));
  profile.history.unshift({...extra,id,name,window,canteen,floor,date:$('mealDay').value,price:+$('paid').value,unit:opts[+$('mealSize').value].unit});
  $('modal').close();$('notice').textContent=profile.name+' · 已记录 '+name+'，可在我的档案中查看或撤销。';persist();render(true)
 }
}
function downloadProfile(){
 const a=document.createElement('a');
 a.download='食堂档案_'+profile.name.replace(/[^\u4e00-\u9fa5a-zA-Z0-9_-]/g,'_')+'_'+localDay()+'.json';
 a.href=URL.createObjectURL(new Blob([backup(profile)],{type:'application/json'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function personal(){
 modal('我的档案','<div class="bio"><strong>'+esc(profile.name)+'</strong>收藏 '+saved.size+' 道　记录 '+profile.history.length+' 次用餐</div>'+
 '<div class="tools"><button id="outJSON" class="solid">导出 JSON</button><button id="inJSON">导入 JSON</button><button id="prefs">设置偏好</button></div>'+
 '<small>仅保存在当前浏览器。换浏览器或移动网页前请导出。档案为明文，共用设备上的其他人也可以查看。</small>'+
 '<label class="field">切换档案<select id="who"></select></label><div class="tools"><button id="createP">新建档案</button><button id="renameP">改名</button><button class="danger" id="removeP">删除当前档案</button></div>'+
 '<h3>用餐记录</h3><div id="meals"></div><button id="older">更多记录</button>');
 options('who',profiles.map((p,i)=>[i,p.name]));$('who').value=profiles.indexOf(profile);
 $('who').onchange=()=>{activate(profiles[+$('who').value]);personal()};
 $('outJSON').onclick=downloadProfile;$('inJSON').onclick=uploadProfile;$('prefs').onclick=settings;
 for(const k of ['createP','renameP'])$(k).onclick=()=>{
  const n=prompt('档案名称（最多 24 个字符）',k==='createP'?'':profile.name)?.trim();
  if(!n)return;
  if(n.length>24||profiles.some(x=>x.name===n))return alert('名称过长或已存在。');
  if(k==='createP')addProfile(freshProfile(n));else{profile.name=n;activate(profile)}
  personal()
 };
 $('removeP').onclick=()=>{
  if(!confirm('确定删除「'+profile.name+'」的本地档案、收藏与用餐记录？请先导出备份。'))return;
  profiles.splice(profiles.indexOf(profile),1);
  if(!profiles.length)profiles.push(freshProfile('我的档案'));
  activate(profiles[0]);personal()
 };
 let limit=0;
 function moreMeals(){
  limit+=15;
  $('meals').innerHTML=profile.history.slice(0,limit).map((h,i)=>'<div class="entry">'+partList(h).map(x=>art(allRows.find(d=>d.id===x.id)||x)).join('')+'<button data-undo="'+i+'">撤销</button><b>'+esc(h.name)+' · ¥'+h.price+'</b><br><small>'+h.date+' · '+esc(h.canteen)+' '+h.floor+'楼 · '+esc(h.window)+' · '+esc(h.unit)+(h.rating===1?' · 喜欢':h.rating===-1?' · 少推荐':'')+'</small></div>').join('')||'<p>在菜品卡片点「记一餐」即可添加记录。</p>';
  $('older').hidden=limit>=profile.history.length
 }
 $('older').onclick=moreMeals;moreMeals();
 $('meals').onclick=e=>{
  const b=e.target.closest('[data-undo]');
  if(b&&confirm('撤销这条用餐记录？')){profile.history.splice(+b.dataset.undo,1);persist();render(true);personal()}
 }
}
function settings(){
 const p=profile.preferences;
 modal('偏好设置','<label class="field">默认预算上限（元）<input type="number" min="0" step="1" id="pBudget" placeholder="不限" value="'+esc(p.budget)+'"></label>'+
 '<label class="field">优先菜名<input maxlength="200" id="pLikes" value="'+esc(p.likes)+'" placeholder="例如 牛肉 鸡肉"></label>'+
 '<label class="field">排除菜名<input maxlength="200" id="pAvoid" value="'+esc(p.avoid)+'"></label>'+
 '<label class="field">减少重复推荐<select id="days"></select></label><p>近期吃过的菜会降低推荐优先级。随机选餐优先从没吃过或近期没吃的菜里选。天数包含今天。</p><button class="solid" id="commit">保存并应用</button>');
 options('days',[[0,'关闭'],[1,'今天'],[3,'最近 3 天'],[7,'最近 7 天']]);$('days').value=p.days;
 $('commit').onclick=()=>{
  const budget=$('pBudget').value;
  if(!$('pBudget').reportValidity()||budget.length>20||!/^\d*$/.test(budget))return alert('请输入非负整数预算或留空。');
  profile.preferences={budget,likes:$('pLikes').value,avoid:$('pAvoid').value,days:+$('days').value};
  persist();reset();personal()
 }
}
function uploadProfile(){
 modal('导入个人档案','<p>选择另一台设备导出的 JSON。确认后新增独立档案，同名时自动编号，已有记录保持不变。</p><input type="file" id="profileFile" accept=".json,application/json"><p id="preview" role="status"></p><div class="tools"><button class="solid" id="acceptP" disabled>确认导入并切换</button><button id="backP">返回</button></div>');
 $('backP').onclick=personal;
 const input=$('profileFile'),button=$('acceptP'),preview=$('preview');
 input.onchange=async()=>{
  button.disabled=true;button.onclick=null;
  const f=input.files[0];preview.textContent='';if(!f)return;
  try{
   const p=restore(await f.text());if(input.files[0]!==f)return;
   const available=new Set(allRows.map(d=>d.id)),missing=p.favorites.filter(x=>!available.has(x)).length;
   preview.textContent=p.name+' · '+p.favorites.length+' 个收藏 · '+p.history.length+' 条用餐记录 · '+(p.preferences.budget?'预算上限 '+p.preferences.budget+' 元':'不限预算')+(missing?'。其中 '+missing+' 个收藏暂未匹配菜单，已保留编号。':'');
   button.disabled=false;
   button.onclick=()=>{button.disabled=true;addProfile(p);personal()}
  }catch(e){if(input.files[0]===f)preview.textContent=e instanceof SyntaxError?'无法解析 JSON，请检查文件。':e.message}
 }
}
$('me').onclick=personal;
activate(profile);
