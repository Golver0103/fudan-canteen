// 用食材小图层组合不同菜品，图形只作示意，不代表实际配料。
function art(d){
 const n=d.name, c=d.category, has=re=>re.test(n), ink='#523828', cream='#fff8de',gold='#ffc345',red='#eb5532',green='#73b549',brown='#ae542d',tan='#eda367',white='#fffdf2',pink='#f39286';
 const ellipse=(x,y,a,b,f,s=ink,w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>',
 path=(a,f='none',s=ink,w=2)=>'<path d="'+a+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>',
 g=(v,x,y,r=0,z=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+z+')">'+v+'</g>',
 dot=(x,y,r,f)=>ellipse(x,y,r,r,f,'none'), repeat=(num,fn)=>Array.from({length:num},(_,i)=>fn(i)).join('');
 let bg='#fff2d7',pic='', seed=Array.from(n).reduce((a,b)=>a+b.charCodeAt(0),0);
 function finish(){
 return '<svg class="food" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="92" height="92" role="img" aria-label="'+esc(n)+'示意图" stroke-linejoin="round" stroke-linecap="round" style="background:'+bg+'">'+ellipse(54,89,36,5,'#63382020','none')+pic+'</svg>'
 }
 const leaf=path('M0 9Q-19 0-10-7Q-7-16 0-9Q13-15 10-4Q13 4 0 9Z',green)+path('M0 11V-5M0 4L-6-2M0 1L6-5','none','#427431',1.8);
 const egg=path('M-16 3Q-20-9-7-10Q2-17 12-10Q22-3 14 6Q10 15-4 11Q-13 13-16 3Z',white)+ellipse(0,-1,8,7,gold,'#ba651d',1.5)+dot(-2,-4,2,white);
 const chili=path('M-11 5Q1 2 3-5Q12-9 10-1Q7 9-11 5Z',red)+path('M7-5L11-9','none','#3c7e38',3);
 const mushroom=path('M-3 0L-5 10Q0 13 5 10L3 0',cream)+path('M-13 1C-12-15 11-17 13 1Q0 8-13 1Z','#9e5838')+path('M-5-6L5-1M4-7L-5-1','none',cream,2);
 const lotus=ellipse(0,0,14,12,'#ffe0a3')+repeat(7,i=>dot(8*Math.cos(i*.898),7*Math.sin(i*.898),2.2,'#ad6236'))+dot(0,0,1.8,brown);
 const shrimp=path('M6 6Q-4 12-7 2Q-8-4 2-3L6-9L12-3L7 2Q-3-3 1 3L10 6Q-3 19-12 7Q-19-6-3-12L5-10L2-3', '#ff8e57')+path('M-13-4L-7-2M-12 6L-6 4M-6-10L-3-4','none',cream);
 const wheel=(col)=>ellipse(0,0,13,13,col)+ellipse(0,0,10,10,col,cream)+repeat(6,i=>g(path('M0 0L0 10','none',cream,1.5),0,0,i*60));
 const cube=f=>path('M-11-6L2-10L11-5V6L-2 10L-11 5Z',f)+path('M-11-6L-2 0L11-5M-2 0V10','none','#8c552b',1.5)+path('M-6-6L1-8','none',white);
 const strip=f=>path('M-14-2Q-11-7 1-3L14-6L12 1L1 4L-11 3Z',f,ink,1.6);
 const meat=f=>path('M-15 3Q-18-6-9-8L3-10Q14-10 16-1Q18 8 2 9Q-8 12-15 3Z',f)+path('M-10-2Q0-8 9-4','none','#ffcf98',3);
 const leg=path('M3 1L15 6C19 0 24 6 22 9Q28 16 16 14L2 8Z',white)+path('M-19 5Q-24-9-11-13Q1-15 11-1Q13 6 6 10Q-13 17-19 5Z','#cd6428')+path('M-13-5Q-9-10-4-7','none',gold,3);
 const fish=path('M-18 0Q-4-17 12-4L20-10V10L12 4Q-4 16-18 0Z','#ffc38c')+dot(-10,-1,2,ink)+path('M-4-6Q0 0-4 6');
 const corn=path('M-13-8H10Q17 0 10 9H-13Q-18 1-13-8Z',gold)+path('M-8-8V9M-1-8V9M6-8V9M-14-2H13M-14 4H13','none','#bd6715',1.4);
 const sprinkles=(color=green)=>repeat(6,i=>g(path('M-2 0H2','none',color,3),28+((i*21+seed)%51),40+(i*7+seed)%16,i*62));
 const face=dot(44,75,2,ink)+dot(64,75,2,ink)+path('M50 77Q54 82 58 77')+ellipse(38,78,4,2,pink,'none')+ellipse(70,78,4,2,pink,'none');
 const plate=ellipse(54,60,46,27,'#8cbec0',ink,3)+ellipse(54,55,46,27,white,ink,2.6)+ellipse(54,55,39,21,'#ffeacb','#589996',1.8);
 function bowl(fill,col){
 return path('M37 82V89Q54 95 71 89V82Z',white,ink,3)+path('M10 47Q16 89 54 87Q92 89 98 47Z',col,ink,3)+ellipse(54,46,44,20,white,ink,3)+ellipse(54,47,39,15,fill,ink,1.7)+face
 }
 const steam=repeat(2,i=>g(path('M0 0C-8-7 8-8 1-16','none','#ca9170',2.8),45+15*i,24));
 // 按菜名优先匹配，避免将“西餐意面汉堡”窗口的披萨画成汉堡。
 const icons=[/汉堡/,/披萨/,/三明治/,/薯条|^土豆条$/, /石锅拌饭/,/馄饨/,/烧麦/,/韩式.*年糕$/, /牛排(?!能量)|牛仔骨|铁板牛肉粒|金牌孜然羊肉/,/肉串|小串|鸡皮串|骨肉相连/,/火锅|锅仔|砂锅|暖锅|锡纸煲|猪肚鸡|麻辣全家福|黑鸭.*煲/,/烤黑鱼|烤鲢鱼|松子鲈鱼|鲫鱼/,/色拉|能量碗|蘸水全蔬/,/意大利|意面|螺丝面|直细面|空心面/,/蛋包饭/,/黑糖珍珠(?!牛乳抹茶)/];
 const idx=icons.findIndex(has);
 if(idx>=0){
  const extra=has(/虾|海鲜/)?shrimp:has(/鱼/)&&idx!==11?fish:has(/菇/)?mushroom:has(/玉米/)?corn:has(/辣|泡菜|藤椒/)?chili:has(/绿酱|荠菜|素食|蔬菜/)?leaf:has(/南瓜|榴莲|咖喱/)?cube(gold):has(/鸡肉|鸡腿/)?leg:'';
  return '<svg class="food dish-sheet" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="92" height="92" role="img" aria-label="'+esc(n)+'示意图" style="background-position:'+([0,33.33,66.15,100][idx%4])+'% '+Math.floor(idx/4)*100/3+'%">'+(extra?g(extra,85,84,-12,.89):'')+'</svg>'
 }
 if(has(/拉法卷|鸡肉卷|鸡腿卷|春卷/)){
  pic=plate+repeat(2,i=>g(g(leaf,-19,-5,-45)+g(meat(tan),-13,0)+path('M-16-11H23Q33 1 23 12H-16Q-5 0-16-11Z',cream)+path('M-7-9L0 6M4-9L11 6','none',tan,3),46+i*16,39+i*20,-26));
  return finish()
 }
 if(has(/洋葱圈|鸡米花|黄金鸡块|蒜香鸡块|炸鲜奶|麻球|肉丸子|炸鸡$|^整鸡$/)){
  pic=plate+(has(/整鸡|炸鸡/)?g(leg,48,47,2,1.7)+g(leg,62,58,155,1.25):repeat(5,i=>g(ellipse(0,0,13,11,has(/肉丸/)?brown:'#f6a22a')+(has(/圈/)?ellipse(0,0,7,5,white):repeat(4,j=>dot(j*4-6,j%2*6-4,1.6,cream))),29+i%3*24+(i>2?12:0),39+Math.floor(i/3)*19,i*35)));
  return finish()
 }
 if(has(/大肉包|烤包子|馕$/)){
  pic=plate+ellipse(54,48,32,24,has(/大肉包/)?white:tan)+repeat(9,i=>g(path('M0 0Q9-8 0-16','none','#bb753d'),54,44,i*40))+dot(54,44,4,gold);
  return finish()
 }
 if(has(/^自制酸奶|醪糟|甜汤|小圆子|桃胶|西米露|糖藕羹|红豆年糕|^蒸蛋$/)){
  bg='#f8eafa';pic=bowl(has(/蒸蛋|南瓜/)?gold:has(/紫薯/)?'#c391d8':has(/红豆/)?'#b85e61':cream,'#a5d6dc')+path('M63 48L83 13Q97 6 94 21L73 50Z',white);
  pic+=has(/蒸蛋/)?sprinkles():has(/糖藕/)?g(lotus,39,43):repeat(8,i=>ellipse(31+i%4*14,40+Math.floor(i/4)*12,5,5,has(/酸奶|桃胶/)&&i%2?pink:white,'#bf8771',1));
  return finish()
 }
 if(has(/^(炒)?豆芽$|杭白菜|青菜$|菜心$|娃娃菜$|米苋|生菜$|西[蓝兰]花|干锅包菜|手撕包菜|^地三鲜|^金针菇|^芹菜香干|^海带结|^百叶结|^干煸肉沫豇豆/)){
  bg='#e7f4de';pic=plate+repeat(8,i=>g(has(/豆芽|金针菇/)?path('M0 10Q6 1 0-8','none',cream,5)+ellipse(0,-8,5,4,gold):has(/海带|百叶|豇豆/)?strip(has(/百叶/)?cream:green):leaf.replace(green,i%2?'#458d43':'#9dc74b'),27+i%4*17,39+Math.floor(i/4)*17,i*57));
  if(has(/肉片|肉沫|香干|地三鲜/))pic+=repeat(3,i=>g(cube(has(/香干/)?cream:brown),34+i*19,51,i*22,.8));
  return finish()
 }
 if(has(/番茄炒蛋|番茄鸡蛋浇头|尖椒鸡蛋|金钱蛋|卤蛋|擂椒皮蛋|^虾仁跑蛋/)){
  pic=plate+repeat(4,i=>g(ellipse(0,0,15,11,has(/皮蛋/)?brown:white)+dot(0,0,7,gold),32+i%2*32+(i>1?10:0),39+Math.floor(i/2)*18,i*32))+(has(/番茄/)?g(wheel(red),73,49)+g(wheel(red),38,60):has(/虾/)?g(shrimp,59,55):sprinkles());
  return finish()
 }
 if(has(/炒饭|滑蛋饭|土豆泥|杂粮饭|手抓饭/)){
  const mash=has(/土豆泥/),plain=has(/杂粮/),soft=has(/滑蛋/);
  pic=plate+ellipse(54,49,35,23,mash?cream:soft?gold:plain?'#dfbc94':'#ffd991')+repeat(28,i=>g(ellipse(0,0,soft||mash?6:3,soft||mash?3:1.7,[white,plain?brown:gold,mash?tan:green,soft?gold:tan][i%4],'none'),54+Math.cos(i*2.4)*Math.sqrt(i)*5.7,49+Math.sin(i*2.4)*Math.sqrt(i)*3.5,i*82));
  if(!plain)pic+=g(has(/虾|海鲜/)?shrimp:has(/鱿/)?fish:has(/香肠|红肠|火腿|腊肠/)?strip(pink):has(/鸡腿/)?leg:has(/茄子/)?strip('#92579e'):has(/蛋|扬州/)&&!soft?egg:meat(has(/鸡/)?tan:brown),54,44,-14,1.15)+sprinkles();
  return finish()
 }
 const fruit=has(/西瓜|草莓|杨梅/)?'#f46164':has(/桃桃|红柚|西柚/)?pink:has(/青提|黄瓜|绿豆|绿研|碧螺春/)?'#a3c85a':has(/红豆|红研/)?brown:has(/胡萝卜|芒/)?'#ff9326':has(/梨|香蕉/)?'#ffe891':has(/葡萄/)?'#9861b8':has(/芭乐/)?'#ff939b':has(/橙/)?'#ff9a22':has(/青柑/)?'#abd653':gold;
 if(/饮品|饮料站/.test(d.window)||/果茶|鲜奶茶|现磨咖啡|秋冬热饮/.test(c)||has(/拿铁|美式|奶茶|果茶/)){
  const coffee=has(/拿铁|美式/), ice=/果茶|果蔬汁|柠檬茶|夏季新品/.test(c)||has(/柚C/), tea=has(/抹茶|茉莉|奶绿/), taro=has(/芋泥/), cocoa=has(/可可/);
  bg=tea?'#e1f2db':coffee||cocoa?'#fae4d5':taro||has(/葡萄/)?'#f1e6ff':'#fff0cb';
  let liquid=has(/葡萄|芭乐|草莓|杨梅|青提|西瓜|梨|香蕉|芒|红豆|绿豆|红研|绿研|碧螺春|桃桃|红柚|西柚/)?fruit:tea?'#98bc61':has(/美式/)?'#74412e':cocoa?'#925237':taro?'#c89bd9':has(/荔枝|龙眼/)?'#ffe4b5':ice?fruit:has(/红茶/)?'#d39058':'#e8b274';
  let layer=has(/黑糖/)?'#814324':has(/米乳|椰|牛乳|西米|奶|拿铁/)?'#fff4d5':liquid;
  pic=path('M57 32L69 7L76 10L63 37Z',seed%2?red:green)+path('M24 29H84L78 87Q54 96 30 87Z',liquid,ink,3)+path('M29 56Q42 48 56 56T79 53L76 85Q54 93 32 85Z',layer,'none')+path('M23 23Q54 16 85 23V30Q54 36 23 30Z',white,ink,2.5);
  if(has(/芝士|云顶|奶芙/))pic+=path('M25 27Q19 18 34 17Q36 9 48 13Q64 4 73 17Q90 17 83 28Q55 33 25 27Z',cream);
  if(has(/珍珠|糯糯|麻薯|西米|脆脆/))pic+=repeat(8,i=>ellipse(37+(i%4)*11,81-Math.floor(i/4)*9,has(/西米/)?2.5:4,4,has(/珍珠/)?'#512913':cream,ink,1));
  if(has(/冰沙|奶昔|绿豆冰/))pic+=path('M24 25Q28 10 43 14Q54 2 64 13Q79 11 84 26Q53 31 24 25Z',liquid)+path('M35 20Q49 13 68 19','none',white,3);
  if(has(/西瓜/))pic+=g(path('M-15 6L0-13L15 6Q0 16-15 6Z',red)+path('M-15 6Q0 17 15 6','none',green,4)+dot(-4,1,1.6,ink)+dot(4,1,1.6,ink),77,32,23);
  else if(has(/草莓|杨梅|苹果|桃桃|雪梨/))pic+=g(ellipse(0,0,12,13,has(/雪梨/)&&!has(/苹果/)?'#d9da62':fruit===pink?pink:red)+g(leaf,4,-12,38,.6)+dot(-4,-4,2,white),29,29,-25);
  else if(has(/香蕉/))pic+=path('M16 17Q18 41 42 34Q21 53 16 17Z',gold);
  else if(has(/奥利奥/))pic+=ellipse(31,25,12,12,'#452a24')+ellipse(31,25,8,8,brown,cream);
  else if(ice||has(/橙|青柠|青提/))pic+=g(wheel(has(/柚/)?pink:has(/青柑/)?green:fruit),73,34,15);
  if(has(/葡萄/))pic+=repeat(6,i=>ellipse(42+i%3*9,68+Math.floor(i/3)*9,5,5,'#88409f'));
  if(has(/龙眼|荔枝/))pic+=repeat(3,i=>ellipse(39+i*14,73-i%2*6,7,7,white,has(/龙眼/)?brown:red));
  if(has(/红茶鲜奶茶|金牡丹/))pic+=g(leaf.replace(green,has(/金牡丹/)?gold:brown),28,26,-45,.65);
  if(has(/糯糯米乳|米麻薯/))pic+=g(ellipse(0,0,10,8,white)+dot(0,-2,3,cream),30,76,17);
  if(has(/厚芋泥西米椰/))pic+=repeat(4,i=>dot(38+9*i,63,3,'#ae73c4'));
  if(has(/红茶云顶/))pic+=repeat(3,i=>dot(45+7*i,20,2,brown));
  if(tea)pic+=g(leaf,30,24,-30,.8);
  if(coffee||cocoa)pic+=g(ellipse(0,0,8,12,coffee?'#81442c':'#603324')+path('M0-10Q5 0 0 10','none','#f1b77d'),76,77,35);
  if(has(/扁桃仁/))pic+=g(leaf.replace(green,tan),32,77,-36);
  if(has(/椰/))pic+=ellipse(28,77,12,10,white,brown,4);
  if(has(/金牡丹/))pic+=g(wheel(gold),71,67,10,.8);
  pic+=path('M33 39L35 52','none',white,4)+g(face,0,-26);
  return finish()
 }
 if(has(/煎蛋|荷包蛋|白煮蛋|锅贴|生煎|肉夹馍|馒头|花卷|发糕|饼$|煎饼果子|粽$|^鸡排$|油条|烤肠/)){
  bg='#ffefda';pic=plate;
  if(has(/荷包蛋|煎蛋/))pic+=g(egg,53,50,-9,1.95);
  else if(has(/白煮蛋/))pic+=g(ellipse(0,0,23,30,white)+ellipse(0,5,14,14,gold),54,48,25);
  else if(has(/粽$/))pic+=g(path('M-31 17L-7-26Q0-34 7-27L31 14Q32 24 0 29L-31 21Z','#639c43',ink,3)+path('M-27 9L27 16M-17-8L9 25M16-10L-11 25','none',cream,3)+ellipse(0,0,6,7,has(/蜜枣/)?red:brown),54,50);
  else if(has(/馒头|花卷|生煎/))pic+=repeat(2,i=>g(path('M-22 4Q-21-19 0-19Q20-19 22 4Q22 16 0 16Q-22 16-22 4Z',white,ink,2.5)+(has(/花卷/)?path('M-15 5Q-19-12 0-11T11 5Q-8 13-7 0T5-1'):has(/生煎/)?path('M-19 10Q0 18 19 10','none',brown,4)+dot(0,-10,4,green):''),36+i*34,44+i*11));
  else if(has(/烤肠|油条|锅贴|鸡排|卷饼/))pic+=repeat(has(/鸡排/)?4:2,i=>g(path('M-28-8H24Q35-1 26 9H-26Q-35 0-28-8Z',has(/烤肠/)?red:has(/卷|锅贴/)?cream:'#ec992c')+path('M-18-7L-11 2M-3-7L4 2M12-7L19 2','none',brown),has(/鸡排/)?30+i*15:48+12*i,has(/鸡排/)?46+i*2:37+21*i,has(/鸡排/)?68:-20));
  else pic+=ellipse(54,53,34,19,has(/肉夹馍/)?brown:tan)+ellipse(54,44,34,19,has(/紫薯/)?'#ba79bb':has(/肉夹馍/)?cream:gold)+g(path('M-25 0Q-20-15 0-12T21 2Q0 17-14 3Q-11-6 4-4T6 3','none','#b66927',2),54,44)+sprinkles(has(/韭菜|手抓|煎饼/)?green:has(/酱香/)?red:cream);
  return finish()
 }
 const noodle=has(/河粉|米粉|面$|面条|米线$|面[/]粉|叻沙|粉丝汤/), porridge=/粥/.test(c)||has(/粥$|豆腐脑|胡辣汤|银耳红枣汤/),rice=has(/饭|套餐|丼/)&&!has(/汤（配/),roll=has(/肠粉/);
 const soup=has(/酸辣|辣子|水煮|茄汁|红烧|油泼/)||c==='茄汁面'?'#e8793c':has(/酸汤|酸菜/)?gold:'#f8cf88';
 bg=noodle?'#fff0d6':porridge?'#f2e8fd':rice?'#e1f1e7':'#ffebdd';
 if(noodle){
  pic=bowl(soup,'#f5b261')+path('M45 29L89 7M47 33L96 15','none',ink,4);
  const thick=has(/刀削|扯面|裤带|biang|河粉/), width=thick?6:3;
  pic+=repeat(thick?3:5,i=>g(path('M0 0C-6 8 8 20-3 27Q-6 30-16 24','none',ink,width+2)+path('M0 0C-6 8 8 20-3 27Q-6 30-16 24','none',has(/米线|河粉/)?white:'#ffdd86',width),47+i*(thick?9:5),30-i*(thick?4:2)));
 }else if(porridge){
  const liquid=has(/紫薯/)?'#b486d0':has(/黑芝麻/)?'#807481':has(/红豆|八宝/)?'#b66256':has(/绿豆/)?'#b7ce77':has(/小米|南瓜/)?gold:has(/胡辣/)?'#ba703d':cream;
  pic=steam+bowl(liquid,'#a3d7d2')+path('M62 48L88 15Q99 12 95 21L72 51Z',white);
  if(has(/小丸|小圆|豆腐脑|豆沙|八宝|红枣|山药|银耳/))pic+=repeat(7,i=>ellipse(30+i%4*15,43+Math.floor(i/4)*10,6,5,has(/红枣|八宝|红豆/)&&i%2?brown:white,ink,1.4));
 }else if(has(/汤$|汤（配|^缸子羊肉|^冒菜|^油泼|^招牌油泼|^干锅|^酸汤|^水煮|酸菜鱼|^番茄鱼/)&&!rice){
  pic=steam+bowl(has(/泡菜|干锅|油泼/)?red:soup,'#ed996a');
 }else if(rice)pic=bowl(white,'#fbcc89')+path('M19 47Q16 32 25 32Q25 24 34 25Q39 14 48 20Q56 11 65 21Q77 17 81 29Q90 32 88 47',white,ink,2.5)+g(leaf,77,35,29);
 else if(c==='水煮'||c==='水饺')pic=steam+bowl(soup,'#f99a72');
 else pic=plate;
 if(roll){
  pic+=repeat(3,i=>g(path('M-31-7H27Q37-1 29 8H-31Z',white)+ellipse(-31,0,5,8,has(/火腿/)?pink:has(/鸡蛋/)?gold:brown)+path('M-18-2L17 0','none',tan,3),51+i*6,35+i*14,-12));
  if(has(/鸡蛋/))pic+=g(egg,70,57,12,.78)
 } else if(has(/水饺/)){
  pic+=repeat(4,i=>g(path('M-16 5Q-8-16 8-8L17 7Q0 14-16 5Z',cream)+path('M-8-3L-5 2M0-8V0M8-5L6 2'),33+i%2*34,37+Math.floor(i/2)*14,i%2?10:-13));
 }else if(!porridge||has(/排骨|鸡肉|皮蛋/)){
  let topping=has(/虾|海鲜/)?shrimp:has(/豆腐|兰花干|素鸡/)?cube(cream):has(/鳗鱼|秋刀鱼|鱼块|番茄鱼|鱿鱼|金枪鱼/)?fish:has(/鸡翅|翅根/)?leg:has(/金针菇|杏鲍菇|双菇/)?mushroom:has(/烤五花肉|烤梅花肉|烤牛五花/)?strip(pink):has(/鱼片|菜鱼|水煮鱼|巴沙鱼/)?fish:has(/鸡腿|鸭腿|大盘鸡/)?leg:has(/藕/)?lotus:has(/三菇|菌菇|茶树菇|^香菇面/)?mushroom:has(/鸡蛋|皮蛋/)?egg:has(/蟹味|方腿|亲亲肠/)?strip(pink):has(/鱼籽包|贡丸|虾味糕/)?ellipse(0,0,10,10,cream)+dot(0,-3,3,has(/虾/)?pink:gold):has(/肥肠/)?ellipse(0,0,10,9,tan)+ellipse(0,0,5,4,cream):has(/排骨|锅包|糖醋|咕咾|辣子|培根|干拌|哨子|杂酱|肉酱|肉沫|豌杂|炸酱|臊子/)?cube(has(/糖醋|辣子|咕咾/)?red:brown):has(/秋葵|辣白菜|黄瓜|菠菜|笋尖/)?leaf:has(/丝|肉柳|炒肉|韭菜|木耳|茄子|蹄筋|猪耳|带丝/)?strip(has(/茄子/)?'#935595':has(/鸡丝|笋丝|千张|云丝|腐竹|土豆丝/)?cream:has(/海带/)?'#387c46':tan):meat(has(/白切|盐水/)?'#ffe3ac':has(/叉烧|烧鸭/)?'#cd4931':has(/黑椒/)?'#77422a':has(/炸鸡/)?gold:brown);
  if(has(/^面条$|葱油拌面|菠菜汁|裤带|biang|油泼扯面|招牌米线/))topping=leaf;
  const thin=topping.startsWith('<path d="M-14'), many=thin||has(/豌杂|肉酱|臊子|哨子|杂酱|炸酱|培根/);
  let x=noodle?28:51,y=noodle?44:rice||porridge||c==='水煮'?42:51;
  if(many)pic+=repeat(8,i=>g(topping,x-13+i%4*8,y-10+Math.floor(i/4)*12,thin?50+i%3*13:i*31,noodle?.53:.78));
  else if(noodle)pic+=g(topping,x+2,y,-18,.91)+g(has(/番茄/)?wheel(red):has(/香菇/)?mushroom:has(/辣|椒/)?chili:leaf,79,42,20,.83);
  else pic+=repeat(3,i=>g(topping,x-20+i*21,y+(i%2?-7:4),i*16-18,has(/腿/)?1:.99));
 }
 if(has(/咖喱/))pic+=g(cube(gold),68,44,22,.9)+g(cube('#e87a2d'),38,51,-15,.76);
 if(has(/年糕/))pic+=repeat(3,i=>g(strip(cream),62+i*7,48,55,.72));
 if(has(/番茄/)&&!noodle)pic+=g(wheel(red),72,46,12,.87);
 if(has(/蒸蛋汤/))pic+=g(egg,55,43);
 if(has(/茭白|蒜苔/))pic+=repeat(3,i=>g(strip(has(/茭白/)?cream:green),37+i*15,42,-35,.87));
 if(has(/鱼香肉丝/))pic+=g(chili,66,48,8,.95)+g(strip('#e37939'),41,35,-50);
 if(has(/鸡排|肉排/))pic+=repeat(4,i=>g(strip(has(/黑椒/)?brown:'#f59f3f'),34+i*12,45,62,1.15));
 if(has(/鸭腿饭/))pic+=g(leg,50,42,-12,1.4);
 if(has(/鸡杂肠粉|肉沫肠粉|猪肉肠粉/))pic+=repeat(4,i=>g(cube(has(/鸡杂/)?brown:tan),39+i*10,42+i%2*6,i*12,.42));
 if(has(/胡辣汤/))pic+=repeat(4,i=>g(strip(cream),35+i*10,47-i%2*7,20,.52));
 if(has(/虾仁|豆腐/)&&!porridge)pic+=g(cube(white),61,51,6,.94);
 if(has(/芹|蒜苔|青椒|雪菜|葱爆|黄瓜|西葫芦|酸菜|双椒|韭菜/))pic+=repeat(3,i=>g(strip(green),34+i*16,38+i%2*11,50-i*30,.8));
 if(has(/辣|水煮|回锅|干煸|小炒|椒|油泼|泡菜|红油|酸辣/)&&!has(/黑椒/))pic+=g(chili,68,49,8)+g(chili,28,44,-28,.82);
 if(has(/菠萝|土豆泥|笋|茭白|萝卜/))pic+=g(cube(has(/萝卜|茭白/)?cream:gold),67,45,12);
 if(has(/玉米/))pic+=g(corn,42,46,-28,1.12);
 if(has(/香菇鸡|香菇贡/))pic+=g(mushroom,41,40,14,.9);
 if(has(/双拼饭/))pic+=g(meat(cream),35,47,-23);
 if(has(/豌杂/))pic+=repeat(6,i=>dot(75+i%3*6,45+Math.floor(i/3)*6,3.5,gold));
 if(!porridge||has(/排骨|青菜|鸡肉|豆腐脑|胡辣/))pic+=sprinkles(has(/黑椒/)?ink:green);
 else if(!has(/白粥/))pic+=sprinkles(has(/红豆|红枣|八宝/)?brown:white);
 return finish()
}
