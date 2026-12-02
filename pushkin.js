(()=>{
'use strict';
const $=s=>document.querySelector(s), poems=window.PUSHKIN_DATA;
window.hrlStudy={poems:poems.map(p=>({id:p.id}))};
const notes={
'pushkin-pogaslo':[['ветрило','Парус; образ корабля и путешествия.'],['земли полуденной','Южной земли: полдень здесь означает юг.'],['младость','Молодость; поэтическая форма слова.'],['наперсницы','Те, кому поверяют тайны.'],['весны златыя','Метафора юности; «златыя» — поэтическая форма.']],
'pushkin-prostish':[['ревнивые мечты','Здесь «мечты» — обманчивые представления, рождаемые ревнивым воображением.'],['меж вечера и света','Между вечером и рассветом: в поздний, нескромный для визита час.'],['лобзания','Поцелуи.'],['Но я любим','Герой признаёт взаимность, но это не прекращает его тревоги.']],
'pushkin-k-moryu':[['свободная стихия','Море становится собеседником и образом независимости; его свобода не исключает опасности.'],['заветный умысел','Намерение бежать за границу; биографическая связь не исчерпывает образ свободы.'],['могучей страстью','Адресат страсти спорен: её связывали как с любовью к женщине, так и с морем и свободой.'],['гробница славы','Остров Святой Елены, место ссылки и смерти Наполеона.'],['властитель наших дум','Байрон: поэт и одна из ключевых фигур эпохи.'],['Просвещение','В восстановленном фрагменте — цивилизация и общественный порядок, которые могут ограничивать свободу.']],
'pushkin-nenastny':[['мгла','Темнота, мрак.'],['брегам','Берегам: поэтическая форма.'],['персей','Груди; высокое поэтическое слово.'],['Но если','Оборванная условная конструкция передаёт напряжение переживания; по В. Э. Вацуро это может быть сознательным приёмом.']]};

function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
const pop=el('div',null,'gloss');pop.hidden=true;pop.setAttribute('role','status');document.body.append(pop);let active;
function close(){pop.hidden=true;if(active)active.setAttribute('aria-expanded','false');active=null}
document.addEventListener('click',e=>{if(!e.target.closest('.gl,.gloss'))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});

function line(raw,id){
  const t=el('span',null,'t');let pos=0;
  const hits=(notes[id]||[]).map(([term,ex])=>({term,ex,i:raw.toLowerCase().indexOf(term.toLowerCase())})).filter(x=>x.i>=0).sort((a,b)=>a.i-b.i);
  for(const h of hits){
    if(h.i<pos)continue;
    t.append(document.createTextNode(raw.slice(pos,h.i)));
    const b=el('button',raw.slice(h.i,h.i+h.term.length),'gl');
    b.type='button';b.setAttribute('aria-expanded','false');
    b.onclick=()=>{if(active===b){close();return}close();active=b;b.setAttribute('aria-expanded','true');pop.textContent=h.ex;pop.hidden=false;b.closest('.vline').after(pop)};
    t.append(b);pos=h.i+h.term.length;
  }
  t.append(document.createTextNode(raw.slice(pos)));
  return t;
}

function show(id){
  const p=poems.find(x=>x.id===id)||poems[0],root=$('#poem');
  root.replaceChildren();
  const header=el('header',null,'poem-head');
  header.append(el('p','А. С. Пушкин · лирика','label'),el('h2',p.title),el('p',p.source,'meta'));
  root.append(header);
  if(id==='pushkin-k-moryu')root.append(el('p','В тексте ниже восстановлены строки после «Мир опустел…». В основном тексте указанного академического издания сохранён пропуск по изданию 1829 года.','gloss'));
  const layout=el('div',null,'poem-layout'),left=el('div',null,'textcol'),right=el('div',null,'analysis'),verse=el('div',null,'verse');
  let lineNumber=0;
  p.lines.forEach(l=>{
    if(!l.trim()){verse.append(el('div',null,'vgap'));return}
    const row=el('div',null,'vline');
    row.append(el('span',(++lineNumber)%5===0?String(lineNumber):'','n'),line(l,p.id));
    verse.append(row);
  });
  left.append(el('p','Подчёркнутые слова и фразы открывают пояснения.'),verse,HRLPoemNotes.mount(p.id,verse));
  left.append(el('p','Источник: текст перенесён из предоставленного документа; построчная сверка со сканом не проводилась.','source'));
  right.append(el('h3','Комментарии'));
  let group;
  for(const c of p.comments){
    if(c.includes('как показано в предыдущем ответе'))continue;
    if(c.length<75 && !/[.!?…]$/.test(c)){group=el('details',null,'extra');group.append(el('summary',c));right.append(group)}
    else (group||right).append(el('p',c));
  }
  if(id==='pushkin-prostish')right.append(original());
  layout.append(left,right);root.append(layout);
  document.querySelectorAll('[data-poem]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.poem===id)));
}

function original(){
  const d=el('details',null,'millevoye-block');
  d.append(el('summary','Мильвуа · «Беспокойство» — оригинал и подстрочник'));
  d.append(el('p','В. Э. Вацуро рассматривает «L’Inquiétude» как источник пушкинского стихотворения. Пушкин перерабатывает мотивы, а не переводит его буквально. Французский текст: электронная публикация Scribenda, по изданию 1822 года; построчная сверка со сканом не выполнена.'),el('p',`Sais-tu pourquoi cet inquiet tourment
De mon bonheur empoisonne l’ivresse ?
Sais-tu pourquoi dans le plus doux moment
Mon œil distrait se voile de tristesse ?
Pourquoi souvent à ta main qui la presse
Ma froide main répond négligemment ?
Le sais-tu ? Non. Connais donc ma faiblesse.
Ris, tu le peux, de mes travers nouveaux :
Je suis jaloux, et jaloux sans rivaux !
Quand le présent m’enivre de délices,
Dans le passé je cherche des supplices.
Ton cœur, réponds sans nul déguisement,
N’a-t-il battu que pour moi seulement ?
Durant les nuits, à l’heure où tout sommeille,
Jamais, dis-moi, les traits d’un autre amant
N’ont-ils troublé tes songes ni ta veille ?
Le regard fixe et le sein oppressé,
Te rappelant une image trop chère,
N’as-tu jamais, le soir, près de ta mère,
Laissé tomber le travail commencé ?
Tu me dis j’aime, et d’une voix si tendre !
Ce mot charmant, pour moi seul l’as-tu dit ?
Que sais-je ? Un autre avant moi l’entendit
Peut-être !... Eh bien ! je ne puis plus l’entendre.
Pardonne, hélas ! dans mon trouble fatal,
Je te parais injuste, ingrat ; mais j’aime !
Ah ! songe bien que pour l’amour extrême
Un souvenir est encore un rival.`,'orig'),el('p','Редакторский подстрочный пересказ по смысловым частям: Почему тревожное мучение отравляет моё счастье? Почему взгляд печален, а рука холодна? Я ревную без соперников. Когда настоящее полно счастья, я ищу мук в прошлом. Любила ли ты прежде другого? Не вспоминала ли его рядом с матерью? Только ли мне ты говорила «люблю»? Прости мою несправедливость: для сильной любви даже воспоминание — соперник.'),el('p','У Мильвуа ревность обращена к прошлому любимой; у Пушкина тревогу вызывают её нынешнее общество и предполагаемый соперник. Оба текста строятся на череде вопросов.'));
  const parallel=el('details',null,'extra');
  parallel.append(el('summary','Подстрочник и сопоставление'),el('p','1–9. Знаешь ли ты, почему тревога отравляет восторг моего счастья? Почему мой взгляд омрачается грустью, а холодная рука не отвечает на твоё пожатие? Нет? Узнай мою слабость: я ревную, хотя соперников нет.'),el('p','10–16. Когда настоящее упоительно, я ищу мучений в прошлом. Ответь откровенно: твоё сердце билось только для меня? Не тревожил ли тебя образ другого возлюбленного во сне и наяву?'),el('p','17–24. Не случалось ли тебе вечером, подле матери, забыть о начатой работе, вспоминая слишком дорогой образ? Ты говоришь «люблю» так нежно: только ли мне ты сказала это слово? Может быть, другой слышал его прежде — и теперь я больше не могу его слышать.'),el('p','25–28. Прости: в своём смятении я кажусь несправедливым и неблагодарным, но я люблю. Помни: для сильной любви даже воспоминание — соперник.'),el('p','У Мильвуа воображаемый соперник принадлежит прошлому; у Пушкина тревогу вызывает поведение возлюбленной в настоящем. Объединяют тексты ряд вопросов и противоречие между любовью и ревностью.'));
  d.append(parallel);
  const fr=d.querySelector('.orig');fr.lang='fr';
  const intro=d.querySelector('p');
  const marker='Французский текст:';
  const at=intro.textContent.indexOf(marker);
  if(at>=0){
    const source=el('details',null,'original-source');
    source.append(el('summary','Издание и подготовка текста'),el('p',intro.textContent.slice(at)));
    intro.textContent=intro.textContent.slice(0,at).trim();
    intro.after(source);
  }
  intro.classList.add('original-intro');
  const heading=el('h4','L’Inquiétude · Беспокойство');
  const caption=el('p','Шарль-Юбер Мильвуа · французский оригинал','source');
  fr.before(heading,caption);
  fr.classList.add('original-poem');
  parallel.classList.add('parallel-translation');
  for(const child of [...d.children]){if(child.tagName==='P' && child.textContent.startsWith('Редакторский подстрочный пересказ'))child.remove();}
  for(const child of parallel.querySelectorAll('p')){
    if(/^\d+–\d+\./.test(child.textContent)){
      const m=child.textContent.match(/^(\d+–\d+)\. (.*)$/s);
      child.replaceChildren(el('span','Строки '+m[1],'translation-lines'),document.createTextNode(m[2]));
    }
  }
  const dict={'tourment':'мучение, тревога','ivresse':'опьянение, восторг','tristesse':'грусть','faiblesse':'слабость','jaloux':'ревнивый; герой признаёт свою ревность','rivaux':'соперники','délices':'наслаждения','supplices':'мучения','cœur':'сердце','sommeille':'спит','songe':'сон; в финале songe — «помни, подумай»','souvenir':'воспоминание','rival':'соперник','pardonne':'прости'};
  const raw=fr.textContent;fr.replaceChildren();
  for(const token of raw.split(/([\p{L}]+(?:[’'][\p{L}]+)?)/u)){
    const key=token.toLocaleLowerCase('fr');
    if(dict[key]){
      const b=el('button',token,'gl');b.type='button';b.title=dict[key];
      b.onclick=()=>{if(active===b){close();return}close();active=b;b.setAttribute('aria-expanded','true');pop.textContent=dict[key];pop.hidden=false;fr.after(pop)};
      fr.append(b);
    }else fr.append(document.createTextNode(token));
  }
  const a=el('a','Источник французского текста');a.href='https://scribenda.fr/poemes/3160';d.append(a);
  return d;
}

const picker=$('#picker');picker.className='picker';
poems.forEach(p=>{
  const b=el('button',p.title,'pbtn');
  b.type='button';
  b.dataset.poem=p.id;
  b.onclick=()=>{location.hash='poems/'+p.id};
  picker.append(b);
});

for(const [i,chapter] of window.PUSHKIN_NOTES.entries()){
  const details=el('details',null,'hrl-thesis-source');details.id='thesis-'+i;
  details.append(el('summary',chapter.title),el('p',chapter.source,'source'));
  for(const part of chapter.paragraphs)details.append(el(part.kind,part.text));
  if(chapter.link){const link=el('a','Открыть стихотворение','hrl-poem-link');link.href='#poems/'+chapter.link;details.append(link)}
  $('#notes').append(details);
}

let lastPanel = null;
function applyHash(isInitial){
  const parts=location.hash.slice(1).split('/');
  const name=parts[0]||'poems';
  const sub=parts[1]||'';
  const current=['poems','theses','quiz'].includes(name)?name:'poems';
  for(const id of ['poems','theses','quiz'])$('#'+id).hidden=id!==current;
  document.querySelectorAll('.tabs a').forEach(a=>{
    const selected=a.hash==='#'+current;
    a.setAttribute('aria-current',selected?'page':'false');
  });
  close();

  if(current==='poems'){
    const targetId=poems.find(p=>p.id===sub)?.id||poems[0].id;
    show(targetId);
    if(!isInitial){
      if(sub && poems.some(p=>p.id===sub)){
        $('#poem').scrollIntoView({block:'start'});
      }else if(lastPanel!==current){
        window.scrollTo({top:0});
      }
    }
  }else if(current==='theses'){
    if(sub && /^thesis-\d+$/.test(sub)){
      const target=document.getElementById(sub);
      if(target){
        target.open=true;
        requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
      }
    }else if(!isInitial && lastPanel!==current){
      window.scrollTo({top:0});
    }
  }else if(!isInitial && lastPanel!==current){
    window.scrollTo({top:0});
  }
  lastPanel=current;
}
window.addEventListener('hashchange',()=>applyHash(false));
applyHash(true);

const norm=x=>String(x||'').toLocaleLowerCase('ru').replaceAll('ё','е');
const searchInput=$('#search');
const searchClear=$('#search-clear');
const resultsBox=$('#results');

function excerptFor(text, key){
  const idx=norm(text).indexOf(key);
  if(idx<0)return null;
  const start=Math.max(0,idx-45);
  const end=Math.min(text.length,idx+key.length+110);
  const slice=text.slice(start,end).replace(/\s+/g,' ');
  const mpos=norm(slice).indexOf(key);
  return {prefix:start>0?'…':'',suffix:end<text.length?'…':'',text:slice,mpos,len:key.length};
}

function appendResultLink(title, excerpt, href){
  const a=document.createElement('a');
  a.href=href;
  const strong=el('strong',title);
  const small=document.createElement('small');
  if(excerpt.prefix)small.append(document.createTextNode(excerpt.prefix));
  if(excerpt.mpos>=0){
    const before=excerpt.text.slice(0,excerpt.mpos);
    const hit=excerpt.text.slice(excerpt.mpos,excerpt.mpos+excerpt.len);
    const after=excerpt.text.slice(excerpt.mpos+excerpt.len);
    if(before)small.append(document.createTextNode(before));
    const mark=el('mark',hit,'hrl-mark');
    small.append(mark);
    if(after)small.append(document.createTextNode(after));
  }else small.append(document.createTextNode(excerpt.text));
  if(excerpt.suffix)small.append(document.createTextNode(excerpt.suffix));
  a.append(strong,small);
  resultsBox.append(a);
}

function runSectionSearch(){
  const raw=searchInput.value.trim();
  const k=norm(raw);
  resultsBox.replaceChildren();
  if(searchClear)searchClear.hidden=!raw;
  if(!k)return;
  const hits=[];
  for(const p of poems){
    const all=[p.title,...p.lines,...p.comments];
    const match=all.find(x=>norm(x).includes(k));
    if(match){
      const ex=excerptFor(match,k);
      if(ex)hits.push({title:'Стихи · '+p.title,ex,href:'#poems/'+p.id});
    }
  }
  for(const [i,chapter] of (window.PUSHKIN_NOTES||[]).entries()){
    const parts=[chapter.title,chapter.source,...(chapter.paragraphs||[]).map(p=>p.text)].filter(Boolean);
    const match=parts.find(x=>norm(x).includes(k));
    if(match){
      const ex=excerptFor(match,k);
      if(ex)hits.push({title:'Тезисы · '+chapter.title,ex,href:'#theses/thesis-'+i});
    }
  }
  if(!hits.length){
    resultsBox.append(el('div','Совпадений нет.','hrl-search-meta'));
    return;
  }
  resultsBox.append(el('div','Найдено: '+hits.length,'hrl-search-meta'));
  for(const h of hits)appendResultLink(h.title,h.ex,h.href);
}

searchInput.addEventListener('input',runSectionSearch);
searchInput.addEventListener('keydown',e=>{
  if(e.key==='Escape' && searchInput.value){
    e.preventDefault();
    searchInput.value='';
    runSectionSearch();
  }
});
if(searchClear){
  searchClear.addEventListener('click',()=>{
    searchInput.value='';
    runSectionSearch();
    searchInput.focus();
  });
}

const quiz=[
['Что означает «ветрило»?','Парус','Берег','Ветер','Слово обозначает парус корабля.'],
['С чем связано создание «Погасло дневное светило…»?','С морским путешествием','С поездкой в Москву','С пребыванием в лицее','Комментарий связывает замысел с плаванием из Феодосии в Гурзуф.'],
['Кого напоминает образ странника в «Погасло…»?','Байроновского героя','Гоголевского чиновника','Сказочного царевича','Современники узнавали в нём байроновские черты.'],
['Что сохраняет герой «Погасло…»?','Память о прежней любви','Уверенность в возвращении','Радость от всех воспоминаний','Прежние сердечные раны остаются неизлеченными.'],
['Что значат «ревнивые мечты»?','Тревожные представления воображения','Планы путешествия','Пророчества о будущем','Речь об обманчивых представлениях героя.'],
['Что герой «Простишь…» признаёт в начале?','Верность любимой','Доказанную измену','Отсутствие любви','Слова «Ты мне верна» сосуществуют с ревностью.'],
['Кто автор «Беспокойства»?','Шарль-Юбер Мильвуа','Фридрих Маттисон','Томас Грей','Мильвуа написал французскую элегию L’Inquiétude.'],
['Как Пушкин использует Мильвуа?','Свободно перерабатывает мотивы','Дословно переводит','Полностью отвергает его тему','Вацуро рассматривает стихотворение как переработку мотивов.'],
['Какова адресация «Простишь…» Амалии Ризнич?','Исследовательская гипотеза','Доказанный факт','Авторское посвящение в тексте','Биографическая адресация не установлена достоверно.'],
['Каков центральный образ в «К морю»?','Свободная стихия','Городской сад','Праздничный дворец','Море связано со свободой и памятью.'],
['Что обозначает «гробница славы»?','Остров Святой Елены','Остров Кипр','Крым','На Святой Елене умер Наполеон.'],
['Кто назван певцом моря?','Байрон','Ломоносов','Державин','Стихотворение откликается на смерть Байрона.'],
['Как обозначены восстановленные строки «К морю»?','Как редакционный вариант','Как безусловный основной текст издания 1829 года','Как поздняя строфа Байрона','Академическое издание сохраняет пропуск; восстановление требует оговорки.'],
['Где преимущественно обработано «К морю»?','В Михайловском','В лицее','В Болдине','Основная сохранившаяся работа относится к Михайловскому.'],
['Как строится пространство в «Ненастный день…»?','Контраст здесь и там','Описание одного неизменного места','Чередование нескольких городов','Северному настоящему противопоставлен воображаемый юг.'],
['Что происходит в финале «Ненастный день…»?','Речь обрывается','Герои встречаются','Рассказчик уезжает в море','Оборванное «Но если…» сохраняется как часть текста.'],
['Установлен ли адресат «Ненастного дня…»?','Нет, предлагаются гипотезы','Да, имеется авторское посвящение','Это исторический персонаж из трагедии','Имена Ризнич, Раевской и Воронцовой остаются версиями.'],
['Какова наиболее вероятная дата «Ненастного дня…»?','1824 год','1812 год','1837 год','Комментарий считает 1824 год вероятным, но допускает более широкий диапазон.'],
['Что объединяет «Погасло…» и «К морю»?','Морской образ и границы южного периода','Общий исторический сюжет о Борисе','Оба являются буквальными переводами','Они сопоставляются как начало и завершение южного этапа.'],
['Что роднит «Простишь…» и «Ненастный день…»?','Напряжённое любовное воображение','Описание военной кампании','Общий сюжет сказки','Оба текста исследуют переживание любви и тревоги.'],
['Что утверждает конспект Ларионовой о южной лирике?','Пушкин преобразует элегическую традицию','Элегия полностью исчезает','Все стихи документально пересказывают жизнь','Личное переживание выходит за пределы жанровых шаблонов.'],
['Как Виролайнен рассматривает жанры?','Как взаимодействующие традиции','Как полностью исчезнувшие формы','Как неизменные правила без исключений','Разные жанровые начала взаимодействуют и сохраняют узнаваемость.'],
['Можно ли отождествлять лирического героя с автором без оговорок?','Нет, образ художественно построен','Да, всегда','Только по дате публикации','Биографические параллели не устраняют художественной дистанции.'],
['Что такое агноним?','Слово, значение которого непонятно читателю','Любая рифма','Название стихотворной строфы','Пояснения помогают разобраться в редкой и исторической лексике.']];

let answers;try{answers=JSON.parse(localStorage.getItem('hrl.pushkin.quiz.v1')||'{}')}catch{answers={}}
let quizScope='all';
const target=$('#questions');
const filters=el('div',null,'picker');
[['all','Все вопросы'],['0','Погасло…'],['1','Простишь…'],['2','К морю'],['3','Ненастный день…'],['4','Сопоставление']].forEach(([id,label])=>{
  const b=el('button',label,'fbtn');
  b.type='button';
  b.setAttribute('aria-pressed',String(id===quizScope));
  b.onclick=()=>{
    quizScope=id;
    for(const item of filters.children)item.setAttribute('aria-pressed',String(item===b));
    drawQuiz();
  };
  filters.append(b);
});
target.before(filters);

function drawQuiz(){
  target.replaceChildren();
  quiz.forEach((q,i)=>{
    if(quizScope!=='all' && quizScope!==String(i<4?0:i<9?1:i<14?2:i<18?3:4)) return;
    const box=el('div',null,'quiz-item');
    box.append(el('h3',(i+1)+'. '+q[0]));
    const opts=el('div',null,'quiz-opts');
    const chosen=answers[i];
    const order=[0,1,2].sort((a,b)=>((a+i)%3)-((b+i)%3));
    order.forEach(j=>{
      const b=el('button',q[j+1]);
      b.type='button';
      b.className='opt';
      if(chosen!=null){
        b.disabled=true;
        if(j===0)b.classList.add('right');
        else if(j===chosen)b.classList.add('wrong');
      }
      b.onclick=()=>{
        answers[i]=j;
        try{localStorage.setItem('hrl.pushkin.quiz.v1',JSON.stringify(answers))}catch{}
        drawQuiz();
      };
      opts.append(b);
    });
    box.append(opts);
    if(chosen!=null){
      const expl=el('p',null,'quiz-expl');
      const badge=el('b',chosen===0?'Верно. ':'Неверно. ',chosen===0?'r':'w');
      expl.append(badge,document.createTextNode((chosen===0?'':'Правильный ответ: '+q[1]+'. ')+q[4]));
      box.append(expl);
    }
    target.append(box);
  });
  $('#score').textContent='Верно: '+Object.values(answers).filter(x=>x===0).length+' из '+Object.keys(answers).length+' отвеченных · всего '+quiz.length;
}

$('#reset').onclick=()=>{
  if(quizScope==='all')answers={};
  else Object.keys(answers).forEach(k=>{
    const i=Number(k),group=i<4?0:i<9?1:i<14?2:i<18?3:4;
    if(String(group)===quizScope)delete answers[k];
  });
  try{localStorage.setItem('hrl.pushkin.quiz.v1',JSON.stringify(answers))}catch{}
  drawQuiz();
};
drawQuiz();
})();
