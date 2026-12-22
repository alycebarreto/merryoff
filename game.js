(function (global) {
  'use strict';
  let defaultBallImages = /* DEFAULT_BALL_IMAGES */ {};
  const ballImageFor = (s,id) => s.ballImages?.[id]?.image || defaultBallImages[id] || '';
  const players = [
    ['alyce', 'Alyce', 'Estrela do Natal', '🌟', '#f6d17a'],
    ['barbara', 'Bárbara', 'Noel dos Laços', '🎀', '#ef9f9e'],
    ['duda', 'Duda', 'Duende do Chocolate', '☕', '#db9b83'],
    ['gleyciane', 'Gleyciane', 'Rainha dos Biscoitos', '🍪', '#f3b791'],
    ['jessica', 'Jéssica', 'Fada dos Presentes', '🎁', '#e598ae'],
    ['lorena', 'Lorena', 'Duende do Azevinho', '🍃', '#9ac8a6'],
    ['tereza', 'Tereza', 'Guardiã da Neve', '❄️', '#a3cdef'],
    ['victor', 'Victor Hugo', 'Rena do Trenó', '🦌', '#dfa87d'],
    ['vivian', 'Vivian', 'Sino da Meia-Noite', '🔔', '#c1a8e7'],
  ].map(([id, name, title, icon, color]) => ({ id, name, title, icon, color }));
  const legacyMissions = [
    ['A ata do caos', 'Faça alguém resumir uma conversa da festa como se estivesse escrevendo uma ata.'],
    ['O novo bordão', 'Diga “isso vai pro arquivo do OFF” até alguém repetir a frase espontaneamente.'],
    ['Comitê do Amigo Doce', 'Faça duas pessoas defenderem doces diferentes como o melhor presente da noite.'],
    ['Plantão OFF', 'Convença alguém a narrar uma situação da festa como uma notícia urgente.'],
    ['Brinde fora de hora', 'Puxe um brinde por um motivo minúsculo e consiga que duas pessoas brindem com você.'],
    ['Foto de capa', 'Reúna três pessoas para uma foto como se estivessem na capa de um álbum natalino.'],
    ['A teoria da decoração', 'Invente uma história para um enfeite e consiga que alguém acrescente um detalhe.'],
    ['Replay do OFF', 'Peça a duas pessoas para contar a mesma lembrança e descubra onde as versões divergem.'],
    ['Comercial do ano', 'Faça alguém improvisar uma propaganda de um objeto que estiver à mesa.'],
    ['Coro de emergência', 'Cante o começo de um verso natalino até alguém completar o próximo.'],
    ['A legenda perfeita', 'Consiga três sugestões para a legenda da primeira foto oficial da festa.'],
    ['O nome oficial', 'Faça o grupo escolher um nome para esta noite como se fosse um episódio de série.'],
  ];
  const removedMissionSlots = new Set([0,2,6]);
  const missions = legacyMissions.map((mission,index) => removedMissionSlots.has(index) ? null : mission);
  const previousAwards = ['Pérola do Ano', 'Melhor Plot Twist', 'Áudio que Virava Podcast', 'GPS do Rolê', 'Patrimônio do OFF', 'Sumiu e Voltou com Novidades']
    .map((title,i) => ({ id:'a'+i, title, description:'' }));
  const currentVersion = 10;
  const awardCatalog = [
    ['central-inteligencia', 'Central de Inteligência', 'Sempre sabe de todas as fofocas.'],
    ['sumida', 'Sumida do Ano', 'Desaparece e volta como se nada tivesse acontecido.'],
    ['ceo-cabare', 'CEO do Cabaré', 'Sempre incentiva os rolês e as ideias duvidosas.'],
    ['inimiga-fim', 'Inimiga do Fim', 'Nunca quer ir embora.'],
    ['atrasada', 'Atrasada Premium', 'Tem um fuso horário próprio.'],
    ['influencer', 'Influencer das OFF', 'Registra absolutamente tudo.'],
    ['advogada-diabo', '', '', 4],
    ['psicologa', 'Psicóloga Não Remunerada', 'Escuta e aconselha todo mundo.'],
    ['advogada-amigas', 'Advogada das Amigas', 'Defende as amigas independentemente da situação.'],
    ['patrimonio', 'Patrimônio do Grupo', 'Dona das frases mais icônicas.'],
    ['drama-queen', 'Drama Queen', 'Transforma qualquer acontecimento em uma novela.'],
    ['mae-off', 'Mãe das OFF', 'Cuida de todo mundo.'],
    ['consumista', 'Consumista do Ano', 'Sempre aparece com uma compra nova.'],
    ['herdeira', 'Herdeira sem Herança', 'Tem gostos de milionária.'],
    ['caos', 'Agente do Caos', 'Onde chega, alguma história acontece.'],
    ['sem-filtro', 'Sem Filtro', 'Fala o que todo mundo pensa, mas ninguém tem coragem.'],
    ['deboche', 'Presidente do Deboche', 'Nunca perde a oportunidade de fazer uma piada.'],
    ['espirito-idosa', 'Espírito de Idosa', 'Prefere ficar em casa, confortável e dormindo cedo.'],
    ['podcast', 'Áudio de Podcast', 'Não consegue mandar um áudio de menos de dois minutos.'],
    ['assessora-imprensa', '', '', 4],
    ['surto', 'Surto do Ano', 'Protagonizou o surto mais memorável de 2026.'],
    ['fashion', 'Ícone Fashion', 'Sempre entrega os melhores looks.'],
    ['protagonista', 'Protagonista do Ano', 'Viveu as histórias mais cinematográficas.'],
    ['coracao-ouro', 'Coração de Ouro', 'Sempre disposta a ajudar.'],
    ['evolucao', 'Evolução do Ano', 'Teve um crescimento pessoal admirável.'],
    ['revelacao', 'Revelação do Ano', 'Foi quem mais surpreendeu positivamente.'],
    ['personalidade', '', '', 4],
    ['beijou-bocas', 'Quem Beijou Mais Bocas', 'Fez o grupo perder a conta dos beijos do ano.'],
    ['esposa-fiel', 'A Esposa Mais Fiel', 'Honrou o título de esposa até no meio das tentações do rolê.'],
    ['de-casal', 'De Repente, de Casal', 'Chegou de casal quando o OFF achava que ia todo mundo de solteira.'],
    ['caronuxa', 'Caronuxa do Ano', 'Salvou o rolê oferecendo carona ou encaixando mais alguém no carro.'],
    ['teor-alcoolico', '', '', 3],
  ];
  // Keep retired slots in older editions so saved slide positions can be restored.
  const awardVersions = [previousAwards,...[2,3,currentVersion].map(version => awardCatalog
    .filter(([, , , removedFrom]) => !removedFrom || version < removedFrom)
    .map(([id,title,description]) => ({ id:'award-'+id, title, description })))];
  const categoriesFor = s => awardVersions[s.version-1] ?? awardVersions.at(-1);
  const member = id => players.find(p => p.id === id);
  const token = () => Array.from(global.crypto.getRandomValues(new Uint8Array(18)), n => n.toString(16).padStart(2, '0')).join('');
  const missionRelease = Date.parse('2026-12-22T22:00:00-03:00');
  const create = () => ({ version:currentVersion, pin: '', codes: {}, sessions: {}, phase: 'prep', cursor: 0, predictionIndex:0, mailReleased:false,
    assignments: {}, identities: {}, balls: {}, ballImages:{}, ballots: {}, sweet: {}, joined: {}, notes: [], archive: [], guesses: {}, results: {} });
  const fail = message => { throw new Error(message); };
  const clean = (value, limit, label) => {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > limit) fail(label + ' deve ter entre 1 e ' + limit + ' caracteres.');
    return value.trim();
  };
  const target = id => { if (!member(id)) fail('Escolha uma pessoa do OFF.'); return id; };
  const mailRecipients = (s,id) => new Set(s.notes.filter(note => note.kind === 'mail' && note.from === id).map(note => note.to));
  const predictionFor = (s,id) => s.notes.find(note => note.kind === 'prediction' && note.from === id);
  const awardRevealed = (s,id) => !!s.results[id]?.winners?.length;
  const identityRevealed = (s,id) => !!s.results['q'+s.identities[id]?.key];
  const ballFor = (s,id) => {
    const legacy = s.identities[id];
    return s.balls?.[id] ?? (legacy?.clue ? { key:legacy.key, clue:legacy.clue, symbol:legacy.symbol } : null);
  };
  const ballKey = (s,id) => ballFor(s,id)?.key || s.ballImages?.[id]?.key;
  const ballRevealed = (s,id) => !!s.results['o'+ballKey(s,id)];
  const guessable = round => ['mission','identity','quote','ornament'].includes(round.kind);
  const eligible = (round,answer,id) => id !== answer && id !== round.owner;
  const correctGuessers = (s,round,answer) => Object.entries(s.guesses[round.id] || {})
    .filter(([id,guess]) => guess === answer && eligible(round,answer,id)).map(([id]) => id);
  const correctPlayers = (s,round,answer,spoken) => [...new Set([
    ...correctGuessers(s,round,answer),
    ...(Array.isArray(spoken) ? spoken.filter(id => member(id) && eligible(round,answer,id)) : []),
  ])];
  const rounds = (s, includeGuides = true, includeWelcome = true, missionList = missions, treeBeforeExchange = true, predictionsBeforeOrnaments = true) => {
    const slides = includeWelcome ? [{ id:'welcome', kind:'welcome', title:'Sejam bem-vindas à confra do OFF!' }] : [];
    slides.push({ id:'intro', kind:'intro', title:'Quem recebeu cada missão?' });
    const section = (id,title,text,steps,items) => {
      if (!items.length) return;
      if (includeGuides) slides.push({ id:'guide-'+id, kind:'guide', title:'Como funciona: '+title, text, steps });
      slides.push(...items);
    };
    section('missions','Missões secretas','Cada pessoa recebeu uma missão discreta para cumprir durante a festa.',[
      'Leia a missão e tente descobrir quem a recebeu antes da revelação.',
      'Depois que Alyce revelar a pessoa, marque todas que acertaram em voz alta.',
      'Alyce confirma se a missão foi cumprida; missão cumprida vale 100 pontos.',
    ],Object.entries(s.assignments).flatMap(([owner,i]) => missionList[i] ? [{ id:'m'+i, kind:'mission', title:missionList[i][0], text:missionList[i][1], owner }] : []));
    section('identities','Identidade secreta','Uma pessoa escreveu três afirmações: duas verdades e uma mentira.',[
      'Leiam as três frases e decidam qual delas é mentira.',
      'A revelação mostra a pessoa e a frase falsa.',
      'Alyce marca todas as pessoas que acertaram em voz alta.',
    ],Object.entries(s.identities).map(([owner,q]) => ({ id:'q'+q.key, kind:'identity', title:'Qual é a mentira?', choices:q.facts, answer:q.lie, owner })));
    section('quotes','Quem Mandou Isso?','Uma frase do arquivo do OFF aparece sem o nome de quem enviou.',[
      'Leiam a frase e tentem adivinhar quem mandou.',
      'Alyce confere o gabarito e revela a autora ou o autor.',
      'Depois, Alyce marca quem acertou; pode marcar mais de uma pessoa.',
    ],s.archive.filter(a => a.kind === 'quote').map(a => ({ ...a, kind:'quote', title:'Quem Mandou Isso?' })));
    section('awards','OFF Awards','As categorias já foram votadas durante a preparação.',[
      'A categoria e a descrição aparecem no telão.',
      'Alyce revela quem recebeu mais votos; se houver empate, aparecem todas as vencedoras.',
      'Cada vencedora ganha 100 pontos quando a organização avança para o próximo slide.',
    ],categoriesFor(s).map(({ id,title,description }) => ({ id, kind:'award', title, text:description })));
    const addPredictions = () => section('predictions','Previsões para 2027','As previsões foram enviadas antes da festa e são anônimas.',[
      'Alyce revela uma previsão por vez no encerramento da apresentação.',
      'O sistema não mostra quem escreveu cada previsão.',
    ],[{ id:'predictions', kind:'predictions', title:'Previsões anônimas para 2027' }]);
    if (predictionsBeforeOrnaments) addPredictions();
    section('ornaments','Bolas de Natal','Uma imagem personalizada da bola aparece sem dica textual.',[
      'Observem a imagem da bola e tentem adivinhar de quem é.',
      'Alyce revela a dona ou o dono e marca todas que acertaram.',
      'Cada bola revelada vai para a árvore do OFF.',
    ],Object.keys({ ...s.identities, ...s.balls, ...s.ballImages }).flatMap(owner => {
      const ball = ballFor(s,owner);
      const image = ballImageFor(s,owner);
      const key = ball?.key || s.ballImages?.[owner]?.key;
      return key ? [{ id:'o'+key, kind:'ornament', title:'De quem é essa bola?',
        symbol:ball?.symbol || '✶', ballColor:ball?.color || '', image, owner }] : [];
    }));
    const addTree = () => section('tree','A árvore do OFF','As bolas descobertas formam a árvore coletiva do grupo.',[
      'Cada enfeite corresponde a uma pessoa do OFF.',
      'A árvore se completa conforme as bolas são reveladas.',
    ],[{ id:'tree', kind:'tree', title:'A árvore do OFF' }]);
    if (!treeBeforeExchange) addTree();
    if (!predictionsBeforeOrnaments) addPredictions();
    section('score','Placar final','Os pontos juntam missões cumpridas, palpites certos e prêmios do OFF Awards.',[
      'Missão cumprida vale 100 pontos.',
      'Acertos em respostas valem os pontos indicados na brincadeira.',
      'Cada prêmio do OFF Awards vale 100 pontos para cada vencedora.',
    ],[{ id:'score', kind:'score', title:'Placar final' }]);
    if (treeBeforeExchange) addTree();
    slides.push({ id:'sweet-exchange', kind:'sweet-exchange', title:'Chegou a hora do Amigo Doce!' });
    slides.push({ id:'mail-release', kind:'mail-release', title:'Seus recadinhos estão liberados!' });
    return slides;
  };
  function prepare(s, deck) {
    s.predictionIndex = Number.isInteger(s.predictionIndex) ? Math.max(0,s.predictionIndex) : 0;
    const preparing = s.phase === 'prep';
    const originalVersion = s.version;
    const upgradeAwards = originalVersion < currentVersion && (preparing || originalVersion > 1);
    if (!preparing && !upgradeAwards) return s;
    const quoteKey = ({ answer, text }) => `${answer}:${text.trim().replace(/\s+/g,' ').toLocaleLowerCase('pt-BR')}`;
    const ids = new Set(s.archive.map(item => item.id));
    const existing = new Set(s.archive.filter(item => item.kind === 'quote').map(quoteKey));
    const additions = preparing ? deck.filter(quote => !ids.has(quote.id) && !existing.has(quoteKey(quote))) : [];
    if (!upgradeAwards && !additions.length) return s;
    const previous = rounds(s,originalVersion >= 5,originalVersion >= 6,originalVersion < 7 ? legacyMissions : missions,originalVersion >= 9,originalVersion >= 10);
    const current = previous[s.cursor];
    if (originalVersion < 7) {
      for (const [owner,index] of Object.entries(s.assignments)) if (!missions[index]) delete s.assignments[owner];
    }
    if (upgradeAwards) s.version = currentVersion;
    s.archive.push(...additions.map(quote => ({ ...quote, kind:'quote' })));
    if (current) {
      const updated = rounds(s);
      let index = preparing && current.id === 'intro' && s.cursor === 0
        ? 0 : updated.findIndex(round => round.id === current.id);
      if (index < 0 && current.kind === 'award') {
        const comingUp = new Set(previous.slice(s.cursor+1).map(round => round.id));
        index = updated.findIndex(round => originalVersion === 1 ? round.kind === 'award' : comingUp.has(round.id));
      }
      if (index < 0 && current.kind === 'mission') {
        const nextSurviving = previous.slice(s.cursor+1).find(round => updated.some(item => item.id === round.id));
        index = nextSurviving ? updated.findIndex(round => round.id === nextSurviving.id) : 0;
      }
      s.cursor = Math.max(0,index);
    }
    return s;
  }
  function scores(s) {
    const totals = Object.fromEntries(players.map(p => [p.id, 0]));
    for (const r of Object.values(s.results)) {
      if (r.complete) totals[r.answer] += 100;
      for (const id of r.correct || []) totals[id] += r.points;
      if (r.pointsAwarded) for (const { id } of r.winners || []) totals[id] += 100;
    }
    return players.map(p => ({ ...p, points:totals[p.id] })).sort((a,b) => b.points-a.points || a.name.localeCompare(b.name,'pt-BR'));
  }
  function view(s, session, now = Date.now()) {
    const actor = Object.hasOwn(s.sessions, session) && s.sessions[session];
    const base = { initialized:!!s.pin, players, phase:s.phase, you:actor || null };
    if (!actor) return base;
    const host = actor.host;
    const id = actor.id;
    const missionOpen = now >= missionRelease;
    const categories = categoriesFor(s).map(category => ({ ...category, revealed:awardRevealed(s,category.id) }));
    const prediction = predictionFor(s,id);
    const slides = rounds(s);
    const slide = slides[s.cursor];
    const { owner, answer, ...round } = slide;
    const result = s.results[round.id] || null;
    const automatic = host && result && guessable(slide) ? correctGuessers(s,slide,result.answer) : null;
    const allPredictions = s.notes.filter(n => n.kind === 'prediction' && n.published).map(n => n.text);
    const predictionIndex = Math.min(s.predictionIndex || 0,allPredictions.length);
    const predictionsVisible = (s.phase === 'live' && round.kind === 'predictions') || s.phase === 'done';
    const showcase = round.id === 'guide-tree' && (host || s.phase !== 'prep');
    const finalTree = round.kind === 'tree' && (host || s.phase !== 'prep');
    return { ...base, index:s.cursor, total:slides.length, missionOpen, mailReleased:!!s.mailReleased || s.phase === 'done',
      current:host || (s.phase !== 'prep' && (round.kind !== 'mission' || missionOpen)) ? { ...round, result,
        ...(round.kind === 'identity' ? { revealedPerson:owner } : {}),
        ...(automatic ? { manualCorrect:result.correct.filter(id => !automatic.includes(id)) } : {}),
        pick:s.guesses[round.id]?.[id], canGuess:owner !== id } : null,
      scores:s.phase !== 'prep' || host ? scores(s) : [],
      tree:showcase || finalTree ? players.map(p => {
        if (showcase && !s.treeReveals?.[p.id]) return null;
        const ball = ballFor(s,p.id);
        return { ...p, symbol:ball?.symbol || '✶', ballColor:ball?.color || '', image:ballImageFor(s,p.id) };
      }) : host || s.phase !== 'prep' ? slides.filter(r => r.kind === 'ornament' && s.results[r.id])
        .map(r => ({ ...member(r.owner), symbol:r.symbol, ballColor:r.ballColor, image:r.image })) : [],
      mine:{ mission:missions[s.assignments[id]] || null, identity:s.identities[id] || null,
        identityLocked:identityRevealed(s,id), ball:ballFor(s,id), ballLocked:ballRevealed(s,id),
        ballots:Object.fromEntries(categories.map(category => [category.id,s.ballots[category.id]?.[id] || ''])), sweet:!!s.sweet[id],
        mail:s.notes.filter(n => n.kind === 'mail' && n.to === id && n.published).map(n => n.text),
        mailSent:[...mailRecipients(s,id)], prediction:prediction?.text || '', predictionPublished:!!prediction?.published },
      categories,
      quoteCount:s.archive.filter(a => a.kind === 'quote').length,
      predictions:predictionsVisible ? allPredictions.slice(0,predictionIndex) : [],
      predictionIndex, predictionTotal:allPredictions.length,
      review:s.phase === 'done' ? slides.flatMap(({ owner,answer,...item }) => {
        const revealed = s.results[item.id];
        return revealed && (item.kind !== 'mission' || missionOpen)
          ? [{ ...item, result:revealed, ...(item.kind === 'identity' ? { revealedPerson:owner } : {}) }] : [];
      }) : [],
      admin:host ? { codes:s.codes, notes:s.notes.map(({ id, kind, to, text, published }) => ({ id, kind, to, text, published })),
        canResetResponses:s.phase === 'prep' && !Object.keys(s.results || {}).length,
        balls:players.flatMap(({ id }) => {
          const ball = ballFor(s,id);
          return ball ? [{ id, color:ball.color, hobby:ball.hobby, occupation:ball.occupation, love:ball.love, clue:ball.clue, extra:ball.extra }] : [];
        }),
        ballImages:players.map(({ id }) => ({ id, image:ballImageFor(s,id) })),
        readiness:players.map(p => {
          const mailSent = mailRecipients(s,p.id).size;
          const openCategories = categories.filter(category => !category.revealed);
          const awardVotes = openCategories.filter(category => s.ballots[category.id]?.[p.id]).length;
          const pending = [
            ...(!s.joined?.[p.id] ? ['Convite não acessado'] : []),
            ...(!ballFor(s,p.id) ? ['Bola de Natal'] : []),
            ...(awardVotes < openCategories.length ? ['Votação do OFF Awards'] : []),
            ...(!s.identities[p.id] ? ['Identidade secreta'] : []),
            ...(mailSent < players.length-1 ? [`Correio (${mailSent}/${players.length-1})`] : []),
            ...(!predictionFor(s,p.id) ? ['Previsão para 2027'] : []),
          ];
          return { id:p.id, identity:!!s.identities[p.id], mission:!!missions[s.assignments[p.id]], joined:!!s.joined?.[p.id],
            ball:!!ballFor(s,p.id), mailSent, prediction:!!predictionFor(s,p.id), awardVotes, awardVoteTotal:openCategories.length, pending };
        }),
        slides:slides.map(({ id, title }) => ({ id, title })) } : null };
  }
  function act(s, session, input) {
    const { action } = input;
    const actor = Object.hasOwn(s.sessions, session) && s.sessions[session];
    const hostOnly = () => { if (!actor?.host) fail('Entre como organização para continuar.'); };
    const prep = () => { if (s.phase !== 'prep') fail('A apresentação já começou.'); };
    const login = (id, host) => {
      const next = token();
      s.sessions[next] = { id, host };
      (s.joined ??= {})[id] = true;
      return { session:next };
    };
    if (action === 'setup') {
      if (s.pin) fail('A organização já foi ativada.');
      const pin = clean(input.pin, 80, 'A senha');
      if (pin.length < 6) fail('Use uma senha de pelo menos 6 caracteres.');
      s.pin = pin;
      for (const p of players) s.codes[p.id] = token().slice(0,12).toUpperCase();
      return login('alyce', true);
    }
    if (action === 'hostLogin') {
      if (!s.pin || input.pin !== s.pin) fail('Senha da organização inválida.');
      return login('alyce', true);
    }
    if (action === 'join') {
      const code = clean(input.code, 32, 'O código').replace(/[\s-]/g,'').toUpperCase();
      const id = players.find(p => s.codes[p.id] === code)?.id;
      if (!id) fail('Código individual inválido.');
      return login(id, false);
    }
    if (!actor) fail('Entre com seu código individual.');
    const id = actor.id;
    const current = rounds(s)[s.cursor];
    switch (action) {
      case 'logout': delete s.sessions[session]; return { session:'' };
      case 'assign': {
        hostOnly(); prep();
        if (Object.keys(s.assignments).length) fail('As missões já foram sorteadas.');
        const available = missions.flatMap((mission,i) => mission ? [i] : []);
        for (const p of players) {
          const n = global.crypto.getRandomValues(new Uint32Array(1))[0] % available.length;
          s.assignments[p.id] = available.splice(n,1)[0];
        }
        break;
      }
      case 'identity': {
        prep();
        if (identityRevealed(s,id)) fail('Sua identidade já foi revelada.');
        const facts = [input.first,input.second,input.third].map(v => clean(v,160,'A afirmação'));
        if (new Set(facts.map(f => f.toLocaleLowerCase('pt-BR'))).size !== 3) fail('Escreva três afirmações diferentes.');
        if (!['0','1','2'].includes(input.lie)) fail('Marque qual é a mentira.');
        const identity = { ...s.identities[id], key:s.identities[id]?.key || token(), facts, lie:input.lie };
        if (input.clue !== undefined && !s.balls?.[id] && !ballRevealed(s,id)) {
          identity.clue = clean(input.clue,140,'A pista da bola');
          identity.symbol = ['✦','❄','♥','★','✶','♬'].includes(input.symbol) ? input.symbol : '✦';
        }
        s.identities[id] = identity;
        break;
      }
      case 'ball': {
        prep();
        if (ballRevealed(s,id)) fail('Sua bola já foi revelada.');
        const extra = typeof input.extra === 'string' && input.extra.trim() ? clean(input.extra,160,'O detalhe extra') : '';
        (s.balls ??= {})[id] = { key:ballKey(s,id) || token(), color:clean(input.color,60,'A cor'),
          hobby:clean(input.hobby,160,'O hobby'), occupation:clean(input.occupation,160,'A profissão ou estudo'),
          love:clean(input.love,160,'O que você ama'), clue:clean(input.clue,160,'A mania ou frase'), extra };
        break;
      }
      case 'adminBallImage': {
        hostOnly();
        const owner = target(input.owner);
        const key = ballKey(s,owner);
        if (!key && s.phase !== 'prep') fail('Esta pessoa ainda não tem um slide de bola.');
        const image = input.image;
        if (typeof image !== 'string' || image.length > 76000 ||
            !/^data:image\/(?:webp|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)) fail('Escolha uma imagem PNG ou WebP otimizada de até 56 KB.');
        (s.ballImages ??= {})[owner] = { key:key || token(), image };
        break;
      }
      case 'adminResetMail': {
        hostOnly(); prep();
        const owner = target(input.id);
        if (Object.keys(s.results || {}).length) fail('Os recados só podem ser zerados antes das revelações.');
        s.notes = s.notes.filter(note => note.kind !== 'mail' || note.from !== owner);
        break;
      }
      case 'adminResetParticipant': {
        hostOnly(); prep();
        const owner = target(input.id);
        if (Object.keys(s.results || {}).length) fail('As respostas só podem ser zeradas antes das revelações.');
        delete s.balls?.[owner];
        delete s.identities?.[owner];
        delete s.sweet?.[owner];
        for (const [category,votes] of Object.entries(s.ballots || {})) {
          delete votes[owner];
          if (!Object.keys(votes).length) delete s.ballots[category];
        }
        for (const guesses of Object.values(s.guesses || {})) delete guesses[owner];
        s.notes = s.notes.filter(note => !(['mail','prediction'].includes(note.kind) && note.from === owner));
        break;
      }
      case 'vote':
        prep();
        if (!categoriesFor(s).some(category => category.id === input.id)) fail('Categoria inválida.');
        if (awardRevealed(s,input.id)) fail('O resultado desta categoria já foi revelado.');
        (s.ballots[input.id] ??= {})[id] = target(input.choice);
        if (s.results[input.id]) delete s.results[input.id];
        break;
      case 'voteAll': {
        prep();
        const openCategories = categoriesFor(s).filter(category => !awardRevealed(s,category.id));
        if (!openCategories.length) fail('Não há categorias abertas para votar.');
        const selections = openCategories.map(category => {
          const choice = input['vote-'+category.id];
          if (typeof choice !== 'string' || !choice) fail('Escolha alguém em “'+category.title+'”.');
          return [category.id,target(choice)];
        });
        for (const [category,choice] of selections) (s.ballots[category] ??= {})[id] = choice;
        break;
      }
      case 'sweet': s.sweet[id] = !s.sweet[id]; break;
      case 'mail': {
        const to = target(input.to);
        if (to === id) fail('Escolha outra pessoa.');
        if (s.notes.filter(n => n.kind === 'mail' && n.from === id).length >= 30) fail('Limite de 30 recados por pessoa.');
        s.notes.push({ id:token(), kind:'mail', to, from:id, text:clean(input.text,400,'O recado'), published:false });
        break;
      }
      case 'mailAll': {
        const sent = mailRecipients(s,id);
        const pending = players.filter(p => p.id !== id && !sent.has(p.id));
        const messages = pending.map(p => ({ to:p.id, text:clean(input['recado-'+p.id],400,'O recado para '+p.name) }));
        s.notes.push(...messages.map(message => ({ ...message, id:token(), kind:'mail', from:id, published:false })));
        break;
      }
      case 'prediction': {
        const text = clean(input.text,300,'A previsão');
        const note = predictionFor(s,id);
        if (note?.published) fail('Sua previsão já foi revelada.');
        if (note) note.text = text;
        else s.notes.push({ id:token(), kind:'prediction', from:id, text, published:false });
        break;
      }
      case 'publish': {
        hostOnly();
        const note = s.notes.find(n => n.id === input.id);
        if (!note) fail('Registro não encontrado.');
        note.published = true;
        break;
      }
      case 'publishMail': {
        hostOnly();
        for (const note of s.notes) if (note.kind === 'mail') note.published = true;
        break;
      }
      case 'archive': {
        hostOnly(); prep();
        const text = clean(input.text,450,'O texto');
        if (input.kind === 'quote') s.archive.push({ id:token(), kind:'quote', text, answer:target(input.answer) });
        else fail('Este tipo de registro não está disponível.');
        break;
      }
      case 'start':
        hostOnly(); prep();
        s.phase = 'live'; s.cursor = rounds(s).findIndex(round => round.id === 'intro');
        break;
      case 'reopenPrep':
        hostOnly();
        if (s.phase !== 'live') fail('A apresentação precisa estar em andamento.');
        s.phase = 'prep'; s.cursor = 0;
        break;
      case 'resetPresentation':
        hostOnly();
        s.phase = 'prep';
        s.cursor = 0;
        s.predictionIndex = 0;
        s.results = {};
        s.treeReveals = {};
        break;
      case 'revealTreeBall': {
        hostOnly();
        if (s.phase !== 'live' || current.id !== 'guide-tree') fail('Abra o slide de revelação das bolas.');
        const player = players.find((_,index) => String(index+1) === input.id);
        if (!player) fail('Escolha uma bola da árvore.');
        (s.treeReveals ??= {})[player.id] = true;
        break;
      }
      case 'slide':
        hostOnly();
        const slideList = rounds(s);
        if (!Number.isInteger(input.index) || !slideList[input.index]) fail('Slide inválido.');
        if (input.index > s.cursor) {
          for (const passed of slideList.slice(s.cursor,input.index)) {
            const result = s.results[passed.id];
            if (passed.kind === 'award' && result?.winners?.length) result.pointsAwarded = true;
          }
        }
        if (slideList[input.index].kind === 'mail-release') {
          s.mailReleased = true;
          for (const note of s.notes) if (note.kind === 'mail') note.published = true;
        }
        s.cursor = input.index;
        break;
      case 'nextPrediction': {
        hostOnly();
        if (s.phase !== 'live' || current.kind !== 'predictions') fail('Abra as previsões na apresentação para revelar a próxima.');
        const count = s.notes.filter(n => n.kind === 'prediction' && n.published).length;
        s.predictionIndex = Math.min((s.predictionIndex || 0)+1,count);
        break;
      }
      case 'guess':
        if (s.phase !== 'live' || current.id !== input.id || s.results[current.id] || !guessable(current)) fail('A rodada está fechada.');
        if (current.kind === 'mission' && Date.now() < missionRelease) fail('As missões abrem às 22h do dia 22.');
        if (current.owner === id) fail('Esta rodada é sua.');
        if (current.kind === 'identity' ? !['0','1','2'].includes(input.choice) : target(input.choice) === id) fail('Escolha uma opção válida.');
        (s.guesses[current.id] ??= {})[id] = input.choice;
        break;
      case 'reveal': {
        hostOnly();
        if (s.phase !== 'live' || current.id !== input.id || !(guessable(current) || current.kind === 'award')) fail('Abra a rodada primeiro.');
        if (s.results[current.id]) break;
        if (current.kind === 'award') {
          const votes = Object.values(s.ballots[current.id] || {});
          const counts = players.map(p => ({ id:p.id, votes:votes.filter(v => v === p.id).length }));
          const best = Math.max(...counts.map(p => p.votes));
          s.results[current.id] = { winners:counts.filter(p => best && p.votes === best) };
          break;
        }
        const answer = current.kind === 'identity' ? current.answer : current.owner ?? current.answer;
        const correct = correctPlayers(s,current,answer,input.correct);
        const points = ['mission','ornament'].includes(current.kind) ? 30 : 20;
        s.results[current.id] = { answer, correct, points, complete:current.kind === 'mission' ? null : false };
        break;
      }
      case 'markMission': {
        hostOnly();
        const result = s.results[current.id];
        if (s.phase !== 'live' || current.kind !== 'mission' || current.id !== input.id || !result) fail('Revele a missão primeiro.');
        if (typeof input.complete !== 'boolean') fail('Informe se a missão foi cumprida.');
        result.complete = input.complete;
        break;
      }
      case 'markCorrect': {
        hostOnly();
        const result = s.results[current.id];
        if (s.phase !== 'live' || current.id !== input.id || !result || !guessable(current)) fail('Revele a resposta desta rodada primeiro.');
        if (!Array.isArray(input.correct)) fail('Informe quem acertou em voz alta.');
        result.correct = correctPlayers(s,current,result.answer,input.correct);
        break;
      }
      case 'finish':
        hostOnly();
        if (s.phase !== 'live') fail('A apresentação precisa estar em andamento.');
        s.mailReleased = true;
        for (const note of s.notes) if (note.kind === 'mail') note.published = true;
        s.phase = 'done'; break;
      default: fail('Ação desconhecida.');
    }
    return {};
  }
  global.MerryGame = { create, view, act, prepare, setDefaultBallImages: images => { defaultBallImages = images; } };
})(globalThis);
