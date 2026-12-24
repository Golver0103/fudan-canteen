const fs=require('fs'), assert=require('assert'),html=fs.readFileSync('docs/index.html','utf8')
assert(html.includes('step="1" id="budget"'))
let dom={};
function el(){return {value:'',append(){},classList:{toggle(){}},replaceChildren(){},insertAdjacentHTML(){},setAttribute(){},set innerHTML(s){this.html=s;if(s.startsWith('<option'))this.value=s.match(/value="([^"]*)"/)[1];for(let m of s.matchAll(/id="(qty[^"]+)" value="([^"]*)"/g))document.getElementById(m[1]).value=m[2]},get innerHTML(){return this.html}}}
const document={createElement:el,addEventListener(){},getElementById:id=>dom[id]??=el()}
const vm=require('vm'), code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n')
function browser(data){
 dom={}
 let store=data||{}
 const ctx=vm.createContext({document,console,assert,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v}})
 vm.runInContext(code,ctx)
 return src=>vm.runInContext(src,ctx)
}
const first={}, second={}
let a=browser(first)
const file=a(`
profile.name='同学';
const d=base[0];profile.favorites=[d.id];profile.preferences.likes='鸡';
profile.history=[{id:d.id,name:d.name,window:d.window,floor:d.floor,canteen:d.canteen,date:localDay(),unit:d.unit,price:11.5}];
activate(profile);
assert(recentMeals().has(d.id))
assert(saved.has(d.id))
backup(profile)`)
a=browser(first)
a("assert.equal(profile.history[0].price,11.5);assert.equal($('likes').value,'鸡')")
let b=browser(second)
b('assert.equal(saved.size,0);assert.equal(profile.history.length,0)')
b('const input='+JSON.stringify(file))
b(`
const restored=restore(input)
assert.equal(profiles.length,1)
addProfile(restored)
assert.equal(saved.size,1)
assert.equal($('likes').value,'鸡')
assert(recentMeals().has(base[0].id))
assert.deepEqual(JSON.parse(backup(profile)).profile,JSON.parse(input).profile)
addProfile(restore(input))
assert.equal(profile.name,'同学 (2)')
assert.equal(profiles.length,3)
const before=JSON.stringify(profiles)
for(const bad of ['{','{}',input.replace('"version": 2','"version": 3'),input.replace('"price": 11.5','"price": -3')])assert.throws(()=>restore(bad))
assert.equal(before,JSON.stringify(profiles))
activate(profiles[0])
assert.equal(saved.size,0)
assert.equal(recentMeals().size,0)
`)
b=browser(second)
b('assert.equal(profiles.length,3);assert.equal(saved.size,0);activate(profiles[1]);assert.equal(saved.size,1)')
console.log('JSON 迁移、持久化、档案隔离、同名处理、错误校验通过')
let c=browser({})
c(`
const old=JSON.parse(backup(profile));old.version=1;
assert.equal(restore(JSON.stringify(old)).history.length,0)
assert.equal(base.length,867)
const data=base.filter(d=>d.canteen==='北区'&&d.floor===1)
const team=party(base,[{limit:1600,likes:['牛肉'],avoid:['面']},{limit:1400,likes:['鸡'],avoid:['猪']}])
assert(team.length&&team[0].min===1)
for(const t of team){
 assert(t.choices.every(x=>place(x.d)===t.where))
 assert(t.choices[0].d.price<=16&&!t.choices[0].d.name.includes('面'))
 assert(t.choices[1].d.price<=14&&!t.choices[1].d.name.includes('猪'))
}
assert.equal(party(base,[{limit:1,likes:[],avoid:[]}]).length,0)
const sets=combinations(data,['主餐','饮料'],1800,['石锅'],['鸡'])
assert(sets.length>0&&sets[0].items[0].name.includes('石锅'))
assert(sets.every(s=>s.sum<=1800&&s.items.every(x=>!x.name.includes('鸡'))))
assert(combinations(base,['米饭','荤菜','素菜'],800,[],[]).length)
const items=sets[0].items
const h={...items[0],date:'2025-01-01',price:15.8,rating:1,items}
profile.history=[h,{...h,date:'2025-12-31',items:items.slice().reverse()},{...h,date:'2026-01-01'}]
const rec=restore(backup(profile))
const report25=annual(rec.history,2025)
assert.equal(report25.total,3160)
assert.equal(report25.count,2)
assert.equal(report25.pairs[0][1],2)
assert.equal(report25.windows.length,2)
assert.equal(annual(rec.history,2026).total,1580)
assert.equal(annual(rec.history,2024).total,0)
assert(taste()(items[0]).points>0)
profile.history[2].rating=-1
assert(taste()(items[0]).points<0)
assert(annual([{...h,items:[items[0],items[0]]}],2025).windows[0][1]===1)
assert(base.filter(d=>!d.by_weight).every(d=>art(d).includes('svg')))
`)
console.log('通过多人预算和排除词、搭配、历史反馈、跨年报告、同窗去重、旧版导入测试')
assert(html.includes('background:white url(data:image/png;base64,'+fs.readFileSync('web/dishes.png').toString('base64')+')'))
c(`
const drawings=base.map(art);
assert.equal(new Set(drawings.filter(s=>s.includes('dish-sheet')).map(s=>s.match(/background-position:[^"]+/)[0])).size,16);
for(const n of ['经典牛肉芝士汉堡','鲜肉小馄饨','田园蔬菜色拉','牛肉蛋包饭','金枪鱼三明治'])assert(art(base.find(d=>d.name===n)).includes('dish-sheet'));
assert(drawings.every(s=>!s.includes('NaN') && s.endsWith('</svg>')));
`)
console.log('图标内嵌、16 种插画定位、三食堂菜品绘制检查通过')
const demo=browser()
demo(`
$('backGate').focus=$('north').focus=()=>{};
for(const [id,area] of [['south','南区'],['yuanGate','旦苑'],['north','北区']]){
 $(id).onclick();assert.equal($('canteen').value,area);assert(!$('menuPage').hidden);
 $('backGate').onclick();assert($('menuPage').hidden);
}
for(const [id,target] of [['goParty','party'],['goCombo','combo'],['goReview','review']]){
 let ok=false;$(target).click=()=>{ok=true};$(id).onclick();assert(ok)
}
const duo=party(base,[{likes:['石锅拌饭'],avoid:[],limit:1000},{likes:['三明治'],avoid:[],limit:1500}])[0];
console.log(duo.where,duo.choices.map(x=>x.d.name))
const meal=combinations(current,['主餐','饮料'],1700,['传统石锅拌饭','茉莉柠檬茶'],[])[0];
console.log(meal.items.map(x=>x.name),meal.sum);assert.equal(meal.sum,1700);
assert.equal(duo.min,1);
`)
