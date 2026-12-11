(() => {
  'use strict';
  const game = globalThis.MerryGame;
  const main = document.getElementById('content');
  const nav = document.getElementById('nav');
  const status = document.getElementById('status');
  const offline = document.documentElement.dataset?.runtime !== 'server';
  const portraits = /* PORTRAITS */ {};
  const offlineQuotes = /* OFFLINE_QUOTES_START */ [] /* OFFLINE_QUOTES_END */;
  const warmerPortraits = new Set(['barbara','duda','gleyciane','lorena']);
  const storeKey = 'merry-off-novo-v1';
  const sessionKey = storeKey+'-login';
  let state, busy = false, revision = 0, toastTimer, memory = game.create(), storageError = false;
  let awardReveal, awardTimer;
  let completedStep = '', stepTimer;
  let session = '';
  try { session = sessionStorage.getItem(sessionKey) || localStorage.getItem(sessionKey) || ''; } catch {}
  const e = value => String(value ?? '').replace(/[&<>"']/g,ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const person = id => state?.players.find(p => p.id === id);
  const route = () => location.hash.slice(1) || 'inicio';
  const link = (page,text,classes='') => `<a class="button ${classes}" href="#${page}">${text}</a>`;
  const button = (text,action,value='',classes='') => `<button class="button ${classes}" type="button" data-act="${action}" data-value="${e(value)}">${text}</button>`;
  const submit = text => `<button class="button primary" type="submit">${text}</button>`;
  const panel = (title,body) => `<section class="panel"><h2>${title}</h2>${body}</section>`;
  const row = (label,body) => `<label>${label}${body}</label>`;
  const input = (name,label,value='',limit=160,type='text') => row(label,`<input name="${name}" type="${type}" value="${e(value)}" maxlength="${limit}" required>`);
  const area = (name,label,value='',limit=400) => row(label,`<textarea name="${name}" rows="3" maxlength="${limit}" required>${e(value)}</textarea>`);
  const option = (value,label,selected='') => `<option value="${e(value)}"${selected === value ? ' selected' : ''}>${e(label)}</option>`;
  const select = (name,label,options) => row(label,`<select name="${name}" required>${options}</select>`);
  const people = (selected='',exclude='') => option('','Escolha alguém',selected)+state.players.filter(p => p.id !== exclude).map(p => option(p.id,p.name,selected)).join('');
  const hidden = (name,value) => `<input type="hidden" name="${name}" value="${e(value)}">`;
  const form = (action,fields,text) => `<form data-form="${action}">${fields}${submit(text)}</form>`;
  const notes = (items,empty='Nada liberado por enquanto.') => items.length ? `<ul class="notes">${items.map(t => `<li>${e(t)}</li>`).join('')}</ul>` : `<p class="muted">${e(empty)}</p>`;
  const receivedMail = items => notes(items,'Seus recados aparecem aqui quando a organização liberar.');
  const mailProgress = () => `Você enviou ${state.mine.mailSent.length} de ${state.players.length-1} recados.`;
  const quoteCount = () => `${state.quoteCount} ${state.quoteCount === 1 ? 'frase no jogo' : 'frases no jogo'}`;
  const heading = (title,copy='') => `<header class="page-head"><h1>${title}</h1>${copy ? `<p>${copy}</p>` : ''}</header>`;
  const cards = content => `<div class="grid">${content}</div>`;
  const portraitImage = (src, alt, className='') => `<img class="${className}" src="${e(src)}" alt="${e(alt)}" width="640" height="700" decoding="async">`;
  function portrait(p, alt='') {
    const source = portraits[p.id];
    if (!source) return `<span aria-hidden="true">${e(p.icon)}</span>`;
    if (p.id === 'alyce' || !portraits.moldura) return portraitImage(source,alt,'portrait-subject');
    const tone = p.id === 'victor' ? '' : warmerPortraits.has(p.id) ? 'tone-warmer' : 'tone-soft';
    return `<span class="portrait-stack ${tone}">${portraitImage(source,alt,'portrait-subject')}${portraitImage(portraits.moldura,'','portrait-frame')}</span>`;
  }
  const avatar = (p,extra='') => `<span class="avatar ${extra}" style="--accent:${p.color}" aria-hidden="true">${portrait(p)}</span>`;
  const menus = [['missao','✧','Minha missão'],['bola','✶','Minha bola de Natal'],['identidade','❄','Identidade secreta'],['awards','♛','OFF Awards'],['arquivo','▤','Arquivo Confidencial'],['correio','✉','Correio Secreto'],['previsoes','☾','Previsões 2027'],['arvore','✶','Árvore Secreta'],['placar','★','Placar']];
  const ballColors = { 'azul royal':'#2447c9', azul:'#3668b5', dourado:'#e0b452', dourada:'#e0b452', vermelho:'#b74050', verde:'#43845d', rosa:'#c66c9c', roxo:'#825cc1', lilas:'#ad81cb', branco:'#d5d4cd', preto:'#59606e', amarelo:'#e0b452', prata:'#a9b6be' };
  const ballPaint = color => {
    const key = color?.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').trim();
    return Object.hasOwn(ballColors,key) ? ballColors[key] : '#d3a962';
  };
  const bauble = (color,symbol='✶') => `<span class="clue-bauble" style="--ball:${ballPaint(color)}" aria-hidden="true">${e(symbol)}</span>`;

  function tree(showRevealed=false) {
    const positions = [[50,26],[42,42],[58,42],[34,59],[50,57],[65,58],[27,77],[48,76],[71,76]];
    const ornaments = showRevealed ? state.tree : positions.map(() => null);
    return `<figure class="tree" aria-label="Árvore de Natal"><span class="tree-star">✦</span><div class="pine"></div><div class="trunk"></div>${ornaments.map((p,i) => {
      const [left,top] = positions[i];
      return p ? `<span class="ornament" title="${e(p.name)}" style="left:${left}%;top:${top}%;--accent:${p.ballColor ? ballPaint(p.ballColor) : p.color}">${portrait(p,p.name)}</span>` : `<i class="light" style="left:${left}%;top:${top}%"></i>`;
    }).join('')}</figure>`;
  }
  function home() {
    const p = person(state.you?.id);
    let call = link('entrar','Entrar na central','primary');
    if (p) {
      const missionLink = link('missao','Minha missão');
      if (state.you.host) call = link('missao','Minha missão','primary')+link('apresentacao','Modo apresentação');
      else if (state.phase === 'prep') call = link('preparacao','Ver o passo a passo','primary')+missionLink;
      else if (state.phase === 'live') call = link('aovivo','Acompanhar a noite','primary')+missionLink;
      else call = link('revisao','Rever a noite','primary')+missionLink;
    }
    const cast = state.players.map(p => `<figure class="cast-card">
      <div class="cast-portrait" style="--accent:${p.color}">${portrait(p)}</div>
      <figcaption>${e(p.name)}</figcaption>
    </figure>`).join('');
    return `<section class="hero"><div><span class="kicker">O Natal do OFF · 2026</span><h1>Merry <em>OFF</em><br>Christmas</h1><p>Uma noite de missões infiltradas, brindes e histórias que só o OFF entende.</p><div class="actions">${call}</div></div>
      <section class="cast"><h2>O elenco do OFF</h2><div class="cast-list">${cast}</div></section></section>
      ${p && (state.you.host || state.phase === 'done') ? `<div class="profile-strip">${avatar(p)}<div><strong>${e(p.name)}</strong><p>${e(p.title)}</p></div></div>
      ${cards(menus.map(([page,icon,label]) => `<a class="tile" href="#${page}"><span class="tile-icon">${icon}</span><strong>${label}</strong></a>`).join(''))}` : ''}`;
  }
  function enter() {
    const mode = offline ? 'Os dados desta festa ficam neste navegador. Troque de perfil para jogar no mesmo computador.' : 'Use o código pessoal que você recebeu da organização.';
    if (!state.initialized) return heading('Preparar a festa',mode)+panel('Ativar organização',form('setup',input('pin','Crie a senha da Alyce','','80','password'),'Ativar central'));
    return heading('Entrada do OFF',mode)+cards(
      panel('Tenho um convite',form('join',input('code','Código individual','',32),'Abrir meu perfil'))+
      panel('Sou da organização',form('hostLogin',input('pin','Senha da Alyce','',80,'password'),'Abrir organização')));
  }
  function preparationSteps(snapshot) {
    const mine = snapshot.mine;
    return [
      { page:'bola', action:'ball', title:'Montar minha bola', copy:'Responda sobre sua cor, seu hobby e o que tem a sua cara.', done:!!mine.ball },
      { page:'awards', action:'vote', title:'Votar no OFF Awards', copy:'Escolha quem combina com cada categoria aberta.', done:snapshot.categories.every(c => c.revealed || mine.ballots[c.id]) },
      { page:'identidade', action:'identity', title:'Identidade secreta', copy:'Escreva duas verdades e uma mentira e marque a falsa.', done:!!mine.identity },
      { page:'correio', action:'mailAll', title:'Correio Secreto', copy:`Mande um recado anônimo pra cada uma das outras ${snapshot.players.length-1} pessoas.`, done:mine.mailSent.length === snapshot.players.length-1 },
      { page:'previsoes', action:'prediction', title:'Previsões para 2027', copy:'Escreva uma previsão para o próximo ano do OFF. Ela será anônima e aparecerá no encerramento.', done:!!mine.prediction },
    ];
  }
  function preparation() {
    const steps = preparationSteps(state);
    const next = steps.find(step => !step.done);
    const done = steps.filter(step => step.done).length;
    return heading('Antes do dia 22','Faça as cinco etapas pra deixar tudo pronto pra festa.')+`<section class="prep-overview">
      <div class="prep-start"><p class="prep-progress">${done} de ${steps.length} etapas concluídas</p>
      ${next ? link(next.page,done ? 'Continuar questionário' : 'Iniciar questionário','primary') : '<p class="prep-signoff">Nos vemos dia 22 com os resultados! 🎄</p>'}</div>
      <ol class="prep-steps">${steps.map(step => `<li class="panel${step.done ? ' prep-done' : ''}${step === next ? ' prep-next' : ''}">
        <div><h2>${step.title}</h2><p>${step.copy}</p></div><div>${step.done ? `<small>Concluída ✓</small>${link(step.page,'Rever','small')}` : `<small>${step === next ? 'Próxima etapa' : 'Pendente'}</small>`}</div></li>`).join('')}</ol>
      <section class="panel mission-preview">${missionTeaser()}${link('missao','Abrir meu envelope')}</section></section>`;
  }
  function missionTeaser() {
    return `<div class="mission-teaser"><span aria-hidden="true">✉</span><div><strong>${state.missionOpen ? 'Seu envelope secreto' : 'Seu envelope abre no dia 22'}</strong><p>${state.missionOpen ? 'Guarde sua missão em segredo durante o rolê.' : 'No dia da festa, você descobre a sua missão.'}</p></div></div>`;
  }
  function mission() {
    const own = state.mine.mission;
    if (!state.missionOpen) return heading('Minha missão')+panel('Envelope fechado',missionTeaser());
    return heading('Minha missão','O envelope é pessoal. Na apresentação, o grupo tenta descobrir quem recebeu cada missão.')+
      cards(panel(own ? e(own[0]) : 'Envelope fechado',`<p>${own ? e(own[1]) : 'Sua missão aparece depois do sorteio.'}</p>`)+
      panel('Amigo Doce',`<p>${state.mine.sweet ? 'Presente marcado como comprado.' : 'Lembrete de comprar o presente do Amigo Doce.'}</p>${button(state.mine.sweet ? 'Desmarcar compra' : 'Já comprei','sweet')}`));
  }
  function ball() {
    const own = state.mine.ball;
    let body = `${bauble(own?.color)}<p>${own ? `Sua pista está guardada. <strong>${e(own.clue)}</strong>` : 'Sua bola aparece aqui quando você enviar suas respostas.'}</p>`;
    if (state.phase === 'prep' && !state.mine.ballLocked) body = form('ball',
      input('color','Qual é sua cor favorita?',own?.color,60)+
      input('hobby','O que você mais gosta de fazer no tempo livre?',own?.hobby)+
      input('occupation','Qual é sua profissão ou o que você estuda?',own?.occupation)+
      input('love','Qual é uma coisa que você ama muito?',own?.love)+
      input('clue','Qual mania ou bordão o OFF reconheceria?',own?.clue)+
      row('Quer algum detalhe especial na sua bola? (opcional)',`<input name="extra" value="${e(own?.extra)}" maxlength="160">`),
      own ? 'Atualizar minha bola' : 'Guardar minha bola');
    return heading('Montar minha bola','Suas respostas vão inspirar a decoração. Sua mania ou bordão vira uma pista no telão.')+panel('Minha bola de Natal',body);
  }
  function identity() {
    const q = state.mine.identity;
    const p = person(state.you.id);
    const profile = `<figure class="identity-card"><div class="cast-portrait" style="--accent:${p.color}">${portrait(p)}</div>
      <figcaption><strong>${e(p.name)}</strong><small>${e(p.title)}</small></figcaption></figure>`;
    const details = q ? '<p>Seu questionário está guardado.</p>' : '<p>O questionário fica disponível durante a preparação.</p>';
    const locked = state.phase !== 'prep' || state.mine.identityLocked;
    return heading('Identidade secreta','Escreva duas verdades e uma mentira sobre você. A organização revela a resposta no telão.')+
      `<div class="identity-layout">${profile}${panel(q ? 'Minha identidade' : 'Meu questionário',locked ? details : form('identity',
        ['Primeira','Segunda','Terceira'].map((label,i) => input(['first','second','third'][i],label+' afirmação',q?.facts[i])).join('')+
        select('lie','Qual delas é mentira?',option('','Escolha a posição',q?.lie)+['Primeira','Segunda','Terceira'].map((s,i) => option(String(i),s,q?.lie)).join('')),
        'Guardar identidade'))}</div>`;
  }
  function awards() {
    const voting = state.phase === 'prep';
    const open = state.categories.filter(category => !category.revealed);
    const voted = open.filter(category => state.mine.ballots[category.id]).length;
    const progress = `Você votou em ${voted} de ${open.length} categorias abertas. Os resultados saem na apresentação.`;
    return heading('OFF Awards',voting ? progress : 'Votação encerrada.')+
      cards(state.categories.map(({ id,title,description,revealed }) => {
        const cast = state.mine.ballots[id];
        const notes = description ? `<p>${e(description)}</p>` : '';
        return panel(e(title),notes+(voting && !revealed
          ? form('vote',hidden('id',id)+select('choice','Meu voto',people(cast)),cast ? 'Atualizar voto' : 'Votar')
          : `<p>${revealed ? 'Resultado já revelado.' : cast ? 'Voto registrado.' : 'Categoria sem voto.'}</p>`));
      }).join(''));
  }
  const memories = () => state.memories.length ? state.memories.map(m => panel(e(m.title),`<p>${e(m.text)}</p>`)).join('') : '<p class="muted">As lembranças aparecem aqui quando a organização registrar.</p>';
  function archive() {
    return heading('Arquivo Confidencial')+cards(memories()+panel('Quem Mandou Isso?',`<p>${quoteCount()}. Cada autoria descoberta vale 20 pontos.</p>${link(state.you.host ? 'apresentacao' : 'aovivo',state.you.host ? 'Abrir apresentação' : 'Acompanhar a rodada')}`));
  }
  function mail() {
    const pending = state.players.filter(p => p.id !== state.you.id && !state.mine.mailSent.includes(p.id));
    const instructions = pending.length ? form('mailAll',pending.map(p => area('recado-'+p.id,`Recado para ${e(p.name)}`)).join(''),'Enviar recados')
      : '<p>Você já enviou um recado pra todo mundo. A organização vai liberar a entrega.</p>';
    return heading('Correio Secreto','Escreva um recado obrigatório para cada uma das outras pessoas. A organização decide quando os recados chegam, sempre de forma anônima.')+cards(
      panel('Meus envios',`<p>${mailProgress()}</p>${instructions}`)+
      panel('Meus recados',`<div id="received-mail" aria-live="polite">${receivedMail(state.mine.mail)}</div>`));
  }
  function predictions() {
    const own = state.mine.predictionPublished ? `<p>${e(state.mine.prediction)}</p><p class="muted">Previsão liberada pela organização.</p>`
      : form('prediction',area('text','Minha previsão',state.mine.prediction,300),state.mine.prediction ? 'Atualizar previsão' : 'Guardar previsão');
    return heading('Previsões para 2027','Cada pessoa precisa mandar uma previsão. Ela será revelada anonimamente no final da apresentação.')+cards(
      panel('O que vai acontecer no OFF?',own)+panel('Previsões anônimas reveladas',notes(state.predictions)));
  }
  const treePage = () => heading('Árvore Secreta')+panel('A árvore do OFF',state.tree.length ? tree(true)+`<p>${state.tree.map(p => e(p.name)).join(' · ')}</p>` : `<p>As bolas aparecem conforme os donos forem revelados.</p>${link('identidade','Preparar minha bola')}`);
  function score() {
    return state.scores.length ? `<ol class="score">${state.scores.map(p => `<li>${avatar(p,'mini')}<span>${e(p.name)}</span><strong>${p.points} pts</strong></li>`).join('')}</ol>` : '<p class="muted">O placar abre com a apresentação.</p>';
  }
  function organizer() {
    const admin = state.admin;
    return heading('Organização','Alyce · Merry OFF Christmas 2026')+
      `<div class="actions toolbar">${link('apresentacao','Modo apresentação','primary')}${state.phase === 'live' ? button('Voltar à preparação','reopenPrep') : ''}${state.phase === 'prep' ? link('preparacao','Ver passo a passo dos convidados') : ''}${state.phase === 'prep' && !admin.readiness.some(p => p.mission) ? button('Sortear as 9 missões','assign') : ''}</div>`+cards(
      panel('Convites individuais',`<ul class="invite-list">${admin.readiness.map(p => `<li>${avatar(person(p.id),'mini')}<div><strong>${e(person(p.id).name)}</strong><small>${p.joined ? 'Entrou' : 'Aguardando entrada'} · ${p.ball ? 'Bola pronta' : 'Bola pendente'}</small><small>${p.identity ? 'Identidade pronta' : 'Identidade pendente'} · ${p.mailSent}/${state.players.length-1} recados · ${p.prediction ? 'Previsão enviada' : 'Previsão pendente'}</small></div><code>${e(admin.codes[p.id])}</code>${button('Copiar','copy',admin.codes[p.id],'small')}</li>`).join('')}</ul>`)+
      ballResponses()+releasePanel('mail','Liberar recados')+releasePanel('prediction','Liberar previsões')+
      (state.phase === 'prep' ? panel('Adicionar lembrança',form('archive',hidden('kind','memory')+input('title','Título','',80)+area('text','Lembrança','','450'),'Guardar lembrança'))+
      panel('Quem Mandou Isso?',`<p>${quoteCount()}.</p>`+form('archive',hidden('kind','quote')+area('text','Nova frase','','450')+select('answer','Quem mandou?',people()),'Guardar frase')) : ''));
  }
  function ballResponses() {
    const responses = state.admin.balls.map(ball => {
      const name = person(ball.id).name;
      const fields = [['Cor favorita',ball.color],['Hobby',ball.hobby],['Profissão ou estudo',ball.occupation],
        ['O que ama',ball.love],['Mania ou bordão',ball.clue],['Detalhe pedido',ball.extra]].filter(([,value]) => value);
      const text = [`Nome — ${name}`,...fields.map(([label,value]) => `${label} — ${value}`)].join('\n');
      return `<details><summary>${e(name)}</summary><dl class="ball-responses">${fields.map(([label,value]) => `<dt>${label}</dt><dd>${e(value)}</dd>`).join('')}</dl>${button('Copiar respostas','copyBall',text,'small')}</details>`;
    }).join('');
    return panel('Respostas das bolas',responses || '<p class="muted">As respostas aparecem aqui conforme o grupo enviar.</p>');
  }
  function releasePanel(kind,title) {
    const items = state.admin.notes.filter(note => note.kind === kind);
    const pending = items.filter(note => !note.published).length;
    const bulk = kind === 'mail' && pending ? button(`Liberar todos os recados (${pending})`,'publishMail','','primary') : '';
    const list = items.length ? `<ul class="notes">${items.map(item => `<li>${item.to ? `<small>Recado para ${e(person(item.to)?.name)}</small>` : ''}<p>${e(item.text)}</p>${item.published ? '<small>Liberado</small>' : button('Liberar','publish',item.id,'small')}</li>`).join('')}</ul>`
      : '<p class="muted">Aguardando os envios do grupo.</p>';
    const anonymity = kind === 'prediction' ? '<p class="muted">As previsões aparecem sem identificar quem enviou, inclusive para a organização.</p>' : '';
    return panel(title,anonymity+bulk+list);
  }
  function revelation(r) {
    const result = r.result;
    const revealed = r.kind === 'identity' ? person(r.revealedPerson)
      : ['ornament','quote'].includes(r.kind) ? person(result.answer) : null;
    const answer = r.kind === 'identity' ? r.choices[Number(result.answer)] : person(result.answer)?.name;
    const name = r.kind === 'identity' && revealed ? `<small>${e(revealed.name)}</small>` : '';
    return `<div class="answer-detail">${revealed ? avatar(revealed,'reveal-portrait') : ''}<div>${name}<strong>${e(answer)}</strong>${result.complete ? '<small>Missão cumprida · +100 pontos</small>' : ''}${result.correct.length ? `<small>+${result.points} para ${result.correct.map(id => e(person(id)?.name)).join(', ')}</small>` : ''}</div></div>`;
  }
  function awardResult(r) {
    const { winners } = r.result;
    if (!winners.length) return '<p class="answer" role="status">Sem votos nesta categoria.</p>';
    const transition = awardReveal?.id === r.id;
    if (transition && awardReveal.waiting) return `<div class="award-suspense" role="status">
      <span aria-hidden="true">✦</span><strong>E o prêmio vai para…</strong></div>`;
    const cards = winners.map(({ id,votes }) => {
      const p = person(id);
      return `<li class="award-winner"><figure><div class="cast-portrait" style="--accent:${p.color}">${portrait(p)}</div>
        <figcaption><strong>${e(p.name)}</strong><small>${votes} ${votes === 1 ? 'voto' : 'votos'}</small></figcaption></figure></li>`;
    }).join('');
    return `<div class="award-result${transition ? ' award-arrival' : ''}" role="status">
      ${winners.length > 1 ? '<p class="award-tie">Empate</p>' : ''}<ul class="award-winners" aria-label="Vencedores da categoria">${cards}</ul></div>`;
  }
  function spokenGuesses(r) {
    const selected = r.manualCorrect || [];
    const eligible = state.players.filter(p => p.id !== r.result.answer && p.id !== r.revealedPerson
      && (!r.result.correct.includes(p.id) || selected.includes(p.id)));
    if (!eligible.length) return '';
    const checks = eligible.map(p => `<label class="check"><input type="checkbox" name="correct" value="${e(p.id)}"${selected.includes(p.id) ? ' checked' : ''}> ${e(p.name)}</label>`).join('');
    return form('markCorrect',hidden('id',r.id)+`<fieldset class="spoken-guesses"><legend>Quem acertou em voz alta?</legend><div class="checks">${checks}</div></fieldset>`,'Guardar acertos');
  }
  function stageContent(r,host) {
    if (!r) return '<p>A organização ainda vai abrir a apresentação.</p>';
    if (r.kind === 'intro') return `<p>Quem recebeu cada missão?</p>${host && state.phase === 'prep' ? button('Começar a noite','start','','primary') : ''}`;
    if (r.kind === 'tree') return state.tree.length ? tree(true) : '<p>As bolas reveladas aparecem aqui.</p>';
    if (r.kind === 'archive') return cards(memories());
    if (r.kind === 'predictions') return `<p class="prompt">Previsões anônimas do OFF, sem identificar quem enviou.</p>${notes(state.predictions,'A organização ainda não liberou as previsões.')}`;
    if (r.kind === 'score') return host && state.phase === 'live' ? button('Encerrar e abrir revisão','finish','','primary') : '';
    const identityRound = r.kind === 'identity';
    const choiceList = identityRound
      ? `<ol class="choices">${r.choices.map(t => `<li>${e(t)}</li>`).join('')}</ol>` : '';
    const ball = r.kind === 'ornament' ? bauble(r.ballColor,r.symbol) : '';
    const prompt = r.kind === 'quote' ? `<blockquote class="quote-prompt"><p>${e(r.text)}</p></blockquote>`
      : ball+(r.text ? `<p class="prompt">${e(r.text)}</p>` : '');
    if (r.result && r.kind === 'award') return prompt+awardResult(r);
    if (r.result) return prompt+choiceList+`<div class="answer">${revelation(r)}</div>`+
      (host && state.phase === 'live' ? spokenGuesses(r) : '');
    if (state.phase !== 'live') return prompt+choiceList;
    if (host) {
      const complete = r.kind === 'mission' ? '<label class="check"><input type="checkbox" name="complete"> Missão cumprida (+100)</label>' : '';
      return prompt+choiceList+form('reveal',hidden('id',r.id)+complete,r.kind === 'award' ? 'Revelar resultado' : 'Revelar resposta');
    }
    if (r.kind === 'award') return prompt+'<p>Aguardando a revelação dos votos.</p>';
    if (!r.canGuess) return prompt+choiceList+'<p>Esta rodada é sua. Aguarde a revelação.</p>';
    const options = identityRound ? option('','Escolha a mentira',r.pick)+r.choices.map((t,i) => option(String(i),t,r.pick)).join('') : people(r.pick,state.you.id);
    return prompt+choiceList+form('guess',hidden('id',r.id)+select('choice','Meu palpite',options),r.pick ? 'Atualizar palpite' : 'Enviar palpite');
  }
  function stage(host) {
    const r = state.current;
    const nth = r ? `<span class="kicker">${state.index+1} / ${state.total}</span>` : '';
    return `<section class="stage"><div class="stage-top">${host ? `${link('organizacao','Organização')}${state.phase === 'live' ? button('Encerrar e abrir revisão','finish') : ''}${button('Tela cheia','fullscreen')}` : ''}</div>
    <div class="stage-grid"><section class="round">${nth}<h1>${e(r?.title || 'A apresentação')}</h1>${stageContent(r,host)}</section>${panel('Placar',score())}</div>
    ${host ? `<footer class="stage-footer"><div class="actions">${button('← Anterior','step',-1)}${button('Próximo →','step',1,'primary')}</div>
      <label>Ir para o slide<select id="jump">${state.admin.slides.map((s,i) => option(String(i),(i+1)+' · '+s.title,String(state.index))).join('')}</select></label></footer>` : ''}</section>`;
  }
  function review() {
    const groups = [['mission','Missões secretas'],['identity','Identidade secreta'],['quote','Quem Mandou Isso?'],['award','OFF Awards'],['ornament','De quem é essa bola?']];
    const rounds = groups.map(([kind,title]) => {
      const items = state.review.filter(round => round.kind === kind);
      if (!items.length) return '';
      const rows = items.map(round => {
        const result = round.result;
        let answer = person(result.answer)?.name || '';
        if (kind === 'identity') answer = `${person(round.revealedPerson)?.name || ''} · Mentira: ${round.choices[Number(result.answer)]}`;
        if (kind === 'award') answer = result.winners.map(({ id,votes }) => `${person(id)?.name} (${votes})`).join(', ') || 'Sem votos';
        return `<li><p>${e(kind === 'quote' || kind === 'ornament' ? round.text : round.title)}</p><strong>${e(answer)}</strong></li>`;
      }).join('');
      return `<details class="panel review-group"><summary>${title}</summary><ol class="review-list">${rows}</ol></details>`;
    }).join('');
    const treeReview = state.tree.length ? panel('A árvore do OFF',tree(true)) : '';
    return heading('Rever a noite','As brincadeiras e os resultados que foram revelados no telão.')+`<div class="review-sections">${rounds}${treeReview}${cards(
      panel('Placar final',score())+panel('Previsões anônimas para 2027',notes(state.predictions))+memories())}</div>`;
  }
  const pages = { inicio:home, entrar:enter, preparacao:preparation, bola:ball, missao:mission, identidade:identity, awards, arquivo:archive, correio:mail, previsoes:predictions, revisao:review,
    arvore:treePage, placar:() => heading('Placar')+panel('Pontos da noite',score()), organizacao:organizer, apresentacao:() => stage(true), aovivo:() => stage(false) };

  function render() {
    if (!state) return;
    let current = Object.hasOwn(pages,route()) ? route() : 'inicio';
    if (!state.you && !['inicio','entrar'].includes(current)) current = 'entrar';
    if (current === 'preparacao' && state.phase !== 'prep') current = state.phase === 'done' ? 'revisao' : state.you.host ? 'apresentacao' : 'aovivo';
    if (current === 'revisao' && state.phase !== 'done') current = state.phase === 'prep' ? 'preparacao' : 'aovivo';
    if (!state.you?.host && ['organizacao','apresentacao'].includes(current)) current = state.you ? 'aovivo' : 'entrar';
    if (state.you && !state.you.host && state.phase !== 'done' && ['arquivo','arvore','placar'].includes(current)) current = state.phase === 'prep' ? 'preparacao' : 'aovivo';
    if (state.you && !state.you.host && current === 'aovivo' && state.phase !== 'live') current = state.phase === 'done' ? 'revisao' : 'preparacao';
    const steps = state.you && state.phase === 'prep' ? preparationSteps(state) : [];
    const next = steps.findIndex(step => !step.done);
    let index = steps.findIndex(step => step.page === current);
    if (!state.you?.host && next >= 0 && index > next) {
      index = next;
      current = steps[index].page;
      if (route() !== current) location.hash = '#'+current;
    }
    document.body.classList.toggle('presentation',current === 'apresentacao');
    const p = person(state.you?.id);
    const guestLink = state.phase === 'prep' ? link('preparacao','Passo a passo') : state.phase === 'live' ? link('aovivo','Ao vivo') : link('revisao','Rever a noite');
    nav.innerHTML = p ? link('inicio','Central')+(state.you.host ? link('organizacao','Organização') : guestLink)+
      button('Trocar perfil','logout') : link('entrar','Entrar');
    const progress = index < 0 ? '' : `<div class="step-progress">${link('preparacao','Ver etapas','small')}<span>Etapa ${index+1} de ${steps.length}</span></div>`;
    const celebration = completedStep === current ? `<p class="step-celebration" role="status"><span aria-hidden="true">✓</span> Etapa concluída!</p>` : '';
    main.innerHTML = (storageError ? '<p class="storage-warning">O navegador bloqueou a gravação local. Nesta aba, os dados duram até você fechar a página.</p>' : '')+progress+celebration+pages[current]();
  }
  function notify(text) {
    status.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { status.textContent = ''; },4800);
  }
  function readOffline() {
    try {
      const saved = localStorage.getItem(storeKey);
      return game.prepare(saved ? JSON.parse(saved) : memory,offlineQuotes);
    }
    catch { storageError = true; return game.prepare(memory,offlineQuotes); }
  }
  async function request(input) {
    if (offline) {
      const s = readOffline();
      const result = input ? game.act(s,session,input) : {};
      if (input) {
        memory = s;
        try { localStorage.setItem(storeKey,JSON.stringify(s)); } catch { storageError = true; }
      }
      return { ...result, state:game.view(s,result.session ?? session) };
    }
    const headers = session ? { authorization:'Bearer '+session } : {};
    if (input) headers['content-type'] = 'application/json';
    const response = await fetch('/api',{ method:input ? 'POST' : 'GET', headers, ...(input ? { body:JSON.stringify(input) } : {}) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'A central está indisponível.');
    return result;
  }
  function showState(next) {
    const before = state?.current;
    const round = next.current;
    if (awardReveal && awardReveal.id !== round?.id) {
      clearTimeout(awardTimer);
      awardReveal = null;
    }
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (!reduceMotion && round?.kind === 'award' && round.id === before?.id && !before.result &&
        round.result?.winners.length && ['apresentacao','aovivo'].includes(route())) {
      awardReveal = { id:round.id, waiting:true };
      awardTimer = setTimeout(() => {
        awardReveal.waiting = false;
        render();
        awardReveal = null;
      },1800);
    }
    if (next.you && !next.you.host && state && state.phase !== next.phase) {
      if (next.phase === 'done') location.hash = '#revisao';
      if (next.phase === 'prep') location.hash = '#preparacao';
    }
    state = next;
    render();
  }
  function celebrateStep(action,next) {
    if (state?.phase !== 'prep' || next.phase !== 'prep' || !state.mine || !next.mine) return false;
    const before = preparationSteps(state).find(step => step.action === action);
    const after = preparationSteps(next).find(step => step.action === action);
    if (!before || route() !== before.page || before.done || !after?.done) return false;
    completedStep = after.page;
    clearTimeout(stepTimer);
    stepTimer = setTimeout(() => {
      if (state.phase === 'prep' && route() === completedStep) location.hash = '#'+(preparationSteps(state).find(step => !step.done)?.page || 'preparacao');
      completedStep = '';
    },1050);
    return true;
  }
  async function refresh() {
    if (busy) return;
    const version = revision;
    try {
      const old = state;
      const { state:next } = await request();
      if (busy || revision !== version) return;
      if (JSON.stringify(old) === JSON.stringify(next)) return;
      if (old && main.contains(document.activeElement) && document.activeElement.matches('input,textarea,select,button') &&
           old.current?.id === next.current?.id && old.phase === next.phase && !['apresentacao','aovivo','placar'].includes(route())) {
        const inbox = route() === 'correio' && document.getElementById('received-mail');
        if (inbox && next.mine && old.mine.mail.length !== next.mine.mail.length) {
          inbox.innerHTML = receivedMail(next.mine.mail);
          old.mine.mail = next.mine.mail;
        }
        return;
      }
      showState(next);
    } catch (error) { if (!state) { main.innerHTML = panel('Central indisponível',`<p>${e(error.message)}</p>${button('Tentar de novo','refresh')}`); } }
  }
  async function send(action,data={}) {
    if (busy) return;
    busy = true;
    revision++;
    try {
      const result = await request({ action,...data });
      if (typeof result.session === 'string') {
        session = result.session;
        try { sessionStorage.setItem(sessionKey,session); localStorage.setItem(sessionKey,session); } catch {}
        const player = result.state.you;
        if (!player) location.hash = '#entrar';
        else if (player.host) location.hash = '#organizacao';
        else location.hash = result.state.phase === 'prep' ? '#preparacao' : result.state.phase === 'done' ? '#revisao' : '#aovivo';
      }
      if (action === 'finish') location.hash = '#revisao';
      const celebrated = celebrateStep(action,result.state);
      showState(result.state);
      if (!celebrated && !['slide','start','finish','logout','reveal'].includes(action)) notify('Salvo.');
    } catch (error) { notify(error.message); }
    finally { busy = false; }
  }
  function step(delta) {
    if (!state?.you?.host) return;
    const index = state.index+delta;
    if (index >= 0 && index < state.total) send('slide',{index});
  }
  document.addEventListener('submit',event => {
    const f = event.target.closest('form[data-form]');
    if (!f) return;
    event.preventDefault();
    const values = new FormData(f);
    const fields = Object.fromEntries(values);
    if (f.dataset.form === 'markCorrect') fields.correct = values.getAll('correct');
    send(f.dataset.form,fields);
  });
  document.addEventListener('click',async event => {
    const b = event.target.closest('[data-act]');
    if (!b) return;
    const { act,value } = b.dataset;
    if (act === 'step') step(Number(value));
    else if (act === 'refresh') refresh();
    else if (act === 'fullscreen') {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch { notify('Use F11 para abrir em tela cheia.'); }
    } else if (act === 'copy' || act === 'copyBall') {
      try { await navigator.clipboard.writeText(value); notify(act === 'copyBall' ? 'Respostas copiadas.' : 'Convite copiado.'); }
      catch { notify(act === 'copyBall' ? 'Selecione as respostas e copie com Ctrl+C.' : 'Selecione o código ao lado e copie com Ctrl+C.'); }
    } else send(act,value ? {id:value} : {});
  });
  document.addEventListener('change',event => {
    if (event.target.id === 'jump') send('slide',{index:Number(event.target.value)});
  });
  window.addEventListener('keydown',event => {
    if (route() !== 'apresentacao' || !state?.you?.host || event.repeat || event.target.closest?.('input,textarea,select')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  window.addEventListener('hashchange',render);
  window.addEventListener('storage',event => { if (event.key === storeKey) refresh(); });
  setInterval(refresh,2400);
  refresh();
})();
