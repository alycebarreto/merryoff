(() => {
  'use strict';
  const game = globalThis.MerryGame;
  const offline = document.documentElement.dataset?.runtime !== 'server';
  const demoMode = new URLSearchParams(location.search).get('demo') === '1';
  const portraits = /* PORTRAITS */ {};
  const offlineQuotes = /* OFFLINE_QUOTES_START */ [] /* OFFLINE_QUOTES_END */;
  const warmerPortraits = new Set(['barbara','duda','gleyciane','lorena']);
  const storeKey = 'merry-off-novo-v1';
  const sessionKey = storeKey+'-login';
  let state, busy = false, revision = 0, toastTimer, memory = game.create(), storageError = false;
  let notice = '';
  let awardReveal, awardTimer;
  let completedStep = '', stepTimer;
  let countdownTimer = null;
  const eventStart = Date.parse('2026-12-22T22:00:00-03:00');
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
  const receivedMail = (items,empty='Seus recados aparecem aqui quando a organização liberar.') => notes(items,empty);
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
  const menus = [['missao','✧','Minha missão'],['bola','✶','Minha bola de Natal'],['identidade','❄','Identidade secreta'],['awards','♛','OFF Awards'],['correio','✉','Correio Secreto'],['previsoes','☾','Previsões 2027'],['arvore','✶','Árvore Secreta'],['placar','★','Placar']];
  const ballColors = { 'azul royal':'#2447c9', azul:'#3668b5', dourado:'#e0b452', dourada:'#e0b452', vermelho:'#b74050', verde:'#43845d', rosa:'#c66c9c', roxo:'#825cc1', lilas:'#ad81cb', branco:'#d5d4cd', preto:'#59606e', amarelo:'#e0b452', prata:'#a9b6be' };
  const ballPaint = color => {
    const key = color?.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').trim();
    return Object.hasOwn(ballColors,key) ? ballColors[key] : '#d3a962';
  };
  const bauble = (color,symbol='✶') => `<span class="clue-bauble" style="--ball:${ballPaint(color)}" aria-hidden="true">${e(symbol)}</span>`;
  async function compactBallImage(file) {
    if (file?.type !== 'image/png') throw new Error('Escolha uma imagem PNG.');
    if (file.size > 15*1024*1024) throw new Error('A imagem original precisa ter menos de 15 MB.');
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d',{ alpha:true });
    let edge = 720, quality = .82;
    while (edge >= 300) {
      const scale = Math.min(1,edge/Math.max(bitmap.width,bitmap.height));
      canvas.width = Math.max(1,Math.round(bitmap.width*scale));
      canvas.height = Math.max(1,Math.round(bitmap.height*scale));
      context.clearRect(0,0,canvas.width,canvas.height);
      context.drawImage(bitmap,0,0,canvas.width,canvas.height);
      // Preserve the transparent alpha channel from the original PNG during WebP optimization.
      const data = canvas.toDataURL('image/webp',quality);
      if (data.length <= 76000 && /^data:image\/(?:webp|jpeg|png);base64,/.test(data)) {
        bitmap.close();
        return data;
      }
      if (quality > .52) quality -= .1;
      else { edge = Math.floor(edge*.8); quality = .82; }
    }
    bitmap.close();
    throw new Error('Não consegui reduzir essa imagem o suficiente. Tente uma versão menor.');
  }

  function updateCountdown() {
    const root = document.getElementById('event-countdown');
    if (!root) { clearInterval(countdownTimer); countdownTimer = null; return; }
    const remaining = Math.max(0,eventStart-Date.now());
    const seconds = Math.ceil(remaining/1000);
    const parts = [Math.floor(seconds/86400),Math.floor(seconds%86400/3600),Math.floor(seconds%3600/60),seconds%60];
    root.querySelectorAll('[data-time-unit]').forEach((part,index) => { part.textContent = String(parts[index]).padStart(2,'0'); });
    if (remaining === 0) {
      root.querySelector('.countdown-grid').hidden = true;
      root.querySelector('.countdown-title').hidden = true;
      root.querySelector('[data-countdown-message]').textContent = 'Chegou a hora! Vamos começar as dinâmicas.';
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  function countdown() {
    return `<div class="event-countdown" id="event-countdown" aria-label="Contagem regressiva até 22 de dezembro às 22 horas"><p class="countdown-title">Falta para a confra de hoje às 22h</p><div class="countdown-grid" aria-live="off"><span><strong data-time-unit>--</strong><small>dias</small></span><span><strong data-time-unit>--</strong><small>horas</small></span><span><strong data-time-unit>--</strong><small>min</small></span><span><strong data-time-unit>--</strong><small>seg</small></span></div><p class="countdown-message" data-countdown-message>22 de dezembro às 22h · horário de Fortaleza</p></div>`;
  }

  function syncCountdown() {
    if (!document.getElementById('event-countdown')) { clearInterval(countdownTimer); countdownTimer = null; return; }
    clearInterval(countdownTimer);
    countdownTimer = setInterval(updateCountdown,1000);
    updateCountdown();
  }

  function tree(showRevealed=false) {
    const positions = [[50,26],[42,42],[58,42],[34,59],[50,57],[65,58],[27,77],[48,76],[71,76]];
    const ornaments = positions.map((_,i) => showRevealed ? state.tree[i] : null);
    return `<figure class="tree" aria-label="Árvore de Natal"><span class="tree-star" aria-hidden="true">★</span><div class="pine" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="trunk"></div>${ornaments.map((p,i) => {
      const [left,top] = positions[i];
      return p ? `<span class="ornament ball-picture" title="${e(p.name)}" style="left:${left}%;top:${top}%;--accent:${p.ballColor ? ballPaint(p.ballColor) : p.color}">${p.image ? `<img class="tree-ball-image" src="${e(p.image)}" alt="Bola de Natal de ${e(p.name)}">` : bauble(p.ballColor,p.symbol)}</span>` : `<i class="light" style="left:${left}%;top:${top}%"></i>`;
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
    const nightSummary = p && !state.you.host && state.phase === 'done'
      ? `<section class="panel mail-profile-callout" role="status"><h2>Seus recadinhos estão liberados!</h2><p>Confira suas mensagens no Correio Secreto e reveja os resultados da noite.</p><div class="actions">${link('correio','Ver meus recadinhos','primary')}${link('revisao','Visão geral da noite')}</div></section>`
      : '';
    return `<section class="hero"><div><span class="kicker">O Natal do OFF · 2026</span><h1>Merry <em>OFF</em><br>Christmas</h1><p>Uma noite de missões infiltradas, brindes e histórias que só o OFF entende.</p><div class="actions">${call}</div></div>
      <section class="cast"><h2>O elenco do OFF</h2><div class="cast-list">${cast}</div></section></section>${countdown()}
      ${p && (state.you.host || state.phase === 'done') ? `<div class="profile-strip">${avatar(p)}<div><strong>${e(p.name)}</strong><p>${e(p.title)}</p></div></div>
      ${nightSummary}${cards(menus.map(([page,icon,label]) => `<a class="tile" href="#${page}"><span class="tile-icon">${icon}</span><strong>${label}</strong></a>`).join(''))}` : ''}`;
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
      { page:'awards', action:'voteAll', title:'Votar no OFF Awards', copy:'Escolha uma pessoa em cada categoria e salve todos os votos de uma vez.', done:snapshot.categories.every(c => c.revealed || mine.ballots[c.id]) },
      { page:'identidade', action:'identity', title:'Identidade secreta', copy:'Escreva duas verdades e uma mentira e marque a falsa.', done:!!mine.identity },
      { page:'correio', action:'mailAll', title:'Correio Secreto', copy:`Mande um recado anônimo pra cada uma das outras ${snapshot.players.length-1} pessoas.`, done:mine.mailSent.length === snapshot.players.length-1 },
      { page:'previsoes', action:'prediction', title:'Previsões para 2027', copy:'Escreva uma previsão para o próximo ano do OFF. Ela será anônima e aparecerá no encerramento.', done:!!mine.prediction },
    ];
  }
  function preparation() {
    const steps = preparationSteps(state);
    const next = steps.find(step => !step.done);
    const done = steps.filter(step => step.done).length;
    return heading('Antes do dia 22','Faça as cinco etapas pra deixar tudo pronto pra festa.')+countdown()+`<section class="prep-overview">
      <div class="prep-start"><p class="prep-progress">${done} de ${steps.length} etapas concluídas</p>
      ${next ? link(next.page,done ? 'Continuar questionário' : 'Iniciar questionário','primary') : '<p class="prep-signoff">Nos vemos dia 22 com os resultados! 🎄</p>'}</div>
      <ol class="prep-steps">${steps.map(step => `<li class="panel${step.done ? ' prep-done' : ''}${step === next ? ' prep-next' : ''}">
        <div><h2>${step.title}</h2><p>${step.copy}</p></div><div>${step.done ? `<small>Concluída ✓</small>${link(step.page,'Rever','small')}` : `<small>${step === next ? 'Próxima etapa' : 'Pendente'}</small>`}</div></li>`).join('')}</ol>
      <section class="panel mission-preview">${missionTeaser()}${link('missao','Abrir meu envelope')}</section></section>`;
  }
  function missionTeaser() {
    return `<div class="mission-teaser"><span aria-hidden="true">✉</span><div><strong>${state.mine.mission ? 'Seu envelope secreto' : 'Aguardando o sorteio'}</strong><p>${state.mine.mission ? 'Guarde sua missão em segredo durante o rolê.' : 'Sua missão aparece aqui assim que a organização fizer o sorteio.'}</p></div></div>`;
  }
  function mission() {
    const own = state.mine.mission;
    if (!own) return heading('Minha missão')+countdown()+panel('Sorteio pendente',missionTeaser());
    return heading('Minha missão','O envelope é pessoal. Na apresentação, o grupo tenta descobrir quem recebeu cada missão.')+countdown()+
      cards(panel(e(own[0]),`<p>${e(own[1])}</p>`)+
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
    const progress = `Você votou em ${voted} de ${open.length} categorias. Escolha em todas e salve de uma vez; os resultados saem na apresentação.`;
    if (voting && open.length) {
      const ballot = open.map(({ id,title,description }) => {
        const notes = description ? `<p>${e(description)}</p>` : '';
        return panel(e(title),notes+select('vote-'+id,'Meu voto',people(state.mine.ballots[id])));
      }).join('');
      const closed = state.categories.filter(category => category.revealed).map(category => panel(e(category.title),'<p>Resultado já revelado.</p>')).join('');
      return heading('OFF Awards',progress)+`<form data-form="voteAll" class="awards-ballot">${cards(ballot)}<div class="awards-save">${submit('Salvar todos os votos')}</div></form>`+(closed ? cards(closed) : '');
    }
    return heading('OFF Awards',voting ? 'Não há categorias abertas para votar.' : 'Votação encerrada.')+
      cards(state.categories.map(({ id,title,description,revealed }) => {
        const cast = state.mine.ballots[id];
        const notes = description ? `<p>${e(description)}</p>` : '';
        return panel(e(title),notes+`<p>${revealed ? 'Resultado já revelado.' : cast ? 'Voto registrado.' : 'Categoria sem voto.'}</p>`);
      }).join(''));
  }
  function mail() {
    const pending = state.players.filter(p => p.id !== state.you.id && !state.mine.mailSent.includes(p.id));
    const released = state.mailReleased;
    const instructions = pending.length ? form('mailAll',pending.map(p => area('recado-'+p.id,`Recado para ${e(p.name)}`)).join(''),'Enviar recados')
      : released ? '<p>Seus envios foram concluídos. Os recadinhos já estão liberados para todas.</p>'
      : '<p>Você já enviou um recado pra todo mundo. A organização vai liberar a entrega no encerramento.</p>';
    return heading('Correio Secreto',released ? 'A apresentação terminou. Seus recadinhos estão liberados!' : 'Escreva um recado obrigatório para cada uma das outras pessoas. A organização libera a entrega no encerramento da apresentação, sempre de forma anônima.')+cards(
      panel('Meus envios',`<p>${mailProgress()}</p>${instructions}`)+
      panel(released ? 'Recadinhos recebidos' : 'Meus recados',`<div id="received-mail" aria-live="polite">${receivedMail(state.mine.mail,released ? 'Você ainda não recebeu recadinhos.' : 'Seus recados aparecem aqui quando a organização liberar.')}</div>`));
  }
  function predictions() {
    const own = state.mine.predictionPublished ? `<p>${e(state.mine.prediction)}</p><p class="muted">Previsão liberada pela organização.</p>`
      : form('prediction',area('text','Minha previsão',state.mine.prediction,300),state.mine.prediction ? 'Atualizar previsão' : 'Guardar previsão');
    return heading('Previsões para 2027','Cada pessoa precisa mandar uma previsão. Ela será revelada anonimamente no final da apresentação.')+
      `<section class="prediction-layout">${panel('O que vai acontecer no OFF?',own)}</section>`;
  }
  const treePage = () => heading('Árvore Secreta')+panel('A árvore do OFF',state.tree.length ? tree(true)+`<p>${state.tree.map(p => e(p.name)).join(' · ')}</p>` : `<p>As bolas aparecem conforme os donos forem revelados.</p>${link('identidade','Preparar minha bola')}`);
  function score() {
    return state.scores.length ? `<ol class="score">${state.scores.map(p => `<li>${avatar(p,'mini')}<span>${e(p.name)}</span><strong>${p.points} pts</strong></li>`).join('')}</ol>` : '<p class="muted">O placar abre com a apresentação.</p>';
  }
  function podium() {
    const medals = [{ position:1, medal:'🥇', place:'Ouro', className:'gold' },{ position:2, medal:'🥈', place:'Prata', className:'silver' },{ position:3, medal:'🥉', place:'Bronze', className:'bronze' }];
    const winners = medals.map(({ position,medal,place,className }) => {
      const player = state.scores[position-1];
      if (!player) return '';
      return `<li class="podium-place podium-${className}"><span class="podium-medal" aria-label="Medalha de ${place}">${medal}</span><div class="podium-photo" style="--accent:${player.color}">${portrait(player,player.name)}</div><strong>${e(player.name)}</strong><span class="podium-points">${player.points} pontos</span><div class="podium-step"><span>${position}º lugar · ${place}</span></div></li>`;
    }).join('');
    const rest = state.scores.slice(3).map((player,index) => `<li><span>${index+4}º</span>${avatar(player,'mini')}<strong>${e(player.name)}</strong><span>${player.points} pts</span></li>`).join('');
    return `<section class="final-score"><p class="podium-kicker">MERRY OFF AWARDS · PLACAR FINAL</p><ol class="podium" aria-label="Pódio com medalhas">${winners}</ol>${rest ? `<section class="ranking-rest"><h2>Classificação</h2><ol start="4">${rest}</ol></section>` : ''}</section>`;
  }
  function organizer() {
    const admin = state.admin;
    const pending = admin.readiness.filter(p => p.pending.length);
    const pendingPanel = panel('Respostas pendentes',pending.length
      ? `<p>${pending.length} de ${admin.readiness.length} pessoas ainda têm etapas para concluir.</p><ul class="pending-list">${pending.map(p => `<li><strong>${e(person(p.id).name)}</strong><div>${p.pending.map(item => `<span>${e(item)}</span>`).join('')}</div></li>`).join('')}</ul>`
      : '<p>Todas responderam às etapas de preparação. 🎄</p>');
    return heading('Organização','Alyce · Merry OFF Christmas 2026')+
      `<div class="actions toolbar">${link('apresentacao','Modo apresentação','primary')}${state.phase === 'live' ? button('Voltar à preparação','reopenPrep') : ''}${state.phase === 'prep' ? link('preparacao','Ver passo a passo dos convidados') : ''}${state.phase === 'prep' && !admin.readiness.some(p => p.mission) ? button('Sortear as 9 missões','assign') : ''}</div>`+cards(
      pendingPanel+panel('Convites individuais',`${admin.canResetResponses ? '<p class="muted">“Resetar respostas” apaga as respostas e envios da pessoa. A arte da bola, a missão e os recados recebidos ficam.</p>' : '<p class="muted">O reset fica disponível na preparação, antes de qualquer revelação.</p>'}<ul class="invite-list">${admin.readiness.map(p => `<li>${avatar(person(p.id),'mini')}<div><strong>${e(person(p.id).name)}</strong><small>${p.joined ? 'Entrou' : 'Aguardando entrada'} · ${p.ball ? 'Bola pronta' : 'Bola pendente'}</small><small>${p.identity ? 'Identidade pronta' : 'Identidade pendente'} · ${p.mailSent}/${state.players.length-1} recados · ${p.prediction ? 'Previsão enviada' : 'Previsão pendente'}</small><small>${p.awardVoteTotal ? `OFF Awards ${p.awardVotes}/${p.awardVoteTotal} votos` : 'Votação do OFF Awards encerrada'}</small>${admin.canResetResponses && p.mailSent ? button('Zerar recados enviados','adminResetMail',p.id,'small')+' ' : ''}${admin.canResetResponses ? button('Resetar respostas','adminResetParticipant',p.id,'small') : '<button type="button" class="button small" disabled title="Disponível na preparação antes de qualquer revelação">Resetar respostas</button>'}</div><code>${e(admin.codes[p.id])}</code>${button('Copiar','copy',admin.codes[p.id],'small')}</li>`).join('')}</ul>`)+
      ballResponses()+ballImageEditor()+releasePanel('mail','Liberar recados')+releasePanel('prediction','Liberar previsões')+
      panel('Apresentação',button('Reiniciar apresentação e zerar placar','resetPresentation'))+
      (state.phase === 'prep' ? panel('Quem Mandou Isso?',`<p>${quoteCount()}.</p>`+form('archive',hidden('kind','quote')+area('text','Nova frase','','450')+select('answer','Quem mandou?',people()),'Guardar frase')) : ''));
  }
  function ballResponses() {
    const responses = state.admin.balls.map(ball => {
      const name = person(ball.id).name;
      const fields = [['Cor favorita',ball.color],['Hobby',ball.hobby],['Profissão ou estudo',ball.occupation],
        ['O que ama',ball.love],['Mania ou bordão',ball.clue],['Detalhe pedido',ball.extra]].filter(([,value]) => value);
      const text = [`Nome — ${name}`,...fields.map(([label,value]) => `${label} — ${value}`)].join('\n');
      return `<details><summary>${e(name)}</summary>${fields.length ? `<dl class="ball-responses">${fields.map(([label,value]) => `<dt>${label}</dt><dd>${e(value)}</dd>`).join('')}</dl>${button('Copiar respostas','copyBall',text,'small')}` : '<p class="muted">Nenhuma resposta da bola salva.</p>'}</details>`;
    }).join('');
    return panel('Respostas das bolas',responses || '<p class="muted">As respostas aparecem aqui conforme o grupo enviar.</p>');
  }
  function ballImageEditor() {
    const entries = state.players.map(p => {
      const image = state.admin.ballImages.find(saved => saved.id === p.id)?.image || '';
      const preview = image ? `<img class="admin-ball-image" src="${e(image)}" alt="Imagem da bola de ${e(p.name)}">` : '<p class="muted">Nenhuma imagem adicionada ainda.</p>';
      const upload = row('Imagem final da bola','<input name="image" type="file" accept=".png,image/png" required><small>Envie em PNG. A otimização preserva o fundo transparente.</small>');
      const editor = form('adminBallImage',hidden('owner',p.id)+upload,image ? 'Trocar imagem da bola' : 'Adicionar imagem da bola');
      return `<details><summary>${e(p.name)} · ${image ? 'imagem pronta' : 'imagem pendente'}</summary>${preview}${editor}</details>`;
    }).join('');
    return panel('Imagens das bolas',`<p>Adicione a arte pronta de cada bola. Ela aparece sozinha no slide de adivinhação e depois vai para a árvore.</p>${entries}`);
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
    const isIdentity = r.kind === 'identity';
    const revealed = ['mission','ornament','quote'].includes(r.kind) ? person(result.answer) : null;
    const answer = isIdentity ? r.choices[Number(result.answer)] : person(result.answer)?.name;
    const name = isIdentity ? '<small class="answer-label">A mentira era</small>' : '';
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
    const points = r.result.pointsAwarded ? 'Pontos registrados: +100 para cada vencedora.' : 'Ao passar para o próximo slide, cada vencedora recebe +100 pontos.';
    return `<div class="award-result${transition ? ' award-arrival' : ''}" role="status">
      ${winners.length > 1 ? '<p class="award-tie">Empate</p>' : ''}<ul class="award-winners" aria-label="Vencedores da categoria">${cards}</ul></div><p class="award-points">${points}</p>`;
  }
  function spokenGuesses(r) {
    const selected = r.manualCorrect || [];
    const eligible = state.players.filter(p => p.id !== r.result.answer && p.id !== r.revealedPerson
      && (!r.result.correct.includes(p.id) || selected.includes(p.id)));
    const checks = eligible.map(p => `<label class="check"><input type="checkbox" name="correct" value="${e(p.id)}"${selected.includes(p.id) ? ' checked' : ''}> ${e(p.name)}</label>`).join('');
    if (!eligible.length) return '';
    const legend = r.kind === 'mission' ? 'Quem acertou em voz alta?' : 'QUEM ACERTOU?';
    const spoken = checks ? `<fieldset class="spoken-guesses"><legend>${legend}</legend><div class="checks">${checks}</div></fieldset>` : '';
    return form('markCorrect',hidden('id',r.id)+spoken,'Guardar acertos');
  }
  function missionDecision(r) {
    return `<form data-form="markMission">
      ${hidden('id',r.id)}
      <fieldset class="mission-decision">
        <legend>Conseguiu cumprir a missão?</legend>
        <div class="actions">
          <button class="button primary" name="complete" value="yes" aria-pressed="${r.result.complete === true}">✅ Sim, cumpriu — +100 pontos</button>
          <button class="button" name="complete" value="no" aria-pressed="${r.result.complete === false}">❌ Não cumpriu — 0 pontos</button>
        </div>
      </fieldset>
    </form>`;
  }
  function stageContent(r,host) {
    if (!r) return '<p>A organização ainda vai abrir a apresentação.</p>';
    if (r.id === 'guide-tree') {
      const controls = host && state.phase === 'live' ? `<div class="tree-reveal-controls" role="group" aria-label="Revelar bolas da árvore">${state.tree.map((p,i) =>
        p ? `<span class="tree-revealed-name">${e(p.name)}</span>` : button(`Revelar bola ${i+1}`,'revealTreeBall',i+1)
      ).join('')}</div>` : '';
      return controls+tree(true);
    }
    if (r.kind === 'welcome') {
      const photos = state.players.map(p => `<figure class="welcome-person"><div class="welcome-photo" style="--accent:${p.color}">${portrait(p,p.name)}</div><figcaption>${e(p.name)}</figcaption></figure>`).join('');
      return `<div class="welcome-kicker">UMA NOITE PRA CELEBRAR O OFF</div><div class="welcome-gallery" aria-label="Fotos de todo o elenco">${photos}</div>${countdown()}<p class="welcome-caption">Que comece a nossa noite de Natal ✦</p>${host && state.phase === 'prep' ? button('Começar dinâmicas','start','','primary welcome-start') : ''}`;
    }
    if (r.kind === 'guide') return `<div class="guide-card"><p class="guide-lead">${e(r.text)}</p><h2>Como vai funcionar</h2><ol class="guide-steps">${r.steps.map(step => `<li>${e(step)}</li>`).join('')}</ol></div>`;
    if (r.kind === 'intro') return '<p>Uma missão secreta para cada pessoa. Vamos descobrir quem recebeu cada uma?</p>';
    if (r.kind === 'tree') return state.tree.length ? tree(true) : '<p>As bolas reveladas aparecem aqui.</p>';
    if (r.kind === 'sweet-exchange') {
      const leaders = state.scores.filter(player => player.points === state.scores[0]?.points);
      const lead = leaders.length > 1
        ? leaders.map(player => e(player.name)).join(', ')
        : e(leaders[0]?.name || 'a pessoa com mais pontos');
      const message = state.scores[0]?.points === 0 && leaders.length === state.players.length
        ? 'Todo mundo empatou no placar; escolham juntas quem começa.'
        : leaders.length > 1 ? `Empate no topo! ${lead} começam a troca.` : `Quem começa é ${lead}, que terminou a noite com mais pontos.`;
      return `<div class="night-finale"><span class="night-finale-icon" aria-hidden="true">🎁</span><p class="night-finale-kicker">AGORA É HORA DE TROCAR PRESENTES</p><h2>Chegou o momento do nosso Amigo Doce!</h2><p>${message}</p><p>Depois, a brincadeira continua seguindo a ordem combinada pelo grupo.</p></div>`;
    }
    if (r.kind === 'mail-release') return `<div class="night-finale"><span class="night-finale-icon" aria-hidden="true">✉</span><p class="night-finale-kicker">A NOITE FOI INCRÍVEL</p><h2>Seus recadinhos estão liberados!</h2><p>Entrem nos perfis e abram o <strong>Correio Secreto</strong> para ler as mensagens. Depois, cada uma também pode rever os resultados na visão geral da noite.</p>${host && state.phase === 'live' ? button('Encerrar e abrir a visão geral','finish','','primary') : ''}</div>`;
    if (r.kind === 'predictions') {
      const visible = state.predictions;
      const total = state.predictionTotal;
      const hasMore = visible.length < total;
      const progress = total ? `<p class="prediction-counter">${visible.length} de ${total} previsões reveladas</p>` : '';
      const empty = total ? 'As previsões estão guardadas. Clique em “Mostrar próxima” para começar.' : 'A organização ainda não liberou as previsões.';
      return `<p class="prompt">Previsões anônimas do OFF, sem identificar quem enviou.</p>${progress}${notes(visible,empty)}${host && hasMore ? button('Mostrar próxima','nextPrediction','','primary') : ''}${host && total && !hasMore ? '<p class="prediction-finished">Todas as previsões foram reveladas.</p>' : ''}`;
    }
    if (r.kind === 'score') return podium();
    const identityRound = r.kind === 'identity';
    const identityOwner = identityRound && r.revealedPerson ? person(r.revealedPerson) : null;
    const identityCard = identityOwner ? `<div class="identity-owner-before">${avatar(identityOwner,'reveal-portrait')}<div><strong>${e(identityOwner.name)}</strong><small>+20 pontos por acerto</small></div></div>` : '';
    const choiceList = identityRound
      ? `<ol class="choices">${r.choices.map(t => `<li>${e(t)}</li>`).join('')}</ol>` : '';
    const ball = r.kind === 'ornament'
      ? r.image ? `<img class="ornament-reveal-image" src="${e(r.image)}" alt="Bola de Natal personalizada">` : bauble(r.ballColor,r.symbol)
      : '';
    const prompt = r.kind === 'quote' ? `<blockquote class="quote-prompt"><p>${e(r.text)}</p></blockquote>`
      : ball+(r.text ? `<p class="prompt">${e(r.text)}</p>` : '');
    if (r.result && r.kind === 'award') return prompt+awardResult(r);
    if (r.result) return prompt+identityCard+choiceList+`<div class="answer">${revelation(r)}</div>`+
      (host && state.phase === 'live' ? (r.kind === 'mission' ? missionDecision(r) : '')+spokenGuesses(r) : '');
    if (state.phase !== 'live') return prompt+identityCard+choiceList;
    if (host) {
      const label = r.kind === 'mission' ? 'Revelar' : r.kind === 'award' ? 'Revelar resultado' : 'Revelar resposta';
      return prompt+identityCard+choiceList+form('reveal',hidden('id',r.id),label);
    }
    if (r.kind === 'award') return prompt+'<p>Aguardando a revelação dos votos.</p>';
    if (!r.canGuess) return prompt+identityCard+choiceList+'<p>Esta rodada é sua. Aguarde a revelação.</p>';
    const options = identityRound ? option('','Escolha a mentira',r.pick)+r.choices.map((t,i) => option(String(i),t,r.pick)).join('') : people(r.pick,state.you.id);
    return prompt+identityCard+choiceList+form('guess',hidden('id',r.id)+select('choice','Meu palpite',options),r.pick ? 'Atualizar palpite' : 'Enviar palpite');
  }
  function stage(host) {
    const r = state.current;
    const nth = r ? `<span class="kicker">${state.index+1} / ${state.total}</span>` : '';
    const treeSlide = r?.kind === 'tree' || r?.id === 'guide-tree';
    const wide = treeSlide || ['welcome','score','sweet-exchange','mail-release'].includes(r?.kind);
    const stageTop = host ? `<div class="stage-top">
      <div class="stage-controls" role="group" aria-label="Navegação dos slides">
        <button class="button stage-step" type="button" data-act="step" data-value="-1"${state.index <= 0 ? ' disabled' : ''}>
          <span aria-hidden="true">←</span> Anterior
        </button>
        <button class="button primary stage-step" type="button" data-act="step" data-value="1"${state.index >= state.total-1 ? ' disabled' : ''}>
          Próximo <span aria-hidden="true">→</span>
        </button>
      </div>
      <div class="actions stage-tools">${link('organizacao','Organização')}${state.phase === 'live' && r?.kind === 'mail-release' ? button('Encerrar e abrir visão geral','finish') : ''}${button('Tela cheia','fullscreen')}</div>
      <span class="stage-loading" role="status"></span>
    </div>` : '';
    const roundClass = r?.kind === 'welcome' ? ' round-welcome' : treeSlide ? ' round-tree' : r?.kind === 'score' ? ' round-score' : ['sweet-exchange','mail-release'].includes(r?.kind) ? ' round-mail-release' : '';
    const footer = host ? `<footer class="stage-footer"><label>Ir para o slide<select id="jump">${state.admin.slides.map((s,i) => option(String(i),(i+1)+' · '+s.title,String(state.index))).join('')}</select></label></footer>` : '';
    return `<section class="stage">${stageTop}<div class="stage-grid${wide ? ' stage-grid-welcome' : ''}"><section class="round${roundClass}">${nth}<h1>${e(r?.id === 'guide-tree' ? 'Revelação das bolas' : r?.title || 'A apresentação')}</h1>${stageContent(r,host)}</section>${wide ? '' : panel('Placar',score())}</div>${footer}</section>`;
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
    return heading('Visão geral da noite','Reveja as brincadeiras, os resultados, o placar e as previsões reveladas no telão.')+`<div class="review-sections">${rounds}${treeReview}${cards(
      panel('Placar final',score())+panel('Previsões anônimas para 2027',notes(state.predictions))+panel('Correio Secreto','Seus recadinhos também estão liberados no seu perfil.'+link('correio','Abrir meus recadinhos','small')))}</div>`;
  }
  const pages = { inicio:home, entrar:enter, preparacao:preparation, bola:ball, missao:mission, identidade:identity, awards, correio:mail, previsoes:predictions, revisao:review,
    arvore:treePage, placar:() => heading('Placar')+panel('Pontos da noite',score()), organizacao:organizer, apresentacao:() => stage(true), aovivo:() => stage(false) };

  function render() {
    if (!state) return;
    let current = Object.hasOwn(pages,route()) ? route() : 'inicio';
    if (!state.you && !['inicio','entrar'].includes(current)) current = 'entrar';
    if (current === 'preparacao' && state.phase !== 'prep') current = state.phase === 'done' ? 'revisao' : state.you.host ? 'apresentacao' : 'aovivo';
    if (current === 'revisao' && state.phase !== 'done') current = state.phase === 'prep' ? 'preparacao' : 'aovivo';
    if (!state.you?.host && ['organizacao','apresentacao'].includes(current)) current = state.you ? 'aovivo' : 'entrar';
    if (state.you && !state.you.host && state.phase !== 'done' && ['arvore','placar'].includes(current)) current = state.phase === 'prep' ? 'preparacao' : 'aovivo';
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
    const navigationHtml = p ? link('inicio','Central')+(state.you.host ? link('organizacao','Organização') : guestLink)+
      button('Trocar perfil','logout') : link('entrar','Entrar');
    const progress = index < 0 ? '' : `<div class="step-progress">${link('preparacao','Ver etapas','small')}<span>Etapa ${index+1} de ${steps.length}</span></div>`;
    const celebration = completedStep === current ? `<p class="step-celebration" role="status"><span aria-hidden="true">✓</span> Etapa concluída!</p>` : '';
    const demoBanner = demoMode ? `<aside class="demo-ribbon"><span><strong>Prévia de apresentação</strong> · dados fictícios, salvos só neste navegador</span>${button('Apagar demonstração','clearDemo','','small')}</aside>` : '';
    const contentHtml = demoBanner+(storageError ? '<p class="storage-warning">O navegador bloqueou a gravação local. Nesta aba, os dados duram até você fechar a página.</p>' : '')+progress+celebration+pages[current]();
    window.MerryReactShell.render({ navigationHtml, contentHtml, notice, syncCountdown });

  }
  function notify(text) {
    notice = text;
    render();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { notice = ''; render(); },4800);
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
      if (old && document.getElementById('content')?.contains(document.activeElement) && document.activeElement.matches('input,textarea,select,button') &&
           old.current?.id === next.current?.id && old.phase === next.phase && !['apresentacao','aovivo','placar'].includes(route())) {
        const inbox = route() === 'correio' && document.getElementById('received-mail');
        if (inbox && next.mine && old.mine.mail.length !== next.mine.mail.length) {
          inbox.innerHTML = receivedMail(next.mine.mail);
          old.mine.mail = next.mine.mail;
        }
        return;
      }
      showState(next);
    } catch (error) { if (!state) { window.MerryReactShell.render({ navigationHtml:'', contentHtml:panel('Central indisponível',`<p>${e(error.message)}</p>${button('Tentar de novo','refresh')}`), notice:'' }); } }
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
  async function step(delta) {
    if (!state?.you?.host || busy) return;
    const index = state.index+delta;
    if (index < 0 || index >= state.total) return;
    const status = document.querySelector('.stage-loading');
    if (status) status.textContent = 'Carregando slide…';
    try { await send('slide',{index}); }
    finally { if (status) status.textContent = ''; }
  }
  document.addEventListener('submit',async event => {
    const f = event.target.closest('form[data-form]');
    if (!f) return;
    event.preventDefault();
    const values = new FormData(f);
    const fields = Object.fromEntries(values);
    if (f.dataset.form === 'markCorrect') {
      fields.correct = values.getAll('correct');
    }
    if (f.dataset.form === 'markMission') {
      const decision = event.submitter?.value;
      if (decision !== 'yes' && decision !== 'no') return;
      fields.complete = decision === 'yes';
    }
    if (f.dataset.form === 'adminBallImage') {
      const file = values.get('image');
      if (!(file instanceof File) || !file.size) { notify('Escolha a imagem da bola.'); return; }
      try { fields.image = await compactBallImage(file); }
      catch (error) { notify(error.message); return; }
    }
    send(f.dataset.form,fields);
  });
  document.addEventListener('click',async event => {
    const b = event.target.closest('[data-act]');
    if (!b) return;
    const { act,value } = b.dataset;
    if (act === 'clearDemo' && demoMode) {
      localStorage.removeItem(storeKey);
      localStorage.removeItem(sessionKey);
      sessionStorage.removeItem(sessionKey);
      session = '';
      memory = game.create();
      location.replace(location.pathname+'#inicio');
      setTimeout(() => location.reload(),0);
      return;
    }
    if (act === 'adminResetMail') {
      const name = person(value)?.name;
      if (!name || !confirm('Zerar todos os recados enviados por '+name+'? Inclusive os já liberados serão apagados. '+name+' poderá escrever novamente. Recados recebidos e demais respostas ficam intactos. Essa ação não pode ser desfeita.')) return;
    }
    if (act === 'adminResetParticipant') {
      const name = person(value)?.name || 'esta pessoa';
      if (!confirm(`Resetar todas as respostas de ${name}?\n\nSerão apagados: bola, identidade secreta, votos, recados e previsões enviados e palpites. A imagem da bola, a missão e os recados recebidos serão mantidos.`)) return;
    }
    if (act === 'resetPresentation' && !confirm('Reiniciar a apresentação e zerar o placar? As respostas, os votos, os palpites e os demais envios serão mantidos.')) return;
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
