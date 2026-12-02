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

const godunovData = window.PUSHKIN_GODUNOV || null;
const godunovRoot = $('#godunov-root');
let bgView = 'overview';
let bgScholar = 'all';
let bgTargetItem = '';
let bgThemesExpanded = false;
let bgCharSelected = 'c0';
let bgCharLevel = 1;

const BG_ENTOURAGE = new Set([11,12,13,14,17,18,19,20,21,22,27,28,32,34,35,36,37]);
const BG_ET = { mar: 'брак', kid: 'родители — дети', kin: 'родство', love: 'любовь', foe: 'вражда', serve: 'служба', ally: 'союз', oth: 'связь' };
function bgCastLevel(id){
  const n = Number(String(id || '').slice(1));
  return n < 10 ? 1 : BG_ENTOURAGE.has(n) ? 2 : 3;
}
function bgNodeW(n){
  return Math.max(118, Math.min(210, Math.max(n[1].length * 9.4, (n[2] || '').length * 5.9) + 28));
}
function escHtml(s){
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function renderGodunovCharacters(container){
  const schRaw = window.__SCH?.godunov;
  const bookRaw = window.__BOOKS?.godunov;
  if(!schRaw || !bookRaw){
    container.append(el('p', 'Данные схемы персонажей не загружены.', 'intro'));
    return;
  }
  const charsList = bookRaw.c || [];
  const charById = new Map(charsList.map(c => [c.id, c]));
  const SX = 172, SY = 118, NH = 52, SNS = 'http://www.w3.org/2000/svg';
  const N = {};
  const nodes = schRaw.nodes.map(n => {
    const o = { id: n[0], name: n[1], role: n[2] || '', x: n[3] * SX, y: n[4] * SY, w: bgNodeW(n), level: bgCastLevel(n[0]) };
    N[o.id] = o;
    return o;
  });
  const edges = schRaw.edges.filter(e => N[e[0]] && N[e[1]]);

  if(!N[bgCharSelected]) bgCharSelected = nodes[0]?.id || '';
  if(bgCharSelected && N[bgCharSelected].level > bgCharLevel){
    bgCharLevel = N[bgCharSelected].level;
  }

  const wrap = el('div', null, 'bg-sch');

  // Toolbar: levels, quick search, zoom, fullscreen link
  const bar = el('div', null, 'bg-sch-bar');
  const levelGroup = el('div', null, 'bg-sch-levels');
  levelGroup.setAttribute('role', 'group');
  levelGroup.setAttribute('aria-label', 'Состав схемы персонажей');
  const levels = [
    [1, 'Главные (10)'],
    [2, 'Окружение (27)'],
    [3, 'Все (59)'],
  ];
  const levelBtns = [];
  for(const [lvl, label] of levels){
    const b = el('button', label, 'fbtn');
    b.type = 'button';
    b.dataset.level = String(lvl);
    b.setAttribute('aria-pressed', String(bgCharLevel === lvl));
    b.onclick = () => {
      bgCharLevel = lvl;
      if(bgCharSelected && N[bgCharSelected] && N[bgCharSelected].level > lvl) bgCharSelected = 'c0';
      updateLevels();
      fitLevel(lvl);
      renderCard();
    };
    levelBtns.push(b);
    levelGroup.append(b);
  }

  const findWrap = el('div', null, 'bg-sch-find');
  const findInput = document.createElement('input');
  findInput.type = 'search';
  findInput.placeholder = 'Найти персонажа (из 59)…';
  findInput.setAttribute('aria-label', 'Найти персонажа на схеме');
  const findList = el('div', null, 'bg-sch-find-list');
  findList.hidden = true;
  findWrap.append(findInput, findList);

  const actions = el('div', null, 'bg-sch-actions');
  const btnZo = el('button', '−', 'fbtn'); btnZo.type = 'button'; btnZo.setAttribute('aria-label', 'Отдалить');
  const btnFit = el('button', 'Вписать', 'fbtn'); btnFit.type = 'button';
  const btnZi = el('button', '+', 'fbtn'); btnZi.type = 'button'; btnZi.setAttribute('aria-label', 'Приблизить');
  const fullLink = el('a', 'На весь экран (с пером) →', 'bg-sch-full');
  fullLink.href = './reader/#godunov/scheme' + (bgCharSelected ? '/' + encodeURIComponent(bgCharSelected) : '');
  actions.append(btnZo, btnFit, btnZi, fullLink);

  bar.append(levelGroup, findWrap, actions);
  wrap.append(bar);

  // Split grid: interactive SVG stage + detail card
  const grid = el('div', null, 'bg-sch-grid');
  const stageBox = el('div', null, 'bg-sch-stage');
  const svg = document.createElementNS(SNS, 'svg');
  svg.setAttribute('class', 'bg-sch-svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Схема связей персонажей трагедии «Борис Годунов»');

  const legend = el('div', null, 'bg-sch-legend');
  legend.innerHTML =
    '<span><i class="lg kid"></i>родители — дети</span>' +
    '<span><i class="lg love"></i>любовь</span>' +
    '<span><i class="lg foe"></i>вражда</span>' +
    '<span><i class="lg serve"></i>служба</span>' +
    '<span><i class="lg ally"></i>союз, помощь</span>' +
    '<span><i class="lg kin"></i>родство</span>' +
    '<span><i class="lg oth"></i>связь</span>';
  stageBox.append(svg, legend);

  const panel = el('aside', null, 'bg-sch-panel');
  panel.setAttribute('aria-live', 'polite');

  grid.append(stageBox, panel);
  wrap.append(grid);
  container.append(wrap);

  // Build SVG content
  const svgEl = (t, a, inner) => `<${t}${Object.entries(a || {}).map(([k, v]) => ` ${k}="${v}"`).join('')}>${inner || ''}</${t}>`;
  const kidDone = new Set();
  const edgesHtml = edges.map((e, idx) => {
    const [a, b, t, lab] = e, A = N[a], B = N[b];
    let d = '', lx = 0, ly = 0;
    if(t === 'kid'){
      const parents = edges.filter(x => x[2] === 'kid' && x[1] === b).map(x => x[0]);
      let px = A.x, py = A.y + NH / 2;
      if(parents.length === 2){
        const [p1, p2] = parents.map(p => N[p]);
        if(edges.some(x => x[2] === 'mar' && ((x[0] === parents[0] && x[1] === parents[1]) || (x[1] === parents[0] && x[0] === parents[1])))){
          if(kidDone.has(b)) return '';
          kidDone.add(b);
          px = (p1.x + p2.x) / 2; py = (p1.y + p2.y) / 2;
        }
      }
      const top = B.y - NH / 2, my = Math.max(py + 14, top - 16);
      d = `M${px},${py} V${my} H${B.x} V${top}`; lx = (px + B.x) / 2; ly = my - 4;
    }else if(t === 'mar'){
      d = `M${A.x},${A.y} L${B.x},${B.y}`; lx = (A.x + B.x) / 2; ly = (A.y + B.y) / 2 - 8;
      return svgEl('g', { class: 'se mar', 'data-a': a, 'data-b': b },
        svgEl('path', { class: 'a', d }) + svgEl('path', { class: 'b', d }) +
        (lab ? svgEl('text', { x: lx.toFixed(1), y: ly.toFixed(1), 'text-anchor': 'middle' }, escHtml(lab)) : ''));
    }else{
      const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
      const bend = (idx % 2 ? 1 : -1) * Math.min(46, 16 + L * .08);
      const cx = (A.x + B.x) / 2 - dy / L * bend, cy = (A.y + B.y) / 2 + dx / L * bend;
      d = `M${A.x},${A.y} Q${cx},${cy} ${B.x},${B.y}`;
      lx = (A.x + 2 * cx + B.x) / 4; ly = (A.y + 2 * cy + B.y) / 4 + 4;
    }
    return svgEl('g', { class: 'se ' + t, 'data-a': a, 'data-b': b },
      svgEl('path', { d }) + (lab ? svgEl('text', { x: lx.toFixed(1), y: ly.toFixed(1), 'text-anchor': 'middle' }, escHtml(lab)) : ''));
  }).join('');

  const nodesHtml = nodes.map(n => {
    const x = n.x - n.w / 2, y = n.y - NH / 2;
    const hasCard = charById.has(n.id);
    return svgEl('g', { class: 'sn' + (hasCard ? ' card' : ''), 'data-id': n.id, tabindex: '0', role: 'button', 'aria-label': escHtml(n.name) },
      svgEl('rect', { class: 'o', x, y, width: n.w, height: NH }) +
      svgEl('rect', { class: 'i', x: x + 3.5, y: y + 3.5, width: n.w - 7, height: NH - 7 }) +
      svgEl('text', { class: 'nm', x: n.x, y: n.y + (n.role ? -2 : 6), 'text-anchor': 'middle' }, escHtml(n.name)) +
      (n.role ? svgEl('text', { class: 'rl', x: n.x, y: n.y + 15, 'text-anchor': 'middle' }, escHtml(n.role)) : '') +
      (hasCard ? svgEl('circle', { class: 'dot', cx: x + n.w - 9, cy: y + 9, r: 2.6 }) : ''));
  }).join('');

  svg.innerHTML = `<g class="edges">${edgesHtml}</g><g class="edge-labels" pointer-events="none"></g><g class="nodes">${nodesHtml}</g>`;

  let fullBounds = { x: -600, y: -400, w: 1200, h: 800 };
  let vb = { ...fullBounds };

  function placeLabels(){
    const layer = svg.querySelector('.edge-labels');
    if(!layer) return;
    layer.replaceChildren();
    const occupied = [...svg.querySelectorAll('.sn')].map(g => g.getBBox());
    for(const edge of svg.querySelectorAll('.edges .se')){
      const source = edge.querySelector('text');
      if(!source) continue;
      const text = source.cloneNode(true);
      text.removeAttribute('display');
      source.setAttribute('display', 'none');
      const path = edge.querySelector('path');
      const length = path.getTotalLength();
      const group = edge.cloneNode(false);
      layer.append(group); group.append(text);
      text.setAttribute('x', 0); text.setAttribute('y', 0);
      const glyph = text.getBBox();
      const anchors = [.5, .4, .6, .3, .7, .2, .8].map(f => path.getPointAtLength(f * length));
      let found;
      for(let row = 0; !found && row < 16; row++){
        for(const dy of row ? [-row * 16, row * 16] : [0]){
          for(const pt of anchors){
            const x = pt.x, y = pt.y - 5 + dy;
            const box = { x: x + glyph.x - 4, y: y + glyph.y - 3, width: glyph.width + 8, height: glyph.height + 6 };
            if(occupied.some(b => box.x < b.x + b.width && box.x + box.width > b.x && box.y < b.y + b.height && box.y + box.height > b.y)) continue;
            found = { x, y, box, pt }; break;
          }
          if(found) break;
        }
      }
      if(!found){
        const pt = anchors[0];
        found = { x: pt.x, y: pt.y - 5, box: { x: pt.x + glyph.x, y: pt.y + glyph.y, width: glyph.width, height: glyph.height }, pt };
      }
      occupied.push(found.box);
      text.setAttribute('x', found.x); text.setAttribute('y', found.y);
      if(Math.abs(found.y - found.pt.y) > 18){
        const line = document.createElementNS(SNS, 'line');
        line.setAttribute('x1', found.pt.x); line.setAttribute('y1', found.pt.y);
        line.setAttribute('x2', found.x); line.setAttribute('y2', found.y > found.pt.y ? found.box.y : found.box.y + found.box.height);
        group.prepend(line);
      }
    }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    nodes.forEach(n => { x0 = Math.min(x0, n.x - n.w / 2); x1 = Math.max(x1, n.x + n.w / 2); y0 = Math.min(y0, n.y - NH / 2); y1 = Math.max(y1, n.y + NH / 2); });
    fullBounds = { x: x0 - 40, y: y0 - 40, w: x1 - x0 + 80, h: y1 - y0 + 80 };
  }

  function applyVB(){
    svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  }
  function fitLevel(lvl){
    const subset = nodes.filter(n => n.level <= lvl);
    const list = subset.length ? subset : nodes;
    const left = Math.min(...list.map(n => n.x - n.w / 2)) - 36;
    const right = Math.max(...list.map(n => n.x + n.w / 2)) + 36;
    const top = Math.min(...list.map(n => n.y - NH / 2)) - 42;
    const bottom = Math.max(...list.map(n => n.y + NH / 2)) + 42;
    const r = stageBox.getBoundingClientRect();
    const rw = Math.max(r.width || 640, 260), rh = Math.max((r.height || 480) - 34, 240);
    const scale = Math.max((right - left) / rw, (bottom - top) / rh);
    const w = rw * scale, h = rh * scale;
    vb = { x: (left + right - w) / 2, y: (top + bottom - h) / 2, w, h };
    applyVB();
  }
  function zoomBy(factor, cx, cy){
    const nw = Math.max(fullBounds.w / 7, Math.min(fullBounds.w * 2.4, vb.w / factor));
    const k = nw / vb.w;
    const r = svg.getBoundingClientRect();
    const wx = cx == null ? vb.x + vb.w / 2 : vb.x + (cx - r.left) / r.width * vb.w;
    const wy = cy == null ? vb.y + vb.h / 2 : vb.y + (cy - r.top) / r.height * vb.h;
    vb = { x: wx - (wx - vb.x) * k, y: wy - (wy - vb.y) * k, w: vb.w * k, h: vb.h * k };
    applyVB();
  }

  function updateLevels(){
    levelBtns.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.level) === bgCharLevel)));
    for(const g of svg.querySelectorAll('.sn, .edges .se')){
      const d = g.dataset;
      const lvl = d.id ? bgCastLevel(d.id) : Math.max(bgCastLevel(d.a), bgCastLevel(d.b));
      g.classList.toggle('sch-omitted', lvl > bgCharLevel);
    }
    for(const g of svg.querySelectorAll('.edge-labels .se')){
      const { a, b } = g.dataset;
      const maxL = Math.max(bgCastLevel(a), bgCastLevel(b));
      g.classList.toggle('sch-omitted', maxL > bgCharLevel || (bgCharLevel === 3 && a !== bgCharSelected && b !== bgCharSelected));
    }
  }

  function updateSelectionVisuals(){
    const id = bgCharSelected;
    for(const g of svg.querySelectorAll('.sn')){
      g.classList.toggle('sel', g.dataset.id === id);
      const connected = !id || g.dataset.id === id || edges.some(e => (e[0] === id && e[1] === g.dataset.id) || (e[1] === id && e[0] === g.dataset.id));
      g.classList.toggle('dim', !connected);
    }
    for(const g of svg.querySelectorAll('.se')){
      g.classList.toggle('dim', !!id && g.dataset.a !== id && g.dataset.b !== id);
    }
    updateLevels();
    fullLink.href = './reader/#godunov/scheme' + (id ? '/' + encodeURIComponent(id) : '');
  }

  function selectCharacter(id, centerOn){
    if(!N[id]) return;
    bgCharSelected = id;
    if(N[id].level > bgCharLevel) bgCharLevel = N[id].level;
    const nextHash = '#godunov/characters/' + encodeURIComponent(id);
    if(location.hash !== nextHash) history.replaceState(null, '', nextHash);
    updateSelectionVisuals();
    if(centerOn){
      vb = { ...vb, x: N[id].x - vb.w / 2, y: N[id].y - vb.h / 2 };
      applyVB();
    }
    renderCard();
  }

  function renderCard(){
    panel.replaceChildren();
    const id = bgCharSelected;
    const node = N[id];
    const ch = charById.get(id);
    if(!node){
      panel.append(el('p', 'Нажмите на любого героя на схеме, чтобы увидеть его связи и хронику появлений в трагедии.', 'muted'));
      return;
    }
    const header = el('div', null, 'bg-sch-card-head');
    header.append(
      el('p', 'Персонаж трагедии', 'label'),
      el('h3', node.name),
      el('p', ch?.role || node.role, 'bg-sch-role')
    );
    panel.append(header);
    if(ch?.intro) panel.append(el('p', ch.intro, 'bg-sch-intro'));

    const rels = edges.filter(e => e[0] === id || e[1] === id);
    if(rels.length){
      const relBox = el('div', null, 'bg-sch-rels');
      relBox.append(el('h4', 'Связи на схеме (' + rels.length + ')'));
      const ul = document.createElement('ul');
      for(const e of rels){
        const otherId = e[0] === id ? e[1] : e[0];
        const other = N[otherId];
        const t = e[2];
        let how = e[3] || BG_ET[t] || 'связь';
        if(t === 'kid') how = e[0] === id ? 'ребёнок' : 'родитель';
        if(t === 'serve' && !e[3]) how = e[0] === id ? 'служит ему' : 'слуга';
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bg-sch-rel-btn';
        btn.append(el('strong', other.name), document.createTextNode(' — '), el('em', how));
        btn.onclick = () => selectCharacter(otherId, true);
        li.append(btn);
        ul.append(li);
      }
      relBox.append(ul);
      panel.append(relBox);
    }

    if(ch?.st?.length){
      const chrBox = el('div', null, 'bg-sch-chronicle');
      chrBox.append(el('h4', 'Хроника появлений в пьесе (' + ch.st.length + ')'));
      const ol = document.createElement('ol');
      for(const st of ch.st){
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = './reader/#godunov@' + st.i;
        a.className = 'bg-sch-step';
        const meta = el('span', st.p + '% · ' + (st.l || ''), 'bg-sch-step-meta');
        const title = el('strong', st.t);
        const desc = el('span', st.d, 'bg-sch-step-desc');
        a.append(meta, title, desc);
        li.append(a);
        ol.append(li);
      }
      chrBox.append(ol);
      panel.append(chrBox);
    }

    const cardFooter = el('div', null, 'bg-sch-card-foot');
    const openFull = el('a', 'Показать на полной схеме →', 'bg-ref-link');
    openFull.href = './reader/#godunov/scheme/' + encodeURIComponent(id);
    cardFooter.append(openFull);
    panel.append(cardFooter);
  }

  // Pan & click interactions on SVG
  let pan = null, moved = false;
  svg.addEventListener('pointerdown', e => {
    if(e.button && e.button !== 0) return;
    svg.setPointerCapture(e.pointerId);
    pan = { id: e.pointerId, x: e.clientX, y: e.clientY, vb: { ...vb } };
    moved = false;
  });
  svg.addEventListener('pointermove', e => {
    if(!pan || pan.id !== e.pointerId) return;
    const dx = e.clientX - pan.x, dy = e.clientY - pan.y;
    if(Math.abs(dx) + Math.abs(dy) > 4){
      moved = true;
      stageBox.classList.add('is-grab');
    }
    const r = svg.getBoundingClientRect();
    vb = { x: pan.vb.x - dx / r.width * pan.vb.w, y: pan.vb.y - dy / r.height * pan.vb.h, w: pan.vb.w, h: pan.vb.h };
    applyVB();
  });
  const endPan = e => {
    if(!pan || pan.id !== e.pointerId) return;
    const wasMoved = moved;
    pan = null; moved = false;
    stageBox.classList.remove('is-grab');
    if(!wasMoved && e.type === 'pointerup'){
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.sn');
      if(hit?.dataset?.id) selectCharacter(hit.dataset.id, false);
    }
  };
  svg.addEventListener('pointerup', endPan);
  svg.addEventListener('pointercancel', endPan);
  svg.addEventListener('keydown', e => {
    if((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.sn')){
      e.preventDefault();
      selectCharacter(e.target.closest('.sn').dataset.id, false);
    }
  });
  stageBox.addEventListener('wheel', e => {
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 1.16 : 1 / 1.16, e.clientX, e.clientY);
  }, { passive: false });

  btnZo.onclick = () => zoomBy(1 / 1.3);
  btnZi.onclick = () => zoomBy(1.3);
  btnFit.onclick = () => fitLevel(bgCharLevel);

  // Quick character finder
  function updateFind(){
    const q = norm(findInput.value.trim());
    findList.replaceChildren();
    if(!q){ findList.hidden = true; return; }
    const matches = nodes.filter(n => norm(n.name + ' ' + n.role).includes(q)).slice(0, 12);
    if(!matches.length){
      findList.append(el('div', 'Персонаж не найден', 'bg-sch-find-empty'));
    }else{
      for(const m of matches){
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'bg-sch-find-item';
        b.append(el('strong', m.name), el('small', m.role));
        b.onclick = () => {
          findInput.value = '';
          findList.hidden = true;
          selectCharacter(m.id, true);
        };
        findList.append(b);
      }
    }
    findList.hidden = false;
  }
  findInput.addEventListener('input', updateFind);
  findInput.addEventListener('keydown', e => {
    if(e.key === 'Escape'){ findInput.value = ''; findList.hidden = true; }
  });
  document.addEventListener('click', e => {
    if(!findWrap.contains(e.target)) findList.hidden = true;
  });

  // Initial layout once attached to DOM
  requestAnimationFrame(() => {
    if(!svg.isConnected) return;
    placeLabels();
    updateSelectionVisuals();
    fitLevel(bgCharLevel);
    renderCard();
  });
}

function renderGodunov(){
  if(!godunovRoot || !godunovData) return;
  godunovRoot.replaceChildren();

  const head = el('header', null, 'bg-head');
  head.append(
    el('p', 'А. С. Пушкин · драматургия', 'label'),
    el('h2', godunovData.meta.title),
    el('p', godunovData.meta.subtitle, 'intro')
  );
  const readerBar = el('div', null, 'bg-reader-bar');
  const readLink = el('a', 'Читать «Бориса Годунова»', 'bg-cta-primary');
  readLink.href = './reader/#godunov';
  const fullSchemeLink = el('a', 'Схема персонажей (полный экран)', 'bg-cta-secondary');
  fullSchemeLink.href = './reader/#godunov/scheme';
  const readerMeta = el('span', 'Академическое издание с примечаниями Б. В. Томашевского · 59 персонажей с хроникой появлений', 'bg-reader-meta');
  readerBar.append(readLink, fullSchemeLink, readerMeta);
  head.append(readerBar);
  godunovRoot.append(head);

  const subnav = el('div', null, 'bg-subnav');
  const charCount = window.__SCH?.godunov?.nodes?.length || 59;
  const views = [
    ['overview', 'Главное'],
    ['characters', 'Схема персонажей (' + charCount + ')'],
    ['scholars', 'Исследователи (' + godunovData.scholars.length + ')'],
    ['themes', 'По темам (' + godunovData.themes.length + ')'],
    ['compare', 'Спор исследователей'],
    ['seminar', 'Вопросы к семинару'],
  ];
  for(const [id, label] of views){
    const b = el('button', label, 'fbtn');
    b.type = 'button';
    b.dataset.bgView = id;
    b.setAttribute('aria-pressed', String(bgView === id));
    b.onclick = () => {
      bgView = id;
      bgTargetItem = '';
      if(id !== 'scholars') bgScholar = 'all';
      const nextHash = id === 'overview' ? '#godunov' : '#godunov/' + id;
      if(location.hash !== nextHash) history.replaceState(null, '', nextHash);
      renderGodunov();
    };
    subnav.append(b);
  }
  const quizJump = el('a', 'Тест по пьесе →', 'bg-quiz-link');
  quizJump.href = '#quiz/godunov';
  subnav.append(quizJump);
  godunovRoot.append(subnav);

  if(bgView === 'characters'){
    renderGodunovCharacters(godunovRoot);
    return;
  }

  if(bgView === 'overview'){
    const grid = el('div', null, 'bg-overview');
    const ul = el('ul', null, 'bg-theses');
    for(const t of godunovData.overview){
      const li = document.createElement('li');
      li.append(el('span', t.tag, 'bg-tag'), el('p', t.text), el('span', t.refs, 'bg-ref'));
      ul.append(li);
    }

    const aside = el('aside', null, 'bg-aside');
    const structCard = el('div', null, 'bg-card');
    structCard.append(el('h3', 'Три части и четыре даты (по Ст. Рассадину)'));
    const tl = el('div', null, 'bg-timeline');
    for(const part of godunovData.structure){
      const row = el('div', null, 'bg-part');
      row.append(
        el('span', `${part.part} · ${part.scenes} · ${part.dates}`, 'bg-part-meta'),
        el('strong', part.title),
        el('p', part.summary)
      );
      tl.append(row);
    }
    structCard.append(tl);

    const parCard = el('div', null, 'bg-card');
    parCard.append(el('h3', 'Зеркальные пары сцен · Москва и Польша'));
    const parList = el('div', null, 'bg-parallels');
    for(const pair of godunovData.parallels){
      const pRow = el('div', null, 'bg-pair');
      const pHead = el('div', null, 'bg-pair-head');
      pHead.append(el('span', pair.left), el('span', '↔', 'bg-pair-arrow'), el('span', pair.right));
      pRow.append(pHead, el('p', pair.meaning), el('small', pair.ref));
      parList.append(pRow);
    }
    parCard.append(parList);

    aside.append(structCard, parCard);
    grid.append(ul, aside);
    godunovRoot.append(grid);
    return;
  }

  if(bgView === 'scholars'){
    const bar = el('div', null, 'bg-scholars-bar');
    const options = [['all', 'Все четверо'], ...godunovData.scholars.map(s => [s.id, s.short])];
    for(const [id, label] of options){
      const b = el('button', label, 'fbtn');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(bgScholar === id));
      b.onclick = () => {
        bgScholar = id;
        bgTargetItem = '';
        const nextHash = id === 'all' ? '#godunov/scholars' : '#godunov/' + id;
        if(location.hash !== nextHash) history.replaceState(null, '', nextHash);
        renderGodunov();
      };
      bar.append(b);
    }
    godunovRoot.append(bar);

    const list = el('div', null, 'bg-scholars-list');
    const activeScholars = bgScholar === 'all'
      ? godunovData.scholars
      : godunovData.scholars.filter(s => s.id === bgScholar);

    for(const s of activeScholars){
      const art = el('article', null, 'bg-scholar');
      art.id = 'bg-scholar-' + s.id;
      const sh = el('header', null, 'bg-scholar-head');
      sh.append(
        el('h3', s.author),
        el('p', s.biblio, 'bg-scholar-biblio'),
        el('p', s.focus, 'bg-scholar-focus')
      );
      art.append(sh);

      const plan = el('details', null, 'bg-plan');
      if(bgScholar !== 'all') plan.open = true;
      plan.append(el('summary', 'План конспекта (' + s.plan.length + ')'));
      const ol = document.createElement('ol');
      for(const step of s.plan) ol.append(el('li', step));
      plan.append(ol);
      art.append(plan);

      for(const sec of s.sections){
        const secEl = el('div', null, 'bg-section');
        secEl.append(el('h4', sec.title));
        const itemsWrap = el('div', null, 'bg-items');
        for(const item of sec.items){
          const card = el('div', null, 'bg-item' + (bgTargetItem === item.id ? ' is-target' : ''));
          card.id = 'bg-item-' + item.id;
          const ih = el('div', null, 'bg-item-head');
          ih.append(el('strong', item.title), el('span', item.pages, 'bg-item-pages'));
          card.append(ih, el('p', item.text));
          itemsWrap.append(card);
        }
        secEl.append(itemsWrap);
        art.append(secEl);
      }
      list.append(art);
    }
    godunovRoot.append(list);
    return;
  }

  if(bgView === 'themes'){
    const tools = el('div', null, 'bg-themes-tools');
    tools.append(el('p', 'Семь сквозных проблем трагедии: каждый пункт ведёт прямо к нужному фрагменту в конспекте исследователя.'));
    const toggleAll = el('button', bgThemesExpanded ? 'Свернуть все' : 'Раскрыть все', 'btn');
    toggleAll.type = 'button';
    toggleAll.onclick = () => {
      bgThemesExpanded = !bgThemesExpanded;
      renderGodunov();
    };
    tools.append(toggleAll);
    godunovRoot.append(tools);

    const wrap = el('div', null, 'bg-themes');
    godunovData.themes.forEach((theme, idx) => {
      const det = el('details', null, 'bg-theme');
      if(bgThemesExpanded || idx === 0) det.open = true;
      det.append(el('summary', theme.title), el('p', theme.lead, 'bg-theme-lead'));
      const ul = el('ul', null, 'bg-theme-refs');
      for(const ref of theme.refs){
        const li = document.createElement('li');
        const body = document.createElement('div');
        body.append(
          el('span', `${ref.author} (${ref.pages})`, 'bg-ref-who'),
          document.createTextNode(ref.angle)
        );
        const link = el('a', 'К конспекту →', 'bg-ref-link');
        link.href = '#godunov/' + ref.itemId;
        li.append(body, link);
        ul.append(li);
      }
      det.append(ul);
      wrap.append(det);
    });
    godunovRoot.append(wrap);
    return;
  }

  if(bgView === 'compare'){
    const intro = el('p', 'Сопоставление позиций четырёх исследователей по ключевым спорным вопросам трагедии.', 'intro');
    intro.style.marginBottom = '1rem';
    godunovRoot.append(intro);

    const table = el('div', null, 'bg-compare');
    const headRow = el('div', null, 'bg-crow head');
    headRow.append(
      el('div', 'Вопрос'),
      el('div', 'Карпов (1988)'),
      el('div', 'Рассадин (1977)'),
      el('div', 'Гуковский (1957)'),
      el('div', 'Хализев (2005)')
    );
    table.append(headRow);

    const cols = [
      ['karpov', 'Карпов (1988)'],
      ['rassadin', 'Рассадин (1977)'],
      ['gukovsky', 'Гуковский (1957)'],
      ['khalizev', 'Хализев (2005)'],
    ];
    for(const row of godunovData.compare){
      const rEl = el('div', null, 'bg-crow');
      rEl.append(el('div', row.param, 'bg-param'));
      for(const [key, label] of cols){
        const cell = el('div', null, 'bg-cell');
        cell.append(el('span', label, 'bg-mtag'), document.createTextNode(row[key]));
        rEl.append(cell);
      }
      table.append(rEl);
    }
    godunovRoot.append(table);
    return;
  }

  if(bgView === 'seminar'){
    const intro = el('p', 'Опорные вопросы к семинару и экзамену: нажмите на вопрос, чтобы раскрыть план ответа со ссылками на исследователей.', 'intro');
    intro.style.marginBottom = '1rem';
    godunovRoot.append(intro);

    const qa = el('div', null, 'bg-qa');
    godunovData.seminar.forEach((item, idx) => {
      const det = document.createElement('details');
      if(idx === 0) det.open = true;
      det.append(el('summary', item.q));
      const ul = document.createElement('ul');
      for(const pt of item.points) ul.append(el('li', pt));
      det.append(ul);
      qa.append(det);
    });
    godunovRoot.append(qa);
  }
}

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
  for(const ch of window.__BOOKS?.godunov?.c || []){
    const parts = [ch.name, ch.role, ch.intro].filter(Boolean);
    const match = parts.find(x => norm(x).includes(k));
    if(match){
      const ex = excerptFor(match, k);
      if(ex) hits.push({ title: `Борис Годунов · Персонаж · ${ch.name}`, ex, href: '#godunov/characters/' + ch.id });
    }
  }
  for(const scholar of godunovData?.scholars || []){
    for(const sec of scholar.sections || []){
      for(const item of sec.items || []){
        const parts=[scholar.author,scholar.biblio,sec.title,item.title,item.pages,item.text].filter(Boolean);
        const match=parts.find(x=>norm(x).includes(k));
        if(match){
          const ex=excerptFor(match,k);
          if(ex)hits.push({title:`Борис Годунов · ${scholar.author} · ${item.title}`,ex,href:'#godunov/'+item.id});
        }
      }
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

const lyricQuiz=[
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

const quiz = [...lyricQuiz, ...(godunovData?.quiz || [])];

function quizGroupFor(i){
  if(i < 4) return '0';
  if(i < 9) return '1';
  if(i < 14) return '2';
  if(i < 18) return '3';
  if(i < 24) return '4';
  return 'godunov';
}

let answers;try{answers=JSON.parse(localStorage.getItem('hrl.pushkin.quiz.v1')||'{}')}catch{answers={}}
let quizScope='all';
const target=$('#questions');
const filters=el('div',null,'picker');
const filterDefs=[
  ['all','Все вопросы'],
  ['0','Погасло…'],
  ['1','Простишь…'],
  ['2','К морю'],
  ['3','Ненастный день…'],
  ['4','Сопоставление'],
  ...(godunovData?.quiz?.length ? [['godunov','Борис Годунов']] : []),
];
function setQuizScope(scope){
  quizScope = filterDefs.some(([id]) => id === scope) ? scope : 'all';
  for(const item of filters.children){
    item.setAttribute('aria-pressed', String(item.dataset.scope === quizScope));
  }
  drawQuiz();
}
filterDefs.forEach(([id,label])=>{
  const b=el('button',label,'fbtn');
  b.type='button';
  b.dataset.scope=id;
  b.setAttribute('aria-pressed',String(id===quizScope));
  b.onclick=()=>setQuizScope(id);
  filters.append(b);
});
target.before(filters);

function drawQuiz(){
  target.replaceChildren();
  quiz.forEach((q,i)=>{
    if(quizScope!=='all' && quizScope!==quizGroupFor(i)) return;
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
    if(quizGroupFor(Number(k))===quizScope)delete answers[k];
  });
  try{localStorage.setItem('hrl.pushkin.quiz.v1',JSON.stringify(answers))}catch{}
  drawQuiz();
};
drawQuiz();

let lastPanel = null;
function applyHash(isInitial){
  const parts=location.hash.slice(1).split('/');
  const name=parts[0]||'poems';
  const sub=parts[1]||'';
  const panels=['poems','theses','godunov','quiz'];
  const current=panels.includes(name)?name:'poems';
  for(const id of panels)$('#'+id).hidden=id!==current;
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
  }else if(current==='godunov'){
    bgTargetItem='';
    const sub2=parts[2]||'';
    const scholarIds=(godunovData?.scholars||[]).map(s=>s.id);
    if(['overview','characters','scholars','themes','compare','seminar'].includes(sub)){
      bgView=sub;
      if(sub!=='scholars')bgScholar='all';
      if(sub==='characters' && sub2){
        bgCharSelected=decodeURIComponent(sub2);
        const lvl=bgCastLevel(bgCharSelected);
        if(lvl>bgCharLevel)bgCharLevel=lvl;
      }
    }else if(scholarIds.includes(sub)){
      bgView='scholars';
      bgScholar=sub;
    }else if(/^(karpov|rassadin|gukovsky|khalizev)-\d+$/.test(sub)){
      bgView='scholars';
      bgScholar=sub.split('-')[0];
      bgTargetItem=sub;
    }else if(!sub){
      bgView='overview';
    }
    renderGodunov();
    if(bgTargetItem){
      requestAnimationFrame(()=>{
        const elTarget=document.getElementById('bg-item-'+bgTargetItem);
        if(elTarget)elTarget.scrollIntoView({block:'start'});
      });
    }else if(!isInitial && lastPanel!==current){
      window.scrollTo({top:0});
    }
  }else if(current==='quiz'){
    if(sub)setQuizScope(sub);
    if(!isInitial && lastPanel!==current){
      window.scrollTo({top:0});
    }
  }
  lastPanel=current;
}
window.addEventListener('hashchange',()=>applyHash(false));
applyHash(true);
})();

