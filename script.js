/* EcoConsciente — interações sem bibliotecas externas */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Barra de leitura: indica quanto da página já foi percorrido.
  const readingProgressBar = $('#readingProgressBar');
  const siteHeader = $('.site-header');
  let scrollTicking = false;
  const updateReadingProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    if (readingProgressBar) readingProgressBar.style.transform = `scaleX(${progress})`;
    siteHeader?.classList.toggle('is-scrolled', window.scrollY > 12);
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateReadingProgress);
    }
  }, { passive: true });
  updateReadingProgress();

  // Menu responsivo
  const menuToggle = $('#menuToggle');
  const mainNav = $('#mainNav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Fechar navegação' : 'Abrir navegação');
    });
    $$('a', mainNav).forEach(link => link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir navegação');
    }));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && mainNav.classList.contains('open')) {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir navegação');
        menuToggle.focus();
      }
    });
  }

  // Marca no menu a seção que está em evidência.
  const navLinks = $$('#mainNav a[href^="#"]');
  const navSections = navLinks.map(link => $(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && navSections.length) {
    const activeSectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    }, { rootMargin: '-22% 0px -65% 0px', threshold: 0 });
    navSections.forEach(section => activeSectionObserver.observe(section));
  }

  // Revelações progressivas: cada elemento anima apenas na primeira entrada.
  const revealTargets = $$('.section-head, .intro-band, .pillar-card, .feature-row, .topic-grid article, .gallery-photo, .ods-panel, .recycle-tool, .myth-list details, .data-intro, .data-card, .data-caveat, .challenge-item, .progress-card, .calculator, .estimate-note, .quiz-card, .quiz-aside, .source-list a, .benefit-card, .closing-band');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealTargets.forEach((el, index) => {
      el.classList.add('reveal');
      const siblings = el.parentElement ? [...el.parentElement.children].filter(node => node.matches('.pillar-card, .topic-grid article, .data-card, .challenge-item, .source-list a')) : [];
      if (siblings.length > 1) el.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(el), 4) * 75}ms`);
      revealObserver.observe(el);
    });
  }

  // Fotografias: revelação suave quando entram no campo de visão.
  // A classe é adicionada apenas com JavaScript, portanto as imagens continuam
  // visíveis normalmente caso o script não seja executado.
  const photoTargets = $$('main img:not(.hero-media img), .hero-media img');
  if ('IntersectionObserver' in window && photoTargets.length) {
    const photoObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('photo-visible');
        photoObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    photoTargets.forEach(img => {
      img.classList.add('photo-reveal');
      photoObserver.observe(img);
    });
  }

  // Movimento parallax mínimo na fotografia principal, sem afetar o layout.
  const heroMedia = $('.hero-media');
  const botanicalOrnaments = $$('.botanical-parallax');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ((heroMedia || botanicalOrnaments.length) && !reduceMotion && window.matchMedia('(min-width: 761px)').matches) {
    let parallaxTicking = false;
    window.addEventListener('scroll', () => {
      if (parallaxTicking) return;
      parallaxTicking = true;
      requestAnimationFrame(() => {
        if (heroMedia) {
          const rect = heroMedia.getBoundingClientRect();
          const offset = Math.max(-10, Math.min(10, (rect.top - window.innerHeight / 2) * -0.018));
          heroMedia.style.setProperty('--hero-parallax', `${offset}px`);
        }
        botanicalOrnaments.forEach(ornament => {
          const rect = ornament.getBoundingClientRect();
          const offset = Math.max(-24, Math.min(24, (rect.top - window.innerHeight / 2) * -0.035));
          ornament.style.setProperty('--foliage-shift', `${offset}px`);
        });
        parallaxTicking = false;
      });
    }, { passive: true });
  }

  // Botão voltar ao topo
  const backTop = $('#backTop');
  const updateBackTop = () => backTop?.classList.toggle('visible', window.scrollY > 500);
  window.addEventListener('scroll', updateBackTop, { passive: true });
  updateBackTop();
  backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Guia interativo de materiais
  const materials = {
    plastico: {
      category: 'MATERIAL · PLÁSTICO', title: 'Plástico',
      photo: 'images/material-plastic.jpg',
      photoAlt: 'Garrafas plásticas prensadas para triagem',
      photoCaption: 'Garrafas PET reunidas para reaproveitamento.',
      intro: 'Muitas embalagens e frascos são recicláveis, mas a aceitação depende da coleta local.',
      how: 'Esvazie, retire restos de comida e enxágue só se for necessário. Deixe secar antes de guardar.',
      care: 'Plásticos flexíveis, tampas e rótulos podem ter regras próprias. Não misture com resíduos orgânicos.',
      example: 'Garrafas PET, frascos de limpeza e potes plásticos aceitos pelo serviço local.'
    },
    papel: {
      category: 'MATERIAL · PAPEL', title: 'Papel',
      photo: 'images/material-paper.jpg',
      photoAlt: 'Papel e papelão reunidos para triagem',
      photoCaption: 'Papel limpo e seco segue para triagem.',
      intro: 'Papel e papelão limpos e secos costumam ser aceitos na coleta seletiva.',
      how: 'Separe folhas, jornais e caixas. Dobre as caixas e mantenha tudo seco.',
      care: 'Papel engordurado, guardanapos sujos, papel higiênico usado e papel carbono não vão para a reciclagem comum.',
      example: 'Folhas de caderno, jornais, caixas de papelão e embalagens de papel limpas.'
    },
    vidro: {
      category: 'MATERIAL · VIDRO', title: 'Vidro',
      photo: 'images/material-glass.jpg',
      photoAlt: 'Garrafas de vidro reunidas em um ponto de coleta',
      photoCaption: 'Pontos de entrega ajudam a dar destino ao vidro.',
      intro: 'Garrafas e potes são aceitos em muitos sistemas, desde que preparados com cuidado.',
      how: 'Esvazie e retire restos de alimentos. Mantenha as peças inteiras sempre que puder.',
      care: 'Se quebrar, embale e identifique para evitar cortes. Espelhos, lâmpadas, cerâmicas e vidros especiais podem exigir outro destino.',
      example: 'Garrafas de bebidas e potes de conserva aceitos pela coleta da sua região.'
    },
    metal: {
      category: 'MATERIAL · METAL', title: 'Metal',
      photo: 'images/material-metal.jpg',
      photoAlt: 'Latas de alumínio separadas para triagem',
      photoCaption: 'Latas podem voltar à cadeia de produção.',
      intro: 'Latas e outras embalagens metálicas podem ser recicladas quando a coleta local as recebe.',
      how: 'Esvazie e retire o excesso de resíduos. Só amasse a lata se for seguro e ajudar no armazenamento.',
      care: 'Proteja bordas cortantes. Aerossóis e recipientes pressurizados exigem orientação específica.',
      example: 'Latas de alumínio ou aço e tampas metálicas aceitas pelo serviço local.'
    },
    organico: {
      category: 'RESÍDUO · ORGÂNICO', title: 'Resíduos orgânicos',
      photo: 'images/material-organic.jpg',
      photoAlt: 'Composto orgânico em uma composteira',
      photoCaption: 'Resíduos orgânicos podem retornar ao solo pela compostagem.',
      intro: 'Restos vegetais podem virar composto quando há um método adequado de compostagem.',
      how: 'Separe cascas, borra de café e folhas. Na composteira, siga as instruções do método e equilibre materiais úmidos e secos.',
      care: 'Carnes, laticínios, óleo e comida cozida dependem do método adotado. Não despeje resíduos em bueiros ou terrenos.',
      example: 'Cascas de frutas, borra de café e folhas secas adequadas à composteira.'
    }
  };
  $$('.material-button').forEach(button => button.addEventListener('click', () => {
    const item = materials[button.dataset.material];
    if (!item) return;
    $$('.material-button').forEach(btn => {
      const active = btn === button;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const materialDetail = $('.material-detail');
    materialDetail?.classList.remove('material-changing');
    void materialDetail?.offsetWidth;
    materialDetail?.classList.add('material-changing');
    $('#materialPhoto').src = item.photo;
    $('#materialPhoto').alt = item.photoAlt;
    $('#materialPhotoCaption').textContent = item.photoCaption;
    $('#materialCategory').textContent = item.category;
    $('#materialTitle').textContent = item.title;
    $('#materialIntro').textContent = item.intro;
    $('#materialHow').textContent = item.how;
    $('#materialCare').textContent = item.care;
    $('#materialExample').textContent = item.example;
    materialDetail?.setAttribute('aria-live', 'polite');
  }));

  // Desafio de sete dias: grava somente o estado dos checkboxes neste navegador
  const challengeChecks = $$('input[data-day]');
  const challengeStorageKey = 'ecoconsciente-desafio-v1';
  const progressCount = $('#progressCount');
  const progressBar = $('#challengeProgressBar');
  const progressTrack = $('#challengeProgress');
  const progressMessage = $('#progressMessage');
  let previousCompleted = null;
  function updateChallengeProgress() {
    const completed = challengeChecks.filter(input => input.checked).length;
    if (progressCount) {
      progressCount.textContent = completed;
      progressCount.classList.remove('count-pop');
      void progressCount.offsetWidth;
      progressCount.classList.add('count-pop');
    }
    if (completed === 7 && previousCompleted !== 7) {
      $('.progress-card')?.classList.remove('completion-celebrate');
      void $('.progress-card')?.offsetWidth;
      $('.progress-card')?.classList.add('completion-celebrate');
    }
    previousCompleted = completed;
    challengeChecks.forEach(input => input.closest('.challenge-item')?.classList.toggle('is-complete', input.checked));
    if (progressBar) progressBar.style.width = `${completed / 7 * 100}%`;
    if (progressTrack) progressTrack.setAttribute('aria-valuenow', String(completed));
    $('.progress-card')?.classList.toggle('is-finished', completed === 7);
    $('.challenge-layout')?.classList.toggle('challenge-finished', completed === 7);
    if (progressMessage) {
      progressMessage.classList.remove('progress-message-pop');
      void progressMessage.offsetWidth;
      progressMessage.classList.add('progress-message-pop');
      progressMessage.textContent = completed === 7
        ? 'Você completou a semana. Escolha os hábitos que quer levar adiante.'
        : completed >= 4
          ? 'Você já passou da metade. Siga no ritmo que funciona para você.'
          : completed > 0
            ? 'Boa largada. Marque outro desafio quando ele couber na sua rotina.'
            : 'Escolha uma ação para começar e marque quando colocar em prática.';
    }
    try { localStorage.setItem(challengeStorageKey, JSON.stringify(challengeChecks.map(input => input.checked))); } catch (_) {}
  }
  try {
    const saved = JSON.parse(localStorage.getItem(challengeStorageKey) || 'null');
    if (Array.isArray(saved)) challengeChecks.forEach((input, i) => { input.checked = Boolean(saved[i]); });
  } catch (_) {}
  challengeChecks.forEach(input => input.addEventListener('change', updateChallengeProgress));
  updateChallengeProgress();
  $('#resetChallenges')?.addEventListener('click', () => {
    challengeChecks.forEach(input => { input.checked = false; });
    updateChallengeProgress();
  });

  // Calculadora educativa: 20 g aproximados por garrafa PET de 500 ml
  const bottlesInput = $('#bottlesPerWeek');
  const foodInput = $('#foodPerWeek');
  const formatKg = value => `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`;
  const numberAnimations = new WeakMap();
  function animateValue(element, target, formatter) {
    if (!element) return;
    const previousFrame = numberAnimations.get(element);
    if (previousFrame) cancelAnimationFrame(previousFrame);
    const current = Number(element.dataset.numericValue || 0);
    const start = performance.now();
    const duration = reduceMotion ? 0 : 360;
    const frame = now => {
      const ratio = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      element.textContent = formatter(current + (target - current) * eased);
      if (ratio < 1) numberAnimations.set(element, requestAnimationFrame(frame));
      else { element.dataset.numericValue = String(target); numberAnimations.delete(element); }
    };
    numberAnimations.set(element, requestAnimationFrame(frame));
  }
  function updateCalculator() {
    const bottles = Number(bottlesInput?.value || 0);
    const food = Number(foodInput?.value || 0);
    const annualBottles = bottles * 52;
    const annualPlasticKg = annualBottles * 0.02;
    const annualFoodKg = food * 52;
    $('#bottlesValue').textContent = `${bottles} por semana`;
    $('#foodValue').textContent = `${food.toLocaleString('pt-BR')} kg por semana`;
    animateValue($('#annualBottles'), annualBottles, value => Math.round(value).toLocaleString('pt-BR'));
    animateValue($('#annualPlastic'), annualPlasticKg, value => formatKg(value));
    animateValue($('#annualFood'), annualFoodKg, value => formatKg(value));
    const setMeter = (selector, value, max) => {
      const meter = $(selector);
      if (meter) meter.style.width = `${Math.max(0, Math.min(100, value / max * 100))}%`;
    };
    setMeter('#bottlesMeter', annualBottles, 1040);
    setMeter('#plasticMeter', annualPlasticKg, 20.8);
    setMeter('#foodMeter', annualFoodKg, 260);
  }
  bottlesInput?.addEventListener('input', updateCalculator);
  foodInput?.addEventListener('input', updateCalculator);
  updateCalculator();

  // Quiz com feedback explicativo por pergunta
  const questions = [
    { q: 'O que ajuda a evitar desperdício antes mesmo de preparar a comida?', a: ['Conferir o que há em casa e planejar as refeições', 'Comprar mais porque o produto está em promoção', 'Escolher a embalagem maior sem saber quando será usada'], c: 0, correct: 'Ver o que já há em casa e planejar as refeições ajuda a comprar apenas o necessário e aproveitar melhor cada alimento.', incorrect: 'Uma promoção não evita desperdício se a comida não for usada. Primeiro, confira o que já há em casa e planeje as refeições.' },
    { q: 'O que a coleta seletiva faz — e o que ela não garante?', a: ['A separação facilita a triagem, mas a destinação depende da coleta local', 'Todo material separado segue automaticamente para reciclagem', 'Materiais limpos podem ser reciclados mesmo quando o serviço local não os recebe'], c: 0, correct: 'Separar facilita a triagem, mas a reciclagem depende dos materiais aceitos e do serviço disponível em cada local.', incorrect: 'A separação é importante, mas não garante sozinha a reciclagem. As regras e a estrutura de coleta variam de uma cidade para outra.' },
    { q: 'Ao escovar os dentes, qual hábito reduz o uso de água sem atrapalhar a higiene?', a: ['Deixar a torneira correr para enxaguar aos poucos', 'Fechar a torneira e abrir só na hora de enxaguar', 'Lavar a pia com água corrente depois da escovação'], c: 1, correct: 'Com a torneira fechada durante a escovação, a água fica disponível para o momento em que você realmente precisa dela.', incorrect: 'A água corrente sem necessidade aumenta o consumo. Fechar a torneira durante a escovação mantém a higiene e evita esse desperdício.' },
    { q: 'Antes de comprar algo novo, qual escolha pode prolongar o uso do que você já tem?', a: ['Ver se um objeto que já possui pode ser reparado ou cumprir a mesma função', 'Comprar o modelo mais novo porque promete maior eficiência', 'Escolher o item em promoção antes de comparar com o que já tem'], c: 0, correct: 'Verificar se algo pode ser reaproveitado ou consertado evita uma compra desnecessária e prolonga sua vida útil.', incorrect: 'Uma novidade ou um desconto não tornam a compra necessária. Vale começar pelo que você já tem e pela possibilidade de conserto.' },
    { q: 'A ODS 12, da Agenda 2030, trata de quê?', a: ['Ampliar a produção de itens descartáveis para facilitar o acesso', 'Promover padrões mais responsáveis de consumo e produção', 'Tratar a reciclagem como única etapa necessária da gestão de resíduos'], c: 1, correct: 'A ODS 12 propõe padrões sustentáveis de consumo e produção, com atenção ao uso de recursos e à redução de desperdícios.', incorrect: 'A meta vai além da reciclagem: também envolve como os produtos são feitos, os recursos usados e o que pode ser evitado.' },
    { q: 'Qual é o destino adequado para pilhas e baterias usadas?', a: ['A coleta comum, junto aos recicláveis', 'Um ponto de entrega que receba esse tipo de resíduo', 'O lixo comum, desde que estejam bem embaladas'], c: 1, correct: 'Pontos de entrega e sistemas de logística reversa recebem esses materiais para uma destinação adequada. Consulte as opções da sua região.', incorrect: 'Mesmo embaladas, pilhas e baterias não devem ir para a coleta comum. Procure um ponto de entrega que as receba.' },
    { q: 'Qual exemplo mostra reutilização, e não reciclagem?', a: ['Usar um pote limpo e intacto para guardar alimentos secos', 'Encaminhar o pote para virar matéria-prima em uma instalação', 'Trocar o pote por um organizador novo e descartar o antigo'], c: 0, correct: 'Ao dar outro uso ao pote sem transformar o material, você prolonga a vida útil do objeto: isso é reutilizar.', incorrect: 'Reutilizar é usar o mesmo objeto novamente. Transformar o material é reciclar; descartá-lo encerra o uso.' },
    { q: 'Como dividir a responsabilidade por padrões mais sustentáveis de produção e consumo?', a: ['Consumidores fazem escolhas, mas empresas e governos não têm responsabilidade direta', 'Só políticas públicas podem influenciar produção e consumo', 'Pessoas, empresas, governos e comunidades têm papéis diferentes e complementares'], c: 2, correct: 'As escolhas individuais contam, mas produção, políticas públicas e ações comunitárias também influenciam os resultados.', incorrect: 'Nenhum grupo resolve esse desafio sozinho. Consumidores, empresas, governos e comunidades têm papéis diferentes e complementares.' }
  ];
  let currentQuestion = 0;
  let score = 0;
  let answered = false;
  let quizCard = $('#quizCard');

  function drawQuiz() {
    quizCard.innerHTML = `<div class="quiz-meta"><span id="quizCounter"></span><span id="quizScore"></span></div><div class="quiz-track"><span id="quizBar"></span></div><h3 id="quizQuestion"></h3><div class="quiz-answers" id="quizAnswers"></div><div class="quiz-feedback" id="quizFeedback" aria-live="polite"></div><button class="button button-dark" id="quizNext" type="button" disabled>Próxima pergunta →</button>`;
    const question = $('#quizQuestion', quizCard);
    const answers = $('#quizAnswers', quizCard);
    const feedback = $('#quizFeedback', quizCard);
    const counter = $('#quizCounter', quizCard);
    const bar = $('#quizBar', quizCard);
    const scoreLabel = $('#quizScore', quizCard);
    const next = $('#quizNext', quizCard);

    function render() {
      quizCard.classList.remove('quiz-enter', 'quiz-result-enter', 'quiz-answer-correct', 'quiz-answer-wrong');
      void quizCard.offsetWidth;
      quizCard.classList.add('quiz-enter');
      const item = questions[currentQuestion];
      answered = false;
      counter.textContent = `Pergunta ${currentQuestion + 1} de ${questions.length}`;
      scoreLabel.textContent = `${score} ${score === 1 ? 'acerto' : 'acertos'}`;
      bar.style.width = `${(currentQuestion + 1) / questions.length * 100}%`;
      question.textContent = item.q;
      feedback.textContent = '';
      answers.innerHTML = '';
      item.a.forEach((answer, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'quiz-answer';
        button.textContent = answer;
        button.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          $$('.quiz-answer', answers).forEach((choice, i) => {
            choice.disabled = true;
            if (i === item.c) choice.classList.add('correct');
          });
          quizCard.classList.toggle('quiz-answer-correct', index === item.c);
          quizCard.classList.toggle('quiz-answer-wrong', index !== item.c);
          feedback.classList.remove('feedback-enter');
          void feedback.offsetWidth;
          feedback.classList.add('feedback-enter');
          if (index === item.c) {
            score++;
            feedback.innerHTML = `<strong>É isso.</strong> ${item.correct}`;
          } else {
            button.classList.add('incorrect');
            feedback.innerHTML = `<strong>Vale revisar.</strong> ${item.incorrect}`;
          }
          scoreLabel.textContent = `${score} ${score === 1 ? 'acerto' : 'acertos'}`;
          next.disabled = false;
        });
        answers.appendChild(button);
      });
      next.disabled = true;
      next.textContent = currentQuestion === questions.length - 1 ? 'Ver meu resultado →' : 'Continuar →';
    }

    function showResult() {
      const heading = score === questions.length
        ? 'Você conectou os pontos.'
        : score >= 6
          ? 'Boa leitura dos impactos.'
          : score >= 3
            ? 'Uma boa base para aprofundar.'
            : 'Um ponto de partida para explorar.';
      const message = score === questions.length
        ? 'Você reconheceu as práticas e os limites envolvidos. As explicações ajudam a levar esse olhar para outras escolhas.'
        : score >= 6
          ? 'Você já identifica várias relações entre consumo e ambiente. Reveja os comentários das questões que ficaram em dúvida.'
          : score >= 3
            ? 'Algumas situações ainda podem surpreender. Leia os comentários: eles mostram por que cada escolha faz diferença.'
            : 'Comece pelas explicações de cada resposta. Elas ajudam a reconhecer o impacto de escolhas comuns, sem exigir conhecimento prévio.';
      quizCard.classList.remove('quiz-enter', 'quiz-answer-correct', 'quiz-answer-wrong');
      quizCard.innerHTML = `<div class="quiz-result-final"><span class="eyebrow">RESULTADO DO QUIZ</span><h3>${heading}</h3><p class="quiz-result-score">${score} de ${questions.length} acertos</p><p>${message}</p><button class="button button-dark" id="quizAgain" type="button">Refazer o quiz ↻</button></div>`;
      quizCard.classList.add('quiz-result-enter');
      $('#quizAgain', quizCard).addEventListener('click', () => {
        currentQuestion = 0;
        score = 0;
        drawQuiz();
      });
    }

    next.addEventListener('click', () => {
      if (!answered) return;
      if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        render();
      } else {
        showResult();
      }
    });
    render();
  }

  $('#quizRestart')?.addEventListener('click', () => {
    currentQuestion = 0;
    score = 0;
    drawQuiz();
  });
  if (quizCard) drawQuiz();
});
