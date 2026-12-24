// 开场只切换页面和食堂，使用原有模块处理筛选和弹窗。
function enterCampus(area,action){
 if(area && $('canteen').value!==area){$('canteen').value=area;reset()}
 $('gate').hidden=true;
 $('menuPage').hidden=false;
 $('backGate').focus();
 if(action)$(action).click()
}
for(const [id,area] of [['north','北区'],['south','南区'],['yuanGate','旦苑']]){
 $(id).onclick=()=>enterCampus(area)
}
const signs={
 party:'M3 20v-2a6 6 0 0 1 12 0v2M9 10a3.5 3.5 0 1 1 .1 0M16 4a3 3 0 0 1 0 6m1 3q5 0 5 7',
 combo:'M2 11h20q-1 9-10 9T2 11M9 22h6M7 8l13-6M9 9l13-4',
 review:'M3 21V5h5v16M16 21V5h5v16M2 21h20M2 3h7m6 0h7M8 9h8M8 15h8'
};
for(const [key,btn] of [['party','goParty'],['combo','goCombo'],['review','goReview']]){
 const symbol='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+signs[key]+'"/></svg>';
 for(const id of [key,btn])$(id).insertAdjacentHTML('afterbegin',symbol);
 $(btn).onclick=()=>enterCampus(null,key)
}
$('backGate').onclick=()=>{
 $('menuPage').hidden=true;$('gate').hidden=false;
 $('north').focus()
};
