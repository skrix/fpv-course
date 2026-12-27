// Інтерактивні моделі. c: елементи керування, v: початкові значення, draw(s,ui): перемалювати, tick(s,ui,dt): анімація
const $f=(x,d=0)=>x.toFixed(d).replace('.',',').replace('-','−');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const T=(x,y,t,o='')=>`<text x="${x}" y="${y}" ${o}>${t}</text>`;
const R=(k,l,a,b,st,u='',d=0)=>({k,l,a,b,st,u,d});
const G=(k,l,o)=>({k,l,o});
const TG=(k,l)=>({k,l,tg:1});
const B=(id,l)=>({btn:id,l});
const drone=(x,y,a=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-22 0H22" class="ink3"/><rect x="-9" y="-6" width="18" height="11" rx="4" class="body"/><path d="M-22 0v-6M22 0v-6" class="ink2"/><ellipse cx="-22" cy="-7" rx="13" ry="2.5" class="hot"/><ellipse cx="22" cy="-7" rx="13" ry="2.5" class="hot"/></g>`;
const good=(t)=>`<b class="ok">${t}</b>`,bad=(t)=>`<b class="no">${t}</b>`;

// 1. Політ із обльотом стіни
function fly(s){const W={x:18,a:7,b:19},g={x:33,y:13},p={x:3,y:13},v={x:0,y:0},dt=.05,hist=[],tr=[];let av=0,res='',min=99,why='';
 for(let i=0;i<900;i++){hist.push({...p});const o=hist[Math.max(0,hist.length-1-Math.round(s.lag/dt))];
  const seen=s.lidar&&W.x-o.x<s.safe&&o.x<W.x&&o.y>W.a-1.2&&o.y<W.b+1.2;
  let t=g,mode='go';
  if(!s.lidar){t={...p};mode='stop'}
  else{if(seen&&!av)av=1;if(av==1){t={x:W.x-1.6,y:W.a-2.6};mode='avoid';if(p.y<W.a-1.4)av=2}if(av==2){t={x:W.x+2.5,y:W.a-2.6};mode='avoid';if(p.x>W.x+1.5)av=3}}
  let dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)||1,sp=Math.min(s.v,d*1.6),ax=(dx/d*sp-v.x)/dt,ay=(dy/d*sp-v.y)/dt,am=Math.hypot(ax,ay),A=8;if(am>A){ax*=A/am;ay*=A/am}
  v.x+=ax*dt;v.y+=ay*dt;p.x+=v.x*dt;p.y+=v.y*dt;
  const c=Math.hypot(Math.max(Math.abs(p.x-W.x)-.4,0),Math.max(W.a-p.y,p.y-W.b,0));min=Math.min(min,c);tr.push({...p,m:mode,c});
  if(c<.45){res='hit';break}if(Math.hypot(g.x-p.x,g.y-p.y)<.7){res='ok';break}if(!s.lidar&&i>40){res='stop';break}}
 return{tr,res,min,W,g}}
const LABS=[
{v:{v:4,safe:6,lag:.1,lidar:true,i:0,run:0},c:[B('go','Запустити політ'),R('v','Швидкість',2,12,1,' м/с'),R('safe','Безпечна межа',2,9,.5,' м',1),R('lag','Затримка даних',0,1,.05,' с',2),TG('lidar','LiDAR працює')],
 press(s){s.i=0;s.run=1},
 tick(s,u,dt){if(!s.run)return;s.i+=dt*20;if(s.i>=this.f.tr.length-1){s.i=this.f.tr.length-1;s.run=0}this.show(s,u)},
 draw(s,u,ch){if(ch&&ch!='go'){s.i=0;s.run=0}this.f=fly(s);if(matchMedia('(prefers-reduced-motion:reduce)').matches&&s.run){s.i=this.f.tr.length-1;s.run=0}this.show(s,u)},
 show(s,u){const f=this.f,k=10,i=Math.floor(s.i),p=f.tr[i],end=i>=f.tr.length-1,m=p.m,X=q=>`${(q.x*k).toFixed(1)} ${(q.y*k).toFixed(1)}`;
 const box=(x,n,d,on)=>`<rect x="${x}" y="196" width="108" height="42" rx="8" class="${on?'on':'off'}"/>${T(x+54,214,n,`class="m b ${on?'onT':''}"`)}${T(x+54,230,d,`class="m sm ${on?'onT':''}"`)}`;
 u.svg(360,244,`<rect width="360" height="188" class="ground"/><rect x="176" y="70" width="8" height="120" class="ink"/>${T(190,150,'стіна')}
 <circle cx="330" cy="130" r="9" class="ring"/>${T(330,156,'ціль','class="m"')}
 ${s.lidar?`<path d="M${X(p)}l${Math.min(s.safe,9)*k} ${-Math.min(s.safe,9)*3}v${Math.min(s.safe,9)*6}z" class="beam"/>`:''}
 <path d="M${f.tr.slice(0,i+1).map(X).join('L')}" class="path"/><g transform="translate(${X(p)})"><circle r="8" class="body"/><circle cx="-7" cy="-7" r="5" class="hot"/><circle cx="7" cy="-7" r="5" class="hot"/><circle cx="-7" cy="7" r="5" class="hot"/><circle cx="7" cy="7" r="5" class="hot"/></g>
 ${box(8,'Gazebo','світ і фізика',s.run)}${box(126,'ROS 2',m=='avoid'?'обхід!':m=='stop'?'немає даних':'шлях до цілі',m!='go'||(s.run&&i%8<4))}${box(244,'ArduPilot','стабілізація',s.run)}`);
 u.out([['Відстань до стіни',$f(p.c,1)+' м'],['Найменша за політ',end&&f.tr.length>1&&s.i>0?$f(f.min,1)+' м':'…']]);
 u.say(!s.i&&!s.run?'Рожевий промінь є зоною, у якій вузол ROS 2 реагує на стіну. Натисніть «Запустити політ».':!end?(m=='avoid'?'**ROS 2** побачив стіну ближче за межу й задав проміжну точку збоку. **ArduPilot** нахиляє дрон, щоб туди потрапити.':m=='stop'?'Даних немає, тож нову ціль не задають.':'Шлях вільний: **ROS 2** лишає початкову ціль.'):
 f.res=='hit'?bad('Зіткнення.')+' Рішення було правильним, але запізнім: дрон має інерцію й не встиг змінити напрямок. Допоможуть менша швидкість, більша безпечна межа або менша затримка.':f.res=='stop'?good('Дрон завис.')+' Сенсор мовчить, тож безпечна дія зупинитися. Летіти наосліп заборонено.':good('Ціль досягнуто.')+(f.min<1?' Але пройшли впритул: у реальному тесті такий результат не зарахували б.':' Запас достатній. Тепер змініть одну умову й повторіть.'))}},

// 2. Чотири двигуни
{v:{t:50,r:0,p:0,y:0,cg:0},c:[R('t','Газ',10,95,1,' %'),R('r','Крен (вліво, вправо)',-30,30,1),R('p','Тангаж (назад, уперед)',-30,30,1),R('y','Рискання',-20,20,1),R('cg','Центр мас уперед',0,30,1,' мм'),B('zero','Стіки в центр')],
 press(s){s.r=s.p=s.y=0},
 draw(s,u){const c=s.t*s.cg/150,raw=[s.t+s.r-s.p+s.y+c,s.t-s.r-s.p-s.y+c,s.t+s.r+s.p-s.y-c,s.t-s.r+s.p+s.y-c],m=raw.map(x=>clamp(x,0,100)),sat=raw.some(x=>x>100||x<0),P=[[95,60],[265,60],[95,180],[265,180]],N=['передній лівий','передній правий','задній лівий','задній правий'];
 u.svg(360,250,`<path d="M95 60L265 180M265 60L95 180" class="arm"/><rect x="150" y="84" width="60" height="72" rx="12" class="body"/><path d="M180 92l-9 13h18z" class="hotF"/><circle cx="180" cy="${128-s.cg*.7}" r="6" class="cg"/>${T(180,174,'центр мас','class="m sm"')}
 ${P.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="36" class="disc"/><circle cx="${x}" cy="${y}" r="${8+m[i]*.28}" class="${m[i]>=100?'alarmF':'hotF'}" opacity=".85"/>${T(x,y+5,Math.round(m[i])+'%','class="m b inv"')}${T(x,y+(i<2?-41:51),N[i],'class="m sm"')}${T(x+(i%2?47:-47),y+6,i==0||i==3?'↻':'↺','class="m big"')}`).join('')}`);
 const avg=m.reduce((a,b)=>a+b)/4;u.out([['Середня тяга',$f(avg)+' %'],['Запас до межі',$f(100-Math.max(...m))+' %']]);
 const w=[];if(s.r)w.push(`Двигуни ${s.r>0?'ліворуч':'праворуч'} тягнуть сильніше, тому дрон нахиляється **${s.r>0?'праворуч':'ліворуч'}** і летить у той бік.`);if(s.p)w.push(`${s.p>0?'Задні':'Передні'} двигуни сильніші, ніс ${s.p>0?'опускається, дрон летить **вперед**':'піднімається, дрон летить **назад**'}.`);if(s.y)w.push('Прискорилася пара, що крутиться в один бік. Реактивні моменти вже не рівні, і корпус **повертається** навколо вертикалі.');if(s.cg)w.push('Центр мас ближче до передніх двигунів, тож вони несуть більшу частку ваги навіть у зависанні. Їхній запас менший.');
 u.say((sat?bad('Двигун уперся в межу.')+' Потрібної різниці вже не створити: дрон погано слухається. ':'')+(w.join(' ')||'Усі чотири тягнуть однаково, а моменти пар ↻ і ↺ гасять один одного. Дрон висить рівно.'))}},

// 3. Сумісність
{v:{s:'6',kv:1800,a:32,esc:'45',cap:'35',vtx:1},c:[G('s','Батарея',[['4','4S'],['6','6S'],['8','8S']]),R('kv','KV двигуна',900,3000,100),R('a','Струм двигуна',10,60,1,' А'),G('esc','Канал ESC',[['35','35 А'],['45','45 А'],['60','60 А']]),G('cap','Конденсатор',[['25','25 В'],['35','35 В'],['50','50 В']]),R('vtx','Струм VTX від BEC',.3,2.2,.1,' А',1)],
 draw(s,u){const S=+s.s,max=S*4.2,nom=S*3.7,bec=s.vtx+.55,ch=[['Напруга: конденсатор',max/+s.cap,`${$f(max,1)} В проти ${s.cap} В`,1],['Струм: канал ESC',s.a/+s.esc,`${s.a} А проти ${s.esc} А`,1],['Навантаження BEC 2 А',bec/2,`${$f(bec,2)} А проти 2 А`,1]];
 const rate=x=>x>1?'alarmF':x>.85?'warnF':'okF';
 u.svg(360,214,ch.map(([n,x,t],i)=>{const y=12+i*56;return T(4,y+12,n,'class="b"')+T(356,y+12,t,'class="e"')+`<rect x="4" y="${y+20}" width="352" height="18" rx="5" class="disc"/><rect x="4" y="${y+20}" width="${Math.min(352,x*281.6)}" height="18" rx="5" class="${rate(x)}"/><path d="M285.6 ${y+15}v28" class="ink2"/>`}).join('')+T(285,190,'межа','class="m sm"')+T(4,209,'BEC живить ще камеру й модуль: 0,55 А','class="sm"'));
 u.out([['Без навантаження',$f(s.kv*nom).replace(/\B(?=(\d{3})+$)/g,' ')+' об/хв'],['Струм батареї',$f(s.a*4)+' А']]);
 const w=[];if(max>+s.cap)w.push(bad('Конденсатор не витримає.')+` Номінал ${$f(nom,1)} В оманливий: одразу після зарядки там ${$f(max,1)} В.`);else if(max/+s.cap>.85)w.push('Напруга конденсатора майже без запасу, а в колі бувають викиди.');if(s.a>+s.esc)w.push(bad('ESC перегріється:')+' двигун просить більше, ніж канал тримає довго.');else if(s.a/+s.esc>.85)w.push('Канал ESC працює впритул. Для реального польоту потрібен запас.');if(bec>2)w.push(bad('BEC перевантажено.')+' Може перезавантажитися FC або приймач просто в польоті.');else if(bec/2>.85)w.push('BEC працює майже впритул: запасу на піки й нагрів немає.');if(s.kv*nom>50000)w.push('Дуже високі оберти: із великим пропелером струм буде надмірним. Для високої напруги беруть нижчий KV.');
 u.say(w.join(' ')||good('Схема узгоджена.')+' Кожна ланка має запас. Лишилося підтвердити це на стенді.')}},

// 4. Батарея
{v:{s:6,p:1,c:5,i:40,r:20,d:20},c:[R('s','Послідовно, S',1,8,1),R('p','Паралельно, P',1,3,1),R('c','Ємність гілки',1,6,.5,' А·год',1),R('i','Струм',1,150,1,' А'),R('r','Опір гілки',5,60,1,' мОм'),R('d','Уже витрачено',0,95,5,' %')],
 draw(s,u){const e=4.2-.55*s.d/100-(s.d>80?.6*(s.d-80)/20:0),U0=e*s.s,R0=s.r/s.p/1000,dU=s.i*R0,U=Math.max(0,U0-dU),el=U/s.s,C=s.c*s.p,t=60*.8*C/s.i,h=x=>x/33.6*150;
 let cells='';const cw=Math.min(20,150/s.s);for(let p=0;p<s.p;p++)for(let i=0;i<s.s;i++)cells+=`<rect x="${14+i*cw}" y="${36+p*52}" width="${cw-3}" height="42" rx="3" class="disc"/><rect x="${14+i*cw}" y="${36+p*52+42*s.d/100}" width="${cw-3}" height="${42*(1-s.d/100)}" rx="3" class="skyF"/>`;
 const bar=(x,v,cl,n)=>`<rect x="${x}" y="${186-h(v)}" width="56" height="${h(v)}" rx="4" class="${cl}"/>${T(x+28,180-h(v),$f(v,1)+' В','class="m b"')}${T(x+28,204,n,'class="m sm"')}`;
 u.svg(360,212,T(14,22,`${s.s}S${s.p}P`,'class="b"')+cells+`<path d="M196 186H352" class="ink2"/>`+bar(206,U0,'skyF','у спокої')+bar(290,U,el<3.3?'alarmF':'hotF','під струмом'));
 u.out([['Енергія',$f(s.s*3.7*C)+' Вт·год'],['Час, 80 % ємності',$f(t,1)+' хв'],['Просідання',$f(dU,1)+' В'],['Тепло в батареї',$f(s.i*dU)+' Вт']]);
 u.say((el<3.3?bad(`Під навантаженням ${$f(el,2)} В на елемент.`)+' Це вже небезпечно низько. Зменште струм, і частина напруги повернеться. ':el<3.5?`Під навантаженням ${$f(el,2)} В на елемент: зазвичай саме тут ставлять попередження. `:`Під навантаженням ${$f(el,2)} В на елемент, це нормально. `)+`Найменший C-рейтинг, якого вистачить для ${s.i} А: **${$f(s.i/C)}C**. Крива напруги спрощена.`)}},

// 5. Радіолінія
{v:{d:0,f:'2400',p:'20',g:2,h:20,o:5},c:[R('d','Відстань',-1,1.3,.01,' км',2),G('f','Частота',[['915','915 МГц'],['2400','2,4 ГГц'],['5800','5,8 ГГц']]),G('p','Потужність',[['14','25 мВт'],['20','100'],['23','200'],['30','1 Вт']]),R('g','Кожна антена',0,12,1,' dBi'),R('h','Висота антен',2,60,1,' м'),R('o','Висота перешкоди',0,70,1,' м')],
 fmt:{d:x=>$f(10**x,2)+' км'},
 draw(s,u){const d=10**s.d,f=+s.f,L=32.44+20*Math.log10(d)+20*Math.log10(f),pr=+s.p+2*s.g-2-L,M=pr+95,lam=300/f,r=Math.sqrt(lam*d*1000)/2,cl=(s.h-s.o)/r;
 const k=1.5,y0=170,ya=y0-s.h*k,ry=Math.min(r*k,78),yo=y0-s.o*k;
 u.svg(360,206,`<rect y="${y0}" width="360" height="36" class="ground"/><ellipse cx="180" cy="${ya}" rx="150" ry="${ry}" class="fz"/><path d="M30 ${ya}H330" class="path"/><path d="M30 ${y0}V${ya}M330 ${y0}V${ya+4}" class="ink2"/><circle cx="30" cy="${ya}" r="5" class="hotF"/>${drone(330,ya,0,.7)}
 ${s.o?`<path d="M152 ${y0}L160 ${yo+8}Q180 ${yo-8} 200 ${yo+8}L208 ${y0}z" class="${cl<.6?'alarmF':'ink'}"/>`:''}${T(180,195,`зона Френеля: радіус ${$f(r,1)} м посередині`,'class="m"')}`);
 u.out([['Втрати в просторі',$f(L,1)+' дБ'],['На приймачі',$f(pr)+' dBm'],['Запас до −95 dBm',$f(M)+' дБ'],['Вільно зони',cl>=1?'100 %':$f(Math.max(0,cl)*100)+' %']]);
 u.say((cl<0?bad('Пряму лінію перекрито.')+' Числа вище рахують порожній простір, а насправді сигнал буде значно слабший. ':cl<.6?bad('Лінія відкрита, але зона Френеля зачеплена.')+' Дрон видно, а сигнал уже втрачає рівень. Підніміть антени. ':good('Траса чиста.')+' ')+(M<0?'Рівень нижчий за потрібний: зв’язку не буде.':M<10?'Запас малий: досить невдалого нахилу антени, щоб втратити зв’язок.':'Запас є на непередбачені втрати.'))}},

// 6. З'єднання приймача
{v:{w:[],sel:null,baud:'420000'},c:[G('baud','Швидкість порту FC',[['115200','115200'],['420000','420000 (CRSF)']]),B('clr','Прибрати проводи')],
 press(s){s.w=[];s.sel=null},
 hit(s,k){const side=k[0];if(!s.sel){s.sel=k;return}if(s.sel==k){s.sel=null;return}if(s.sel[0]==side){s.sel=k;return}const a=side=='L'?k:s.sel,b=side=='L'?s.sel:k,i=s.w.findIndex(w=>w[0]==a&&w[1]==b);if(i>=0)s.w.splice(i,1);else{s.w=s.w.filter(w=>w[0]!=a&&w[1]!=b);s.w.push([a,b])}s.sel=null},
 draw(s,u){const P=['5V','GND','TX','RX'],y=i=>52+i*48,cl={ '5V':'w5','GND':'wg','TX':'wt','RX':'wr'};
 const pin=(sd,i)=>{const k=sd+P[i],x=sd=='L'?108:252;return `<g class="pin" data-k="${k}" tabindex="0" role="button" aria-label="${sd=='L'?'Приймач':'Контролер'} ${P[i]}"><rect x="${x-34}" y="${y(i)-22}" width="68" height="44" class="hitbox"/><circle cx="${x}" cy="${y(i)}" r="${s.sel==k?14:11}" class="${s.sel==k?'hotF':'pad'}"/>${T(sd=='L'?x-20:x+20,y(i)+5,P[i],`class="b inv ${sd=='L'?'e':''}"`)}</g>`};
 u.svg(360,246,`<rect x="6" y="22" width="112" height="206" rx="12" class="body"/><rect x="242" y="22" width="112" height="206" rx="12" class="body"/>${T(62,15,'Приймач','class="m b"')}${T(298,15,'Контролер (FC)','class="m b"')}${s.w.map(([a,b])=>{const i=P.indexOf(a.slice(1)),j=P.indexOf(b.slice(1));return `<path d="M108 ${y(i)}C165 ${y(i)} 195 ${y(j)} 252 ${y(j)}" class="wire ${cl[P[i]]}"/>`}).join('')}${P.map((_,i)=>pin('L',i)+pin('R',i)).join('')}`);
 const h=(a,b)=>s.w.some(w=>w[0]=='L'+a&&w[1]=='R'+b),pw=h('5V','5V'),g=h('GND','GND'),c=h('TX','RX'),t=h('RX','TX'),sh=h('5V','GND')||h('GND','5V'),bd=s.baud=='420000',v5=s.w.some(w=>(w[0]=='L5V')!=(w[1]=='R5V'));
 const ctl=pw&&g&&c&&bd,tel=pw&&g&&t&&bd;u.out([['Керування',sh?'—':ctl?'працює':'немає'],['Телеметрія',sh?'—':tel?'працює':'немає']]);
 u.say(sh?bad('Коротке замикання.')+' Живлення з’єднано із землею. Саме тому перед увімкненням перевіряють лінії мультиметром.':v5?bad('5 В на сигнальному контакті.')+' Логіка зазвичай розрахована на 3,3 В, вхід може згоріти.':!s.w.length?'Торкніться контакту приймача, потім контакту контролера. Повторний дотик до тієї самої пари прибирає провід.':!pw?'Приймач не має живлення.':!g?'Немає спільної землі: пристроям нема від чого відраховувати рівень сигналу.':h('TX','TX')||h('RX','RX')?bad('Однойменні контакти.')+' TX із TX означає, що обидва говорять у той самий провід, а RX із RX обидва лише слухають. Потрібно навхрест.':!c&&!t?'Живлення є, але дані ще не йдуть.':!bd?bad('Дані схожі на сміття.')+' Приймач говорить на 420000, а порт слухає на іншій швидкості.':ctl&&tel?good('Усе працює.')+' Команди йдуть з TX приймача, телеметрія повертається з TX контролера.':ctl?'Команди доходять, а телеметрії немає: бракує зворотного проводу. Це класичне питання з діагностики.':'Телеметрія має шлях, але команди з TX приймача не доходять.')}},

// 7. Аналог і цифра
{v:{q:85,l:30,v:20,t:0},c:[R('q','Якість сигналу',0,100,1,' %'),R('l','Затримка',10,150,5,' мс'),R('v','Швидкість дрона',5,40,1,' м/с')],canvas:[360,236],
 tick(s,u,dt){s.t+=dt;this.paint(s,u)},
 scene(c,x,y,t){c.save();c.beginPath();c.rect(x,y,172,130);c.clip();c.fillStyle='#8fc7ea';c.fillRect(x,y,172,130);c.fillStyle='#e9d9a8';c.fillRect(x,y+70,172,60);c.fillStyle='#a88f5a';for(let i=0;i<5;i++){const z=((i/5+t*.25)%1);c.fillRect(x+86-90*z*z-2,y+70+60*z*z,180*z*z+4,1+3*z)}for(let i=0;i<4;i++){const z=((i/4+t*.25)%1)**2,sd=i%2?1:-1,h=8+90*z,cx=x+86+sd*(14+110*z);c.fillStyle='#5b4630';c.fillRect(cx-h*.05,y+72+50*z-h*.4,h*.1,h*.4);c.fillStyle='#c4502c';c.beginPath();c.arc(cx,y+72+50*z-h*.6,h*.32,0,7);c.fill()}c.restore()},
 paint(s,u){const c=u.ctx,q=s.q/100,ink=u.ink;c.clearRect(0,0,360,236);this.scene(c,4,24,s.t);
 const n=Math.max(0,1-q*1.08);for(let i=0;i<n*2600;i++){const g=Math.random()*255|0;c.fillStyle=`rgba(${g},${g},${g},${.35+n*.6})`;c.fillRect(4+Math.random()*169,24+Math.random()*128,3,2)}
 const br=q<.42;if(!br){this.fz=s.t;this.scene(c,184,24,s.t)}else if(q>.22){this.scene(c,184,24,this.fz||0);for(let i=0;i<(.42-q)*260;i++){const bx=184+(Math.random()*10|0)*17,by=24+(Math.random()*8|0)*16;c.fillStyle=['#8fc7ea','#e9d9a8','#c4502c','#444','#6b9'][Math.random()*5|0];c.fillRect(bx,by,Math.min(17,356-bx),16)}}else{c.fillStyle='#111';c.fillRect(184,24,172,130);c.fillStyle='#fff';c.font='600 14px Onest,sans-serif';c.textAlign='center';c.fillText('НЕМАЄ СИГНАЛУ',270,93)}
 c.fillStyle=ink;c.font='600 14px Onest,sans-serif';c.textAlign='left';c.fillText('Аналогове',4,15);c.fillText('Цифрове',184,15);
 const m=s.l*s.v/1000,x=Math.min(300,m*50);c.fillStyle=u.col('--field');c.fillRect(4,180,352,30);c.fillStyle=u.col('--hot');c.fillRect(24,180,x,30);c.fillStyle=ink;c.fillRect(22,174,3,42);c.fillRect(24+x,174,3,42);c.font='14px Onest,sans-serif';c.fillText('дрон на екрані',4,170);c.fillText('справжній дрон',clamp(24+x-50,120,250),232)},
 draw(s,u){this.paint(s,u);const m=s.l*s.v/1000,q=s.q;u.out([['Летить наосліп',$f(m,1)+' м'],['Цифрове відео',q>=42?'чисте':q>=22?'розсипається':'зникло']]);
 u.say(q>=80?'Обидва зображення придатні. Цифрове виглядає краще, і це правда, доки сигналу вистачає.':q>=42?'Аналог **попереджає** шумом, а цифра все ще ідеальна. Без показників каналу пілот не помітить, що обрив близько.':q>=22?bad('Обрив.')+' Ще трохи вище цифра була чистою. Аналог зашумлений, але обриси дороги видно.':'Цифрового відео немає. Аналог майже потонув у шумі.')}},

// 8. Режими
{v:{m:'ACRO',st:0,wind:0,a:0,x:180,vx:0},c:[G('m','Режим',[['ACRO','ACRO'],['ANGLE','ANGLE'],['POS','Утримання позиції']]),R('st','Стік',-100,100,1,' %'),B('rel','Відпустити стік'),R('wind','Вітер',0,10,1,' м/с'),B('res','Дрон на старт')],
 press(s,id){s.st=0;if(id=='res'){s.a=0;s.x=180;s.vx=0;s.hold=180}},
 tick(s,u,dt){const st=s.st/100;let ta;if(s.m=='ACRO')s.a+=st*140*dt;else{if(s.m=='ANGLE')ta=st*45;else{if(Math.abs(st)>.05){ta=st*25;s.hold=s.x}else ta=clamp(((s.hold??180)-s.x)*.5-s.vx*.55-s.wind*1.6,-25,25)}s.a+=clamp(ta-s.a,-160*dt,160*dt)}
 s.a=((s.a+540)%360)-180;const ax=Math.sin(s.a*Math.PI/180)*140+(s.wind*9-s.vx)*.5;s.vx+=ax*dt;s.x+=s.vx*dt;if(s.x>375){s.x=-15;if(s.m=='POS'&&!st)s.hold=180}if(s.x<-15)s.x=375;this.show(s,u)},
 draw(s,u,ch){if(ch=='m'){s.a=0;s.vx=0;s.hold=s.x}this.show(s,u);u.say({ACRO:'**Стік задає швидкість обертання.** Потримайте його й відпустіть: дрон залишиться під тим самим кутом і летітиме далі. Вирівнює пілот. Потрібен лише гіроскоп.',ANGLE:'**Стік задає кут.** Відпустили, і дрон вирівнявся. Але рівний не означає нерухомий: він ще котиться за інерцією, а вітер його зносить.',POS:'**Стік задає рух, відпущений стік означає «стій тут».** За вітру дрон сам тримає невеликий нахил назустріч. Для цього вже потрібен GPS.'}[s.m]+(s.wind&&s.m!='POS'?' Помітили, як вітер веде апарат? У цьому режимі ніхто не стежить за позицією.':''))},
 show(s,u){u.svg(360,190,`<rect y="160" width="360" height="30" class="ground"/><path d="M180 152v14" class="ink2"/>${T(180,182,'старт','class="m sm"')}${s.wind?[0,1,2].map(i=>`<path d="M${20+i*110} ${30+i*14}h${s.wind*6}l-6 -4m6 4l-6 4" class="wind"/>`).join(''):''}${drone(s.x.toFixed(1),92,s.a.toFixed(1),1.25)}`);u.out([['Нахил',$f(s.a)+'°'],['Швидкість убік',$f(s.vx/14,1)+' м/с'],['Сенсори',{ACRO:'гіроскоп',ANGLE:'+ акселерометр',POS:'+ GPS'}[s.m]]])}},

// 9. Комутація і DShot
{v:{k:0,auto:false,sw:false,mg:14,erpm:140,thr:50,ac:0,rot:60},c:[B('step','Крок'),TG('auto','Крутити автоматично'),TG('sw','Поміняти дві фази'),R('erpm','eRPM',20,300,10,' тис.'),R('mg','Магнітів у двигуні',8,28,2),R('thr','Газ для DShot',0,100,1,' %')],
 press(s){s.k=(s.k+1)%6},
 tick(s,u,dt){let go=0;if(s.auto){s.ac+=dt;if(s.ac>.45){s.ac=0;s.k=(s.k+1)%6;go=1}}const t=this.ang(s);let d=((t-s.rot+540)%360)-180;if(Math.abs(d)>.5){s.rot+=d*Math.min(1,dt*7);go=1}if(go){this.show(s,u);if(this.lk!=s.k)this.draw(s,u)}},
 ang(s){const a=60+s.k*60;return s.sw?180-a:a},
 S:[['A','B','C'],['A','C','B'],['B','C','A'],['B','A','C'],['C','A','B'],['C','B','A']],
 show(s,u){let [p,n,f]=this.S[s.k];const mp=x=>s.sw&&x!='A'?(x=='B'?'C':'B'):x,A={A:90,B:210,C:330},cx=104,cy=112;const wp=mp(p),wn=mp(n);
 const co=Object.entries(A).map(([q,a])=>{const x=cx+76*Math.cos(a*Math.PI/180),y=cy-76*Math.sin(a*Math.PI/180),c=q==wp?'plusF':q==wn?'minusF':'pad';return `<circle cx="${x}" cy="${y}" r="21" class="${c}"/>${T(x,y+5,q+(q==wp?' +':q==wn?' −':''),`class="m b ${q==wp||q==wn?'inv':''}"`)}`}).join('');
 const v=Math.round(48+s.thr/100*1999),val=s.thr?v:0,pk=val<<1,crc=(pk^(pk>>4)^(pk>>8))&15,bits=((pk<<4)|crc).toString(2).padStart(16,'0');
 u.svg(360,286,`<circle cx="${cx}" cy="${cy}" r="100" class="ringL"/>${co}<g transform="rotate(${-s.rot} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="40" class="disc"/><path d="M${cx} ${cy-36}A36 36 0 0 1 ${cx} ${cy+36}z" class="hotF"/><path d="M${cx} ${cy-36}A36 36 0 0 0 ${cx} ${cy+36}z" class="skyF"/><path d="M${cx+22} ${cy}h-34m26-7l8 7l-8 7" class="ink2"/></g>
 ${T(222,40,'Крок '+(s.k+1)+' із 6','class="b"')}${T(222,68,'плюс: '+wp)}${T(222,90,'мінус: '+wn)}${T(222,112,'вільна: '+mp(f))}${T(222,142,'Обертання:','class="sm"')}${T(222,160,s.sw?'за годинниковою ↻':'проти годин. ↺','class="b"')}
 ${T(4,236,'Кадр DShot: газ 11, запит 1, сума 4 біти','class="sm"')}${[...bits].map((b,i)=>`<rect x="${4+i*22}" y="244" width="20" height="26" rx="3" class="${i<11?'skyF':i==11?'warnF':'hotF'}"/>${T(14+i*22,262,b,`class="m b ${i>11?'inv':''} ${i<12?'dk':''}"`)}`).join('')}`)},
 draw(s,u){this.lk=s.k;this.show(s,u);const pp=s.mg/2,mp=x=>s.sw&&x!='A'?(x=='B'?'C':'B'):x;u.out([['Пар полюсів',pp],['Справжні оберти',$f(s.erpm*1000/pp).replace(/\B(?=(\d{3})+$)/g,' ')+' об/хв'],['Значення DShot',s.thr?Math.round(48+s.thr/100*1999):0]]);
 u.say(`Поле вказує туди, куди ротор зараз повернеться. На фазі **${mp(this.S[s.k][2])}** ESC у цей час слухає протиЕРС. `+(s.sw?'Два проводи поміняно, послідовність пішла навпаки, і двигун крутиться в інший бік.':'Шість кроків дають один електричний оберт. ')+(s.sw?'':`У двигуні з ${s.mg} магнітами на один справжній оберт потрібно ${pp} таких циклів.`))}},

// 10. PID
{v:{p:45,i:40,d:30,n:20,f:120,wind:true},c:[G('pre','Готові приклади',[['a','Лише P'],['b','Розгойдує'],['c','Збалансовано']]),R('p','P',0,100,1),R('i','I',0,100,1),R('d','D',0,100,1),R('f','Зріз фільтра',30,300,10,' Гц'),R('n','Вібрація',0,100,1,' %'),TG('wind','Вітер з 0,5 с')],
 sim(s){const dt=.0005,N=2000;let w=0,I=0,mt=0,g=0,pg=0,df=0,o=[],mv=0,mn=0,peak=0;const buf=[],al=1-Math.exp(-2*Math.PI*s.f*dt),kp=s.p*.022,ki=s.i*.22,kd=s.d*.00042;let last=0;
 for(let k=0;k<N;k++){const t=k*dt,sp=t>.08?100:0,noise=s.n*.06*Math.sin(2*Math.PI*190*t+Math.sin(41*t)*2);g+=al*(w+noise-g);const e=sp-g;I+=e*dt;df+=al*(-(g-pg)/dt-df);pg=g;
 let uu=clamp(kp*e+ki*I+kd*df,-150,150);buf.push(uu);const ud=buf[Math.max(0,k-6)];mt+=(ud-mt)*dt/.02;w+=(mt*60-w*4-(s.wind&&t>.5?1500:0))*dt;
 if(t>.75){mv+=(uu-last)**2;mn++}last=uu;if(t>.08&&t<.5)peak=Math.max(peak,w);if(k%8==0)o.push([t,sp,w,uu])}
 const tail=o.filter(q=>q[0]>.8),avg=tail.reduce((a,q)=>a+q[2],0)/tail.length,osc=Math.sqrt(tail.reduce((a,q)=>a+(q[2]-avg)**2,0)/tail.length);return{o,over:Math.max(0,peak-100),err:100-avg,osc,heat:Math.sqrt(mv/mn)*10}},
 draw(s,u,ch){if(ch=='pre'){Object.assign(s,{a:{p:45,i:0,d:0,n:20,f:120},b:{p:100,i:60,d:0,n:20,f:30},c:{p:45,i:40,d:30,n:20,f:120}}[s.pre]);u.sync()}else if(ch)s.pre='';
 const r=this.sim(s),X=t=>30+t*322,Y=v=>158-v*.82,l=(j,f)=>r.o.map((q,i)=>(i?'L':'M')+X(q[0]).toFixed(1)+' '+clamp(f(q[j]),4,240).toFixed(1)).join('');
 u.svg(360,250,`<path d="M30 158H352M30 76H352" class="grid"/>${T(26,163,'0','class="e sm"')}${T(26,81,'100','class="e sm"')}${s.wind?`<path d="M${X(.5)} 10V172" class="grid"/>${T(X(.5)+4,20,'вітер','class="sm"')}`:''}<path d="${l(1,Y)}" class="set"/><path d="${l(2,Y)}" class="gyro"/>${T(34,188,'Команда двигунам','class="sm"')}<path d="${l(3,v=>216-clamp(v,-60,60)*.42)}" class="mot"/>${T(200,150,'рух дрона','class="b hotT"')}${T(290,68,'бажане','class="sm"')}`);
 const heat=r.osc>8?'перевантажені':r.heat<35?'спокійно':r.heat<90?'теплі':'гарячі';u.out([['Перескок',$f(r.over)+' %'],['Стала похибка',$f(Math.abs(r.err)<.5?0:r.err)+' %'],['Двигуни',heat]]);
 u.say(r.osc>8?bad('Дрон розгойдується.')+' Реакція надто сильна або запізніла. Зменште P, додайте D або підніміть частоту зрізу фільтра, щоб прибрати затримку.':r.heat>=90?bad('Двигуни гріються від шуму.')+' D підсилює вібрацію. Зменште D, опустіть зріз фільтра або, краще, приберіть саму вібрацію.':r.over>25?'Швидко, але з великим **перескоком**. Спробуйте більше D або менше P.':r.err>3?'Після появи вітру дрон не повертається до мети: P потребує похибки, щоб діяти. Її прибере **I**.':r.over<25&&r.err>-3?good('Добра відповідь.')+' Швидко дійшов, мало перескочив, вітер компенсовано.':'I ще працює: після вітру відповідь повертається до мети.')}},

// 11. Ретранслятор
{v:{x:300,on:false,h:40},c:[R('x','Положення дрона',60,345,1),TG('on','Ретранслятор на пагорбі'),R('h','Висота щогли',0,60,1,' м')],fmt:{x:x=>$f((x-20)/40,1)+' км'},
 gy:x=>150-95*Math.exp(-(((x-180)/52)**2)),
 los(a,b){for(let i=1;i<60;i++){const t=i/60,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(y>this.gy(x)+.5)return 0}return 1},
 link(x,s){const g=[20,this.gy(20)-12],d=[x,this.dy(x)],r=[186,this.gy(186)-s.h*.7];const dir=this.los(g,d),ch=s.on&&this.los(g,r)&&this.los(r,d);return{g,d,r,dir,ch,ok:dir||ch}},
 dy:x=>x<130?95:x<230?28:28+Math.min(1,(x-230)/70)*85,
 draw(s,u){const L=this.link(s.x,s);let land='M0 190';for(let x=0;x<=360;x+=6)land+=`L${x} ${this.gy(x).toFixed(1)}`;const strip=(y,f)=>{let o='';for(let x=60;x<=s.x;x+=6)if(f(x))o+=`<rect x="${x}" y="${y}" width="4.5" height="16" class="${y<230?'hotF':'skyF'}"/>`;return o};
 u.svg(360,276,`<path d="${land}L360 190z" class="hill"/>${L.dir?`<path d="M${L.g}L${L.d}" class="path"/>`:`<path d="M${L.g}L${L.d}" class="cut"/>`}${s.on?`<path d="M186 ${this.gy(186)}V${L.r[1]}" class="ink3"/><circle cx="186" cy="${L.r[1]}" r="6" class="hotF"/>${L.ch?`<path d="M${L.g}L${L.r}L${L.d}" class="path"/>`:''}`:''}<rect x="8" y="${L.g[1]}" width="24" height="14" rx="3" class="body"/>${T(6,176,'станція','class="b"')}${drone(s.x,L.d[1],0,.7)}
 ${T(4,212,'Журнал станції','class="sm"')}<rect x="60" y="217" width="290" height="16" class="disc"/>${strip(217,x=>this.link(x,s).ok)}${T(4,250,'Бортовий журнал','class="sm"')}<rect x="60" y="255" width="290" height="16" class="disc"/>${strip(255,()=>1)}`);
 let n=0,a=0;for(let x=60;x<=s.x;x+=6){a++;n+=this.link(x,s).ok?1:0}u.out([['Зв’язок',L.dir?'прямий':L.ch?'через ретранслятор':'немає'],['Дійшло на станцію',Math.round(n/a*100)+' %'],['Записано на борту','100 %']]);
 u.say(L.dir?'Станція бачить дрон напряму.'+(n<a?' Але в її журналі вже є пропуск.':''):L.ch?good('Два відрізки замість одного.')+' Кожен має пряму видимість. Ціна: ще один пристрій, що потребує живлення, і додаткова затримка.':s.on?'Ретранслятор стоїть, але схил його ще затуляє. Підніміть щоглу.':bad('Пагорб перекрив лінію.')+' Потужність тут не допоможе. Дрон далі пише власний журнал, а на станції пропуск.')}},

// 12. Кріплення камери
{v:{w:19,c:.1,t:2,l:'g'},c:[R('w','Ширина камери',14,24,.5,' мм',1),R('c','Зазор на бік',0,.8,.05,' мм',2),R('t','Товщина стінки',.6,4,.2,' мм',1),G('l','Шари',[['g','уздовж стінок'],['b','поперек стінок']])],
 draw(s,u){const E=.3,k=8.2,W=s.w+2*s.c+2*s.t,slot=s.w+2*s.c-E,gap=slot-s.w,x0=180-W*k/2,hi=112;const tk=s.t*k;let la='';if(s.l=='g')for(let x=x0+3;x<x0+W*k;x+=5)la+=`M${x} 40V${x>x0+tk&&x<x0+W*k-tk?152:0}`.replace('V0','V172');else for(let y=45;y<172;y+=5)la+=y<152?`M${x0} ${y}h${tk}M${x0+W*k-tk} ${y}h${tk}`:`M${x0} ${y}h${W*k}`;if(s.l=='g')la=la.replace(/M([\d.]+) 40V152/g,'M$1 152V172');
 const cw=s.w*k,fit=gap>=0,cy=fit?66:14;
 u.svg(360,214,`<path d="M${x0} 40h${tk}v${hi}h${(W-2*s.t)*k}v-${hi}h${tk}v132h${-W*k}z" class="part"/><path d="${la}" class="layer"/><rect x="${180-cw/2}" y="${cy}" width="${cw}" height="72" rx="8" class="body"/><circle cx="180" cy="${cy+36}" r="24" class="pad"/><circle cx="180" cy="${cy+36}" r="14" class="ink"/><circle cx="174" cy="${cy+30}" r="4" class="skyF"/><path d="M${x0} 184h${W*k}M${x0} 179v10M${x0+W*k} 179v10" class="ink2"/>${T(180,206,`${$f(s.w,1)} + 2·${$f(s.c,2)} + 2·${$f(s.t,1)} = ${$f(W,1)} мм`,'class="m b"')}<path d="M${Math.max(8,x0-34)} 62h${Math.min(26,x0-10)}l-7 -5m7 5l-7 5" class="wind"/>${T(4,52,'удар','class="sm"')}`);
 u.out([['Паз у моделі',$f(s.w+2*s.c,2)+' мм'],['Паз після друку',$f(slot,2)+' мм'],['Лишилося зазору',$f(gap,2)+' мм']]);
 u.say((!fit?bad('Камера не входить.')+' У цьому прикладі принтер звужує паз на 0,3 мм. На іншому принтері буде інше число, тому друкують тест. ':gap<.25?good('Щільна посадка.')+' ':gap<.7?good('Вільна посадка.')+' ':'Камера бовтатиметься й передаватиме вібрацію. ')+(s.t<1.2?bad('Стінка надто тонка:')+' зігнеться або трісне біля отвору. ':s.t>3.2?'Стінка товста: зайві грами. ':'')+(s.l=='b'?bad('Шари лежать поперек стінок.')+' Удар розриває деталь між ними, найслабшим місцем.':'Шари йдуть уздовж стінок, тож удар сприймають суцільні лінії пластику.'))}},

// 13. Спектр
{v:{a:true,b:false,w:false,h:true,im:false,rbw:1.5,nf:12,t:0,ln:0},c:[TG('a','Вузький сигнал'),TG('b','Другий вузький поруч'),TG('w','Широкий потік (відео)'),TG('h','Стрибки частоти (пакети)'),TG('im','Імпульсна завада'),R('rbw','RBW приладу',.5,8,.5,'',1),R('nf','Рівень шуму',5,60,1)],canvas:[360,262],
 tick(s,u,dt){s.t+=dt;s.ln+=dt;if(s.ln>.07){s.ln=0;this.paint(s,u,1)}},
 row(s){const N=180,o=[],imp=s.im&&Math.random()<.13;if(Math.random()<.5)this.hp=[Math.random()*100,Math.random()<.75];for(let i=0;i<N;i++){const f=i/N*100;let p=s.nf*(.75+Math.random()*.5);const g=(c,a)=>{const w=.35+s.rbw*.5;p=Math.max(p,a*Math.exp(-(((f-c)/w)**2)))};if(s.a)g(26,82);if(s.b)g(30,74);if(s.w&&f>62&&f<84)p=Math.max(p,50+Math.random()*9);if(s.h&&this.hp?.[1])g(this.hp[0],64);if(imp)p=Math.max(p,55+Math.random()*20);o.push(p)}return o},
 paint(s,u,sh){const c=u.ctx,r=this.row(s),W=this.wf||(this.wf=Object.assign(document.createElement('canvas'),{width:180,height:60})),w=W.getContext('2d');if(sh)w.drawImage(W,0,1);const im=w.createImageData(180,1);r.forEach((p,i)=>{const v=clamp(p/85,0,1);im.data.set([20+235*Math.min(1,v*1.5),30+190*Math.max(0,v*1.6-.6),70+110*Math.sin(v*3),255],i*4)});w.putImageData(im,0,0);
 c.clearRect(0,0,360,262);c.fillStyle=u.col('--field');c.fillRect(0,20,360,106);c.strokeStyle=u.col('--hot');c.lineWidth=1.6;c.beginPath();r.forEach((p,i)=>c.lineTo(i*2,126-p*1.15));c.stroke();c.imageSmoothingEnabled=false;c.drawImage(W,0,150,360,96);c.fillStyle=u.ink;c.font='600 14px Onest,sans-serif';c.fillText('Спектр зараз',2,14);c.fillText('Спектрограма: новіше вгорі',2,144);c.font='13px Onest,sans-serif';c.textAlign='right';c.fillText('частота →',358,259);c.textAlign='left'},
 draw(s,u){if(!this.wf)for(let i=0;i<60;i++)this.paint(s,u,1);this.paint(s,u,0);const n=[s.a,s.b,s.w,s.h,s.im].filter(Boolean).length;u.out([['Два вузькі сигнали',!s.a||!s.b?'увімкніть обидва':s.rbw<=2.5?'видно окремо':'злилися'],['Сканування',s.rbw<1.5?'повільне':s.rbw<4?'середнє':'швидке']]);
 const w=[];if(s.nf>45)w.push(bad('Шумова підлога висока.')+' Слабкі пакети тонуть першими. Так діє широкосмугова завада: запас каналу зникає.');if(s.a&&s.b)w.push(s.rbw<=2.5?'Малий RBW показує **два** сигнали.':'Великий RBW змазав два сигнали в **один**. Легко зробити хибний висновок.');if(s.h)w.push('Стрибки розсипані по всій смузі: у спектрі вони миготять, а на спектрограмі видно характер.');if(s.w)w.push('Широкий рівний блок типовий для потоку даних, як-от відео, але може бути й Wi-Fi.');if(s.im)w.push('Імпульси дають поодинокі смуги на всю ширину: коротка подія зачіпає всі частоти.');if(s.a&&!s.b&&w.length<2)w.push('Вузький сигнал тягнеться сталою смугою вздовж часу.');
 u.say(n?w.slice(0,3).join(' '):'Лишився тільки шум. Це ваша точка відліку, з якою порівнюють усе інше.')}},

// 14. Поріг і гальмування
{v:{th:50,v:8,l:120},c:[R('th','Поріг впевненості',20,95,1,' %'),R('v','Швидкість',2,20,1,' м/с'),R('l','Повна затримка',30,500,10,' мс')],
 D:[[30,46,54,104,'дерево',.88,1],[150,86,26,62,'людина',.93,1],[256,38,12,110,'стовп',.67,1],[186,30,66,13,'гілка',.41,1],[98,132,48,16,'тінь',.56,0],[300,18,44,24,'хмара',.31,0],[212,132,30,18,'відблиск',.44,0]],
 draw(s,u){const th=s.th/100,see=this.D.filter(d=>d[5]>=th),miss=this.D.filter(d=>d[6]&&d[5]<th),fa=see.filter(d=>!d[6]),dl=s.v*s.l/1000,br=s.v**2/10,tot=dl+br,k=338/Math.max(18,tot);
 u.svg(360,246,`<rect width="360" height="110" class="skyL"/><rect y="110" width="360" height="54" class="ground"/><path d="M302 34q4 -14 16 -8q10 -8 18 4q10 2 4 10h-38z" class="cloud"/><rect x="52" y="92" width="10" height="56" class="trunk"/><circle cx="57" cy="74" r="26" class="leaf"/><path d="M186 40q30 -4 64 -6" class="branch"/><rect x="259" y="40" width="6" height="106" class="ink"/><circle cx="163" cy="95" r="7" class="body"/><path d="M155 146l3-42h10l3 42h-6l-2-20l-2 20z" class="body"/><ellipse cx="122" cy="141" rx="22" ry="5" class="shade"/><ellipse cx="227" cy="141" rx="12" ry="4" class="glare"/>
 ${this.D.map(d=>{const on=d[5]>=th;return on?`<rect x="${d[0]}" y="${d[1]}" width="${d[2]}" height="${d[3]}" class="${d[6]?'bbox':'bboxF'}"/>${T(clamp(d[0],2,290),d[1]<20||d[4]=='тінь'||d[4]=='відблиск'?d[1]+d[3]+13:d[1]-4,d[4]+' '+$f(d[5],2),'class="sm b tag"')}`:d[6]?`<rect x="${d[0]}" y="${d[1]}" width="${d[2]}" height="${d[3]}" class="bboxM"/>`:''}).join('')}
 ${T(4,186,'Шлях до зупинки','class="b"')}<rect x="8" y="194" width="${dl*k}" height="20" class="hotF"/><rect x="${8+dl*k}" y="194" width="${br*k}" height="20" class="skyF"/><path d="M${8+15*k} 188v32" class="ink3"/>${T(clamp(8+15*k,60,290),236,'перешкода, 15 м','class="m sm"')}`);
 u.out([['Пропущено перешкод',miss.length],['Хибних тривог',fa.length],['Поки думає',$f(dl,1)+' м'],['Зупинка за',$f(tot,1)+' м']]);
 u.say((miss.length?bad('Не помічено: '+miss.map(d=>d[4]).join(', ')+'.')+' Для польоту це найнебезпечніша помилка. ':fa.length?'Усі перешкоди знайдено, але дрон лякатиметься: '+fa.map(d=>d[4]).join(', ')+'. ':'')+(tot>15?bad('Зупинитися не встигне.')+' Рожева частина є шляхом за час затримки, блакитна гальмуванням. Летіть повільніше або скорочуйте затримку.':'Відстані вистачає на реакцію й гальмування.')+' Гальмування взято 5 м/с² для прикладу.')}}
];
