'use strict';
const MODES={
 unknown:['Количество неизвестно','',''], ethanolabv:['Напиток: этанол, % об.','Объём напитка, мл','Крепость, % об.'], liquid100:['Напиток: мг/100 мл','Объём напитка, мл','Содержание, мг/100 мл'], mg:['Масса действующего вещества, мг','Масса, мг',''], g:['Масса действующего вещества, г','Масса, г',''], mcg:['Масса действующего вещества, мкг','Масса, мкг',''], tablet:['Таблетки, капсулы, единицы','Количество единиц','мг действующего вещества / единица'], liquid:['Раствор: мг/мл','Объём, мл','Концентрация, мг/мл'], liquid5:['Раствор: мг/5 мл','Объём, мл','Концентрация, мг/5 мл'], masspct:['Массовый процент (г/100 г)','Масса продукта, г','Массовая доля, %'], volpct:['Массо-объёмный процент (г/100 мл)','Объём, мл','Концентрация, % м/об'], mgperg:['Концентрация в продукте: мг/г','Масса продукта, г','Концентрация, мг/г'], mgperkg:['Концентрация в продукте: мг/кг','Масса продукта, г','Концентрация, мг/кг продукта'], product:['Известна только масса продукта','Масса продукта, г',''], pieces:['Количество и масса одной единицы продукта','Количество единиц','Масса одной единицы, г'], chocolate:['Шоколад / какао — масса в граммах','Масса шоколадного компонента, г',''], chocolatepieces:['Шоколад / какао — дольки, плитки, конфеты','Количество единиц (допустимы доли)','Масса шоколада в одной единице, г'], chocolaterecipe:['Шоколад / какао — по рецепту блюда','Съеденная порция, г','Масса шоколада / какао в полном рецепте, г']
};
const CHOC={
 white:['Белый шоколад (в том числе пористый)',0.04,0.04],
 milk:['Молочный шоколад (в том числе пористый)',2.3,2.3],
 dark:['Сладкий / полусладкий тёмный шоколад',5.3,5.6],
 bitter:['Горький / высокопроцентный, процент неизвестен',null,null],
 ...Object.fromEntries([50,55,60,65,70,72,75,80,85,90,95,99,100].map(p=>['pct'+p,['Тёмный / горький '+p+'% (оценка)',15.5*p/100,15.5*p/100]])),
 percent:['Тёмный / горький — указать процент какао',null,null],
 baking:['Несладкий пекарский шоколад / какао тёртое',15.5,15.5],
 powder:['Чистый какао-порошок без добавок',28.5,28.5],
 hulls:['Какао-шелуха (оболочки какао-бобов)',9,9],
 beans:['Какао-бобы / какао-крупка (нет надёжной единой концентрации)',null,null],
 butter:['Какао-масло / заменители (уточнить состав)',null,null],
 ruby:['Рубиновый шоколад (Ruby), состав уточняется',null,null],
 caramel:['Карамелизированный / золотой шоколад, состав уточняется',null,null],
 coating:['Кондитерская глазурь / состав неизвестен',null,null],
 mixed:['Конфеты, выпечка, напитки — шоколадный компонент неизвестен',null,null],
 unknown:['Вид или состав неизвестен',null,null]
};
const SOURCES={chocolate:'https://www.merckvetmanual.com/toxicology/food-hazards/chocolate-toxicosis-in-animals',xylitol:'https://www.merckvetmanual.com/toxicology/food-hazards/xylitol-toxicosis-in-dogs',onion:'https://www.merckvetmanual.com/toxicology/food-hazards/garlic-and-onion-allium-spp-toxicosis-in-animals',macadamia:'https://www.merckvetmanual.com/toxicology/food-hazards/macadamia-nut-toxicosis-in-dogs',grapes:'https://www.merckvetmanual.com/toxicology/food-hazards/grape-raisin-and-tamarind-vitis-spp-tamarindus-spp-toxicosis-in-dogs',analgesics:'https://www.merckvetmanual.com/toxicology/toxicoses-from-human-analgesics/toxicoses-from-human-analgesics-in-animals',principles:'https://www.merckvetmanual.com/toxicology/toxicology-introduction/principles-of-toxicosis-treatment-in-animals',lilies:'https://www.fda.gov/animal-veterinary/animal-health-literacy/lovely-lilies-and-curious-cats-dangerous-combination'};
Object.assign(SOURCES,{salt:'https://www.merckvetmanual.com/toxicology/sodium-ion-toxicosis/sodium-ion-toxicosis-in-animals',alcohol:'https://www.merckvetmanual.com/toxicology/toxicoses-from-household-hazards/toxicoses-from-alcohols-in-animals',dough:'https://www.merckvetmanual.com/toxicology/food-hazards/bread-dough-toxicosis-in-animals',mold:'https://www.merckvetmanual.com/toxicology/mycotoxicoses/tremorgenic-neuromycotoxicosis-in-dogs',pits:'https://www.merckvetmanual.com/toxicology/poisonous-plants/houseplants-and-ornamentals-toxic-to-animals',hops:'https://www.merckvetmanual.com/toxicology/toxicoses-from-human-vitamins-minerals-and-dietary-supplements/toxicoses-in-animals-from-human-dietary-and-herbal-supplements',nutmeg:'https://www.petpoisonhelpline.com/pet-safety-tips/nutmeg-cinnamon-toxicity/'});
const FOOD_INFO={
  "Лук репчатый приготовленный": [
    "onion",
    "Риск отсроченного гемолиза; порог сырого лука к приготовленному не применяется."
  ],
  "Лук сушёный / порошок": [
    "onion",
    "Концентрированный продукт: риск гемолитической анемии."
  ],
  "Чеснок": [
    "onion",
    "Риск гемолитической анемии; кошки особенно чувствительны."
  ],
  "Чеснок свежий": [
    "onion",
    "Риск отсроченного гемолиза."
  ],
  "Чеснок сушёный / порошок": [
    "onion",
    "Концентрированный продукт: риск гемолитической анемии."
  ],
  "Лук": [
    "onion",
    "Риск гемолитической анемии; уточните форму продукта."
  ],
  "Лук-порей / зелёный лук": [
    "onion",
    "Риск окислительного повреждения эритроцитов."
  ],
  "Виноград / изюм": [
    "grapes",
    "У собак возможна острая почечная недостаточность."
  ],
  "Виноград свежий": [
    "grapes",
    "У собак возможна острая почечная недостаточность."
  ],
  "Изюм / кишмиш": [
    "grapes",
    "У собак возможна острая почечная недостаточность."
  ],
  "Тамаринд / винный камень": [
    "grapes",
    "У собак возможна острая почечная недостаточность."
  ],
  "Соль / хлорид натрия": [
    "salt",
    "Риск гипернатриемии; важны доступ к воде и скорость поступления натрия."
  ],
  "Натрий (по этикетке)": [
    "salt",
    "Риск гипернатриемии; учитывается масса натрия, не соли."
  ],
  "Сырое дрожжевое тесто": [
    "dough",
    "Риск расширения желудка и образования этанола."
  ],
  "Плесневелые продукты / компост": [
    "mold",
    "Риск тремора, атаксии и судорог при воздействии микотоксинов."
  ],
  "Абрикосовые и другие косточки": [
    "pits",
    "Разжёванные ядра могут выделять цианид; целые косточки могут вызвать непроходимость."
  ],
  "Хмель (в том числе отработанный)": [
    "hops",
    "У собак возможна тяжёлая гипертермия."
  ],
  "Мускатный орех": [
    "nutmeg",
    "При значительном количестве возможна нейротоксичность миристицина."
  ],
  "Алкоголь": [
    "alcohol",
    "Риск угнетения ЦНС, гипотермии и метаболических нарушений."
  ],
  "Этанол / алкогольные напитки": [
    "alcohol",
    "Риск угнетения ЦНС, гипотермии и метаболических нарушений."
  ],
  "Кофе / кофеин": [
    "chocolate",
    "Риск тахикардии, возбуждения, тремора; уточните содержание кофеина."
  ],
  "Кофе (напиток)": [
    "chocolate",
    "Риск тахикардии, возбуждения и тремора."
  ],
  "Кофейные зёрна / гуща": [
    "chocolate",
    "Концентрация кофеина зависит от продукта."
  ],
  "Чай / матча": [
    "chocolate",
    "Риск действия кофеина; уточните концентрацию."
  ],
  "Энергетический напиток": [
    "chocolate",
    "Риск действия кофеина; проверьте также подсластители."
  ],
  "Кофеин (точно известная масса действующего вещества)": [
    "chocolate",
    "Риск сердечно-сосудистых и неврологических осложнений."
  ]
};
const pos=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
function num(v){let s=String(v??'').trim();if(!s)return null;if(!/^\d+(?:[.,]\d+)?$/.test(s))return NaN;let n=Number(s.replace(',','.'));return pos(n)?n:NaN;}
function chocolateConcentration(type,pct){if(type==='percent')return pos(pct)&&pct<=100?[15.5*pct/100,15.5*pct/100]:null;let c=CHOC[type];return c&&pos(c[1])?[c[1],c[2]]:null;}
function calc(row,w){const {mode,a,b,route}=row;let lo=null,hi=null,product=null,kind='active',formula='';if(!pos(a)||!MODES[mode])return {lo,hi,doseLo:null,doseHi:null,product,productDose:null,kind,formula};
 if(mode==='product'){product=a;formula='масса продукта / масса животного';}
 else if(mode==='pieces'&&pos(b)){product=a*b;formula='число единиц × масса единицы';}
 else if(mode==='chocolate'||mode==='chocolatepieces'||mode==='chocolaterecipe'){kind='methyl';product=mode==='chocolate'?a:mode==='chocolaterecipe'?(pos(b)&&pos(row.recipeTotal)&&a<=row.recipeTotal?a/row.recipeTotal*b:null):pos(b)?a*b:null;const c=chocolateConcentration(row.type,row.pct);if(c&&pos(product)){lo=product*c[0];hi=product*c[1];formula=(mode==='chocolaterecipe'?'доля съеденной порции × масса шоколада в рецепте × ':mode==='chocolatepieces'?'число единиц × масса шоколада в единице × ':'масса шоколада × ')+'справочная концентрация метилксантинов';}}
 else {let factors={ethanolabv:pos(b)&&b<=100?b*7.89:null,liquid100:pos(b)?b/100:null,mg:1,g:1000,mcg:.001,tablet:b,liquid:b,liquid5:pos(b)?b/5:null,masspct:pos(b)&&b<=100?b*10:null,volpct:pos(b)?b*10:null,mgperg:b,mgperkg:pos(b)?b/1000:null};let f=factors[mode];if(pos(f)){lo=hi=a*f;formula=({ethanolabv:'мл напитка × объёмный % × 7,89 (мг этанола)',liquid100:'мл × мг/100 мл / 100',mg:'введённая масса',g:'г × 1000',mcg:'мкг / 1000',tablet:'число единиц × мг/единицу',liquid:'мл × мг/мл',liquid5:'мл × мг/5 мл / 5',masspct:'г продукта × массовый % × 10',volpct:'мл × % м/об × 10',mgperg:'г × мг/г',mgperkg:'г × мг/кг продукта / 1000'})[mode];}}
 if(!pos(lo)||!pos(hi))lo=hi=null;if(!pos(product))product=null;const oral=route==='oral'&&pos(w);let doseLo=oral&&pos(lo)&&pos(lo/w)?lo/w:null,doseHi=oral&&pos(hi)&&pos(hi/w)?hi/w:null;let productDose=oral&&pos(product)&&pos(product/w)?product/w:null;return {lo,hi,doseLo,doseHi,product,productDose,kind,formula};}
function groupKey(r){if(r.name==='Шоколад / какао')return 'methyl';if(r.name==='Ксилит (E967)')return 'xylitol';if(r.name==='Макадамия')return 'macadamia';if(r.name==='Лук репчатый свежий (сырой)')return 'onion';if(r.name==='Кофеин (точно известная масса действующего вещества)')return 'caffeine';if(['Парацетамол','Ибупрофен','Напроксен','Аспирин','Диклофенак'].includes(r.name))return r.name;return null;}
function summarize(rows,w,species){let groups={};for(const r of rows){let key=groupKey(r);if(!key)continue;let c=calc(r,w),isProduct=key==='macadamia'||key==='onion',lo=key==='methyl'&&!r.mode.startsWith('chocolate')?null:isProduct?c.productDose:c.doseLo,hi=key==='methyl'&&!r.mode.startsWith('chocolate')?null:isProduct?c.productDose:c.doseHi;let g=groups[key]??={lo:0,hi:0,known:0,unknown:0,unit:isProduct?'г/кг':'мг/кг'};if(pos(lo)&&pos(hi)){g.lo+=lo;g.hi+=hi;g.known++;}else g.unknown++;}for(const [key,g] of Object.entries(groups)){if(!Number.isFinite(g.hi)){g.known=0;g.unknown++;g.lo=g.hi=0;}g.warning='';g.source=null;g.emergency=false;if(key==='methyl'){g.source='chocolate';if(species==='dog'&&g.known){if(g.hi>=60){g.warning='Высокий риск неврологических осложнений, включая судороги.';g.emergency=true;}else if(g.hi>=40){g.warning='Риск сердечно-сосудистых осложнений.';g.emergency=true;}else if(g.hi>=20)g.warning='Риск клинических признаков интоксикации.';else g.warning=g.unknown?'Неполный расчёт: риск не определён.':'Расчётная экспозиция ниже ориентира клинических признаков.';}else if(species==='cat')g.warning='Пороги собак не применяются к кошкам.';}
 if(key==='xylitol'){g.source='xylitol';if(species==='dog'){g.warning='Ксилит у собак требует неотложной оценки независимо от расчёта.';g.emergency=true;if(g.known&&g.hi>=100)g.warning+=' Риск гипогликемии.';if(g.known&&g.hi>=500)g.warning+=' Риск острого повреждения печени.';}else g.warning='У кошек характерная для собак гипогликемия и гепатотоксичность ксилита не описаны. Проверьте остальные ингредиенты.';}
 if(key==='macadamia'){g.source='macadamia';if(species==='dog'&&g.known)g.warning=g.hi>=2.4?'Расчёт достигает опубликованного количества, при котором наблюдались клинические признаки.':'Расчёт ниже опубликованного наблюдения, но не исключает риск.';}
 if(key==='onion'){g.source='onion';if(g.known){const ref=species==='cat'?5:15;g.warning=g.hi>=ref?'Расчёт достигает опубликованного диапазона, связанного с клиническими признаками.':'Расчёт ниже опубликованного ориентира, но не исключает риск; повторные контакты имеют значение.';}}
 if(key==='caffeine')g.source='chocolate';if(['Парацетамол','Ибупрофен','Напроксен','Аспирин','Диклофенак'].includes(key))g.source='analgesics';}return groups;}
function exposureLevel(key,g,species,repeated=false){if(key==='xylitol'&&species==='dog')return {label:'Неотложная оценка',tone:'urgent'};if(repeated)return {label:'Повторный контакт',tone:'neutral'};if(!g.known)return {label:'Недостаточно данных',tone:'neutral'};let threshold=null;if(key==='methyl'&&species==='dog'){if(g.hi>=60)return {label:'Риск тяжёлых осложнений',tone:'urgent'};if(g.hi>=40)return {label:'Риск кардиотоксичности',tone:'urgent'};threshold=20;}else if(key==='macadamia'&&species==='dog')threshold=2.4;else if(key==='onion')threshold=species==='cat'?5:15;if(threshold===null)return {label:'Индивидуальная оценка',tone:'neutral'};if(g.hi>=threshold)return {label:'Риск клинических проявлений',tone:'warning'};if(g.unknown)return {label:'Неполный расчёт',tone:'neutral'};return {label:'Ниже опубликованного ориентира',tone:'neutral'};}
const HIGH_RISK_PLANTS=new Set(["Ландыш","Олеандр","Цикас / саговая пальма","Тис","Азалия / рододендрон","Клещевина","Глориоза","Грибы неизвестного вида"]),HIGH_RISK_MEDS=new Set(["Инсулин / сахароснижающие","Бета-блокаторы","Блокаторы кальциевых каналов","Препараты для лечения СДВГ","Опиоиды","Противоопухолевые препараты"]);
const PRODUCT_ONLY=new Set(["Лук","Чеснок","Лук-порей / зелёный лук","Лук репчатый свежий (сырой)","Лук репчатый приготовленный","Лук сушёный / порошок","Чеснок свежий","Чеснок сушёный / порошок","Макадамия","Виноград / изюм","Виноград свежий","Изюм / кишмиш","Сырое дрожжевое тесто","Плесневелые продукты / компост","Абрикосовые и другие косточки","Хмель (в том числе отработанный)","Мускатный орех"]); 
const CAFFEINE_PRODUCTS=new Set(["Кофе / кофеин","Кофе (напиток)","Кофейные зёрна / гуща","Чай / матча","Энергетический напиток","Кофеин (точно известная масса действующего вещества)"]);
function allowedModes(name){if(name==='Шоколад / какао')return ['unknown','chocolate','chocolatepieces','chocolaterecipe','product','pieces'];if(PRODUCT_ONLY.has(name))return ['unknown','product','pieces'];if(['Алкоголь','Этанол / алкогольные напитки'].includes(name))return ['unknown','ethanolabv','mg','g','liquid','masspct','volpct','product','pieces'];if(name==='Неизвестное вещество / приманка')return ['unknown','product','pieces'];return Object.keys(MODES).filter(k=>!k.startsWith('chocolate')&&k!=='ethanolabv');}
function timingNotes(rows,species,time){let notes=[];const names=rows.map(r=>r.name);if(time==='Повторные контакты')notes.push('Повторная экспозиция: нужны количество и время каждого эпизода; суммарная масса не заменяет оценку динамики.');if(time==='Неизвестно')notes.push('Время контакта неизвестно. Не откладывайте оценку.');if(['Менее часа','1–2 часа'].includes(time))notes.push('Недавний контакт: врач может оценить возможность ранней деконтаминации. Самостоятельно рвоту не вызывайте.');if(names.includes('Шоколад / какао'))notes.push('Признаки интоксикации шоколадом могут появиться через несколько часов; отсутствие симптомов после контакта не исключает риск.');if(species==='dog'&&names.includes('Ксилит (E967)'))notes.push('Гипогликемия после ксилита может развиваться быстро или отсроченно.');if(names.some(n=>n.includes('Лук')||n.includes('Чеснок')))notes.push('При Allium возможны отсроченные гематологические нарушения.');if(time==='Более 24 часов')notes.push('Прошедшее время не исключает отсроченное поражение органов.');return [...new Set(notes)];}
function interactionNotes(rows){const names=rows.map(r=>r.name),notes=[];if(names.includes('Шоколад / какао')&&names.some(n=>CAFFEINE_PRODUCTS.has(n)))notes.push('Шоколад и кофеин: возможно усиление сердечно-сосудистых и неврологических эффектов. Оценивать совместно, не суммировать разные вещества по универсальному порогу.');const nsaids=names.filter(n=>['Ибупрофен','Напроксен','Аспирин','Диклофенак','Ветеринарные НПВС'].includes(n));if(new Set(nsaids).size>1)notes.push('Несколько НПВС: повышенный риск повреждения ЖКТ и почек.');if(names.includes('Инсулин / сахароснижающие')&&names.includes('Ксилит (E967)'))notes.push('Возможны сочетанные гипогликемические эффекты у собак.');return notes;}
function triage(rows,species,symptoms,groups,time='Неизвестно'){let reasons=[];if(symptoms==='yes')reasons.push('Есть клинические признаки после контакта.');for(const r of rows){const n=r.name;if(HIGH_RISK_PLANTS.has(n))reasons.push('Опасное растение или гриб: '+n+'.');if(HIGH_RISK_MEDS.has(n))reasons.push('Потенциально опасная лекарственная экспозиция: '+n+'.');if(n==='Антифриз / этиленгликоль')reasons.push('При подозрении на этиленгликоль ранняя помощь критична.');if(species==='cat'&&n.startsWith('Лили'))reasons.push('Возможен контакт кошки с нефротоксичной лилией.');if(species==='cat'&&n==='Перметрин / пиретроиды')reasons.push('Кошки особенно чувствительны к перметрину.');if(species==='cat'&&n==='Парацетамол')reasons.push('Кошки особенно чувствительны к парацетамолу.');if(species==='dog'&&n==='Ксилит (E967)')reasons.push('Ксилит требует неотложной оценки у собак.');if(species==='dog'&&['Виноград / изюм','Виноград свежий','Изюм / кишмиш','Тамаринд / винный камень'].includes(n))reasons.push('Риск почечного повреждения нельзя исключить по массе продукта.');if(n==='Сырое дрожжевое тесто')reasons.push('Риск расширения желудка и интоксикации этанолом.');if(species==='dog'&&n==='Хмель (в том числе отработанный)')reasons.push('Риск тяжёлой гипертермии после поедания хмеля.');if(n==='Плесневелые продукты / компост')reasons.push('Возможны треморгенные микотоксины.');if(n.toLowerCase().includes('родентицид')||['Брометалин','Фосфиды цинка / алюминия','Угарный газ / дым','Кислоты / щёлочи','Метальдегид (приманки от слизней)','Сине-зелёные водоросли (цианобактерии)','Батарейки / аккумуляторы'].includes(n))reasons.push('Возможна особо опасная экспозиция.');}for(const [key,g] of Object.entries(groups))if(g.emergency){if(time==='Повторные контакты'&&key==='methyl')reasons.push('Повторное поступление шоколада: нужна неотложная индивидуальная оценка.');else reasons.push(g.warning);}return [...new Set(reasons)];}
if(typeof module!=='undefined')module.exports={MODES,CHOC,FOOD_INFO,num,calc,summarize,triage,chocolateConcentration,exposureLevel,allowedModes,timingNotes,interactionNotes};
