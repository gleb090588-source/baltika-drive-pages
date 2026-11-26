const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const dialog=document.querySelector('#car-dialog');let selected;
let fleet=[];
const carSelector=document.querySelector('#booking-car');
function selectCar(car){selected=car;carSelector.value=car.id;document.querySelector('#dialog-title').textContent=car.name;document.querySelector('#dialog-spec').textContent=car.year+' · '+car.color+' · '+car.spec;updateTotal()}
function openBooking(car){document.querySelector('#days').value=3;selectCar(car);dialog.showModal()}

fetch('cars.json').then(r=>{if(!r.ok)throw Error('fleet');return r.json()}).then(cars=>{
 fleet=cars;
 carSelector.innerHTML=cars.map(c=>`<option value="${c.id}">${c.name} · ${c.year} — от ${money(c.price)}/сутки</option>`).join('');
 const headerBooking=document.querySelector('#open-booking');headerBooking.disabled=false;headerBooking.addEventListener('click',()=>openBooking(selected||fleet[0]));

 document.querySelector('#cars').innerHTML=cars.map(c=>`<article class="car" data-category="${['rio','polo','solaris17','solaris21'].includes(c.id)?'sedan':'suv'}" data-bmw="${c.name.startsWith('BMW')}"><div class="car-image"><img src="${c.id}.png" alt="${c.name}, ${c.year}, ${c.color.toLowerCase()}" loading="lazy"></div><div class="car-body"><div class="car-top"><h3>${c.name}</h3><span class="car-year">${c.year}</span></div><p class="spec">${c.color} · ${c.spec}</p><div class="car-bottom"><span class="price"><small>от </small>${money(c.price)} <small>/ сутки</small></span><button aria-label="Рассчитать аренду ${c.name} ${c.year}" data-car="${c.id}">↗</button></div></div></article>`).join('');
 document.querySelectorAll('[data-car]').forEach(b=>b.addEventListener('click',()=>openBooking(cars.find(c=>c.id===b.dataset.car))));
}).catch(()=>document.querySelector('#cars').textContent='Не удалось загрузить автопарк. Обновите страницу.');
function updateTotal(){const input=document.querySelector('#days');const n=Number(input.value);document.querySelector('#total').textContent=Number.isInteger(n)&&n>=1&&n<=365?money(selected.price*n):'От 1 до 365 суток';}
document.querySelector('#days').addEventListener('input',updateTotal);
document.querySelectorAll('.close,.close-bottom').forEach(b=>b.addEventListener('click',()=>dialog.close()));dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});document.querySelectorAll('.car').forEach(c=>c.hidden=!(b.dataset.filter==='all'||c.dataset.category===b.dataset.filter||b.dataset.filter==='bmw'&&c.dataset.bmw==='true'))}));
document.querySelector('#year').textContent=new Date().getFullYear();

carSelector.addEventListener('change', () => {
 const car = fleet.find(car => car.id === carSelector.value);
 selectCar(car);
});
