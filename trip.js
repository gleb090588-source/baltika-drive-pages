'use strict';
const $=id=>document.getElementById(id);
const fmt=n=>Math.round(n).toLocaleString('ru-RU')+' ₽';
const specs={solaris17:{fuel:7.0,type:'Седан',luggage:2,comfort:1},solaris21:{fuel:6.8,type:'Седан',luggage:2,comfort:2},rio:{fuel:6.8,type:'Седан',luggage:2,comfort:2},polo:{fuel:6.5,type:'Седан',luggage:2,comfort:2},kaptur:{fuel:9.0,type:'Кроссовер · 4×4',luggage:3,comfort:3},x6:{fuel:12.0,type:'Премиум · BMW',luggage:3,comfort:5},x4:{fuel:9.0,type:'Премиум · BMW',luggage:3,comfort:5}};
let cars=[],car=null,route='Балтийские курорты',calculation=null;
const extras=[['insurance',600,'Расширенная страховка'],['seat',200,'Детское кресло'],['booster',150,'Бустер'],['driver',300,'Дополнительный водитель']];
const localDate=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
const first=new Date(); first.setDate(first.getDate()+1);first.setHours(10,0,0,0);
const last=new Date(first);last.setDate(last.getDate()+3);
$('start').value=localDate(first);$('end').value=localDate(last);
function selectCar(id){
 car=cars.find(c=>c.id===id);if(!car)return;
 $('car').value=id;const s=specs[id];$('car-name').textContent=car.name;$('car-year').textContent=car.year+' · '+car.color;$('car-spec').textContent=car.spec;$('car-class').textContent=s.type;$('car-price').replaceChildren(document.createTextNode(fmt(car.price)+' '));const small=document.createElement('small');small.textContent='/ сутки';$('car-price').append(small);$('car-fuel').textContent='Расход около '+s.fuel.toFixed(1).replace('.',',')+' л/100 км';
 const img=$('car-image');img.alt=car.name+' '+car.year;img.onerror=()=>{img.onerror=null;img.src='assets/'+id+'-960.webp';};img.src=id+'.png';
 update();
}
function calculate(c,days,extrasDaily,places,km,price){const rental=c.price*days,services=extrasDaily*days,litres=km*specs[c.id].fuel/100,fuel=litres*price;return {rental,services,places,litres,fuel,rentTotal:rental+services+places,grand:rental+services+places+fuel,days,km,price};}
function update(){
 if(!car)return;
 const start=new Date($('start').value),end=new Date($('end').value);const days=Math.ceil((end-start)/86400000);
 const km=Number($('km').value),price=Number($('fuel-price').value);
 const valid=Number.isFinite(days)&&days>=1&&days<=365&&end>start;
 $('date-error').hidden=valid;$('date-error').textContent=valid?'':'Укажите корректный период: от 1 до 365 суток.';
 $('summary-car').textContent=car.name+' '+car.year;$('summary-days').textContent=valid?days+' сут.':'—';
 const validTrip=$('km').value!==''&&$('fuel-price').value!==''&&Number.isFinite(km)&&km>=0&&km<=20000&&Number.isFinite(price)&&price>=1&&price<=500;
 if(!valid||!validTrip){calculation=null;['rental','services','locations','rental-total','fuel-cost','grand-total'].forEach(id=>$(id).textContent='—');$('litres').textContent='';$('copy').disabled=true;return;}
 const daily=extras.filter(([id])=>$(id).checked).reduce((sum,[,n])=>sum+n,0),places=Number($('pickup').value)+Number($('dropoff').value);
 const c=calculation=calculate(car,days,daily,places,km,price);
 for(const [id,n] of [['rental',c.rental],['services',c.services],['locations',c.places],['rental-total',c.rentTotal],['fuel-cost',c.fuel],['grand-total',c.grand]])$(id).textContent=fmt(n);
 $('litres').textContent=c.litres.toFixed(1).replace('.',',')+' л · '+km+' км';$('copy').disabled=false;
}
function toggleSmart(show){$('quiz').hidden=!show;$('smart').classList.toggle('active',show);$('manual').classList.toggle('active',!show);$('smart').setAttribute('aria-pressed',String(show));$('manual').setAttribute('aria-pressed',String(!show));}
$('smart').addEventListener('click',()=>toggleSmart(true));$('manual').addEventListener('click',()=>toggleSmart(false));
$('recommend').addEventListener('click',()=>{
 const purpose=$('purpose').value,budget=Number($('budget').value),people=Number($('people').value),bags=$('luggage').value==='large'?3:$('luggage').value==='medium'?2:1;
 const ranked=cars.filter(c=>c.price<=budget).map(c=>{const s=specs[c.id];let score=(budget-c.price)/budget*2+(s.luggage>=bags?5:-5);if(people>=4)score+=s.luggage>=3?3:0;if(purpose==='city')score+=s.type==='Седан'?5:0;if(purpose==='coast')score+=s.type.includes('4×4')?8:s.luggage>=3?4:0;if(purpose==='premium')score+=s.comfort*3;return {c,s,score};}).sort((a,b)=>b.score-a.score).slice(0,3);
 const box=$('recommendations');box.replaceChildren();if(!ranked.length){box.textContent='Нет машин в этом бюджете.';return;}
 ranked.forEach(({c,s},i)=>{const b=document.createElement('button');b.type='button';b.className='rec';const left=document.createElement('span'),title=document.createElement('b'),detail=document.createElement('small'),cost=document.createElement('strong');title.textContent=(i===0?'Лучший вариант · ':'')+c.name+' '+c.year;detail.textContent=(s.luggage>=bags?'Подходит по багажу':'Проверьте вместимость')+' · '+s.type;cost.textContent=fmt(c.price)+'/сут.';left.append(title,detail);b.append(left,cost);b.addEventListener('click',()=>selectCar(c.id));box.append(b);});selectCar(ranked[0].c.id);
});
$('car').addEventListener('change',()=>selectCar($('car').value));
['start','end','pickup','dropoff','km','fuel-price',...extras.map(x=>x[0])].forEach(id=>$(id).addEventListener('input',update));
document.querySelectorAll('.route-option').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.route-option').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});route=b.dataset.name;if(route==='Свой маршрут'){$('km').focus();}else $('km').value=b.dataset.km;update();}));
$('km').addEventListener('input',()=>{route='Свой маршрут';document.querySelectorAll('.route-option').forEach(b=>{const active=b.dataset.name===route;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});});
$('copy').addEventListener('click',async()=>{if(!calculation)return;const c=calculation;const text=['Балтика Драйв — предварительный расчёт',car.name+' '+car.year,$('start').value.replace('T',' ')+' — '+$('end').value.replace('T',' '),c.days+' сут.', 'Получение: '+$('pickup').selectedOptions[0].textContent,'Возврат: '+$('dropoff').selectedOptions[0].textContent,'Услуги: '+(extras.filter(([id])=>$(id).checked).map(x=>x[2]).join(', ')||'нет'),'Стоимость аренды: '+fmt(c.rentTotal),'Маршрут: '+route+' · '+c.km+' км','Топливо: '+fmt(c.fuel),'Общий бюджет: '+fmt(c.grand),'Демонстрационный расчёт; условия и наличие уточняются.'].join('\n');try{await navigator.clipboard.writeText(text);$('copy-status').textContent='Расчёт скопирован!'}catch{const blob=new Blob([text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='baltika-drive-расчёт.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);$('copy-status').textContent='Расчёт сохранён в текстовый файл.';}});
fetch('cars.json').then(r=>{if(!r.ok)throw Error('catalog');return r.json();}).then(data=>{cars=data.filter(c=>specs[c.id]);if(!cars.length)throw Error('catalog');cars.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.name+' '+c.year+' · '+fmt(c.price)+'/сут.';$('car').append(o);});const id=new URLSearchParams(location.search).get('car');selectCar(cars.some(c=>c.id===id)?id:'kaptur');}).catch(()=>{$('car-name').textContent='Не удалось загрузить каталог';$('copy').disabled=true;});
