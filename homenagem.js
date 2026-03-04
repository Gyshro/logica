const LONG_MESSAGE = `então, é que eu preciso de um quadro.
um quadro enorme, branco, infinito, porque quem inventou a matemática não teve a coragem de inventar um símbolo que realmente te descrevesse. afinal, que tipo de gênio decidiu que o infinito era só um oito deitado, quando você é um infinito em pé, andando por aí como se a lógica fosse só um detalhe?

eu até tento te resolver,
mas falho.
você não é problema de apostila. você não aceita gabarito.

e eu nem sou fã de números exatos, mas eu juro que te encontro nos decimais. te encontro nos detalhes mínimos, nas casas que não terminam, naquele resto que sempre sobra quando eu acho que entendi. você é a conta que dá certo mesmo quando eu erro, e ainda assim me deixa querendo refazer só pra ter o prazer de chegar de novo em você.

eu queria te colocar numa equação,
mas você escapa.
você não cabe em parênteses, não obedece regra de sinais, não aceita ser reduzida. quando tento simplificar, você fica ainda mais bonita como se fosse feita justamente do que não se pode diminuir.

às vezes eu penso que você é geometria.
porque tem ângulos em você que só aparecem quando a luz bate de um jeito específico. tem curvas que não se explicam, só se admiram. e tem retas… retas que eu nunca sigo, porque toda vez que eu tento ir direto ao ponto, você vira caminho. você é o tipo de figura que eu olho e entendo sem entender, como se a prova estivesse no olhar e não na fórmula.

e tem o teu sorriso…
teu sorriso é aquele teorema que ninguém prova direito mas todo mundo acredita. é quase uma lei: aparece, e o mundo reorganiza. eu fico tentando medir a distância entre mim e você como se fosse possível, mas sempre dá errado, porque toda vez que você chega perto, o resto do universo parece longe.

eu até tento fazer conta com você,
mas vira arte em matemática.
porque você não é soma nenhuma, é uma multiplicação. você não aumenta, você expande EXPONENCIALMENTE. e quando eu penso que já te somei ao meu dia, percebo que você já tinha se colocado nele há horas

acho que você seria um gráfico bonito,
do tipo que eu faço na minha usina de trabalho
uma função que sobe sem pressa, que não precisa de muita validação de ninguém e nem de einstein, mas que ainda assim deixa qualquer um olhando e pensando: “como é que isso pode ser tão certo assim?”

e no fim, quando eu tento te definir,
eu volto pro começo:
talvez você seja o meu único número favorito.
não porque eu te conte.
mas porque você é uma lógica exata pra mim.`;

const state = {
  activeShape: null,
  rulerDragging: false,
  rulerActivated: false,
  rulerStartX: 0,
  rulerOrigin: 0,
  typingStarted: false,
};

const dropZone = document.getElementById('dropZone');
const dropHint = document.getElementById('dropHint');
const shapes = Array.from(document.querySelectorAll('.shape'));
const ruler = document.getElementById('ruler');
const rulerTrack = document.getElementById('rulerTrack');
const measureReadout = document.getElementById('measureReadout');
const tributeImage = document.getElementById('tributeImage');
const tributeVideo = document.getElementById('tributeVideo');
const tenButton = document.getElementById('tenButton');
const finalScreen = document.getElementById('finalScreen');
const floatingNumbers = document.getElementById('floatingNumbers');
const typedMessage = document.getElementById('typedMessage');

function setupShapes() {
  shapes.forEach((shape) => {
    shape.addEventListener('dragstart', () => {
      state.activeShape = shape.dataset.shape;
      shape.classList.add('is-dragging');
    });

    shape.addEventListener('dragend', () => {
      shape.classList.remove('is-dragging');
    });

    shape.addEventListener('click', () => {
      dropHint.textContent = `${shape.dataset.shape}? Também não cabe.`;
      dropHint.style.borderColor = 'rgba(249, 115, 22, 0.6)';
      setTimeout(() => {
        dropHint.textContent = 'Nenhuma forma consegue traduzir essa beleza.';
        dropHint.style.borderColor = '';
      }, 1300);
    });
  });

  dropZone.addEventListener('dragover', (event) => {
    event.preventDefault();
    dropZone.style.borderColor = 'rgba(249, 115, 22, 0.8)';
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = '';
  });

  dropZone.addEventListener('drop', (event) => {
    event.preventDefault();
    dropZone.style.borderColor = '';

    const shape = state.activeShape || 'Forma';
    dropHint.textContent = `${shape} rejeitado: ainda pequeno para essa perfeição.`;
    dropHint.style.borderColor = 'rgba(249, 115, 22, 0.7)';

    setTimeout(() => {
      dropHint.textContent = 'Nenhuma forma consegue traduzir essa beleza.';
      dropHint.style.borderColor = '';
    }, 1600);
  });
}

function setupRuler() {
  const pointerDown = (event) => {
    if (state.rulerActivated) return;

    state.rulerDragging = true;
    state.rulerStartX = event.clientX;
    state.rulerOrigin = parseFloat(ruler.dataset.pos || '8');
    ruler.setPointerCapture(event.pointerId);
  };

  const pointerMove = (event) => {
    if (!state.rulerDragging || state.rulerActivated) return;

    const trackRect = rulerTrack.getBoundingClientRect();
    const rulerRect = ruler.getBoundingClientRect();
    const delta = event.clientX - state.rulerStartX;
    const min = 8;
    const max = trackRect.width - rulerRect.width - 8;
    const next = Math.max(min, Math.min(max, state.rulerOrigin + delta));

    ruler.style.left = `${next}px`;
    ruler.dataset.pos = String(next);

    const centerOfRuler = next + rulerRect.width / 2;
    const centerOfTrack = trackRect.width / 2;
    const distance = Math.abs(centerOfTrack - centerOfRuler);

    if (distance <= 18) {
      activateRulerSequence();
    }
  };

  const pointerUp = (event) => {
    if (!state.rulerDragging) return;

    state.rulerDragging = false;
    ruler.releasePointerCapture(event.pointerId);
  };

  ruler.addEventListener('pointerdown', pointerDown);
  ruler.addEventListener('pointermove', pointerMove);
  ruler.addEventListener('pointerup', pointerUp);
  ruler.addEventListener('pointercancel', pointerUp);
}

function activateRulerSequence() {
  if (state.rulerActivated) return;
  state.rulerActivated = true;

  ruler.style.left = '50%';
  ruler.style.transform = 'translateX(-50%)';
  ruler.style.cursor = 'default';
  ruler.setAttribute('aria-valuenow', '100');

  dropZone.classList.add('is-measuring');
  measureReadout.textContent = 'Medição iniciada…';

  let counter = 0;
  const runMeter = window.setInterval(() => {
    counter += Math.floor(Math.random() * 12) + 8;
    measureReadout.textContent = `Medição: ${counter.toLocaleString('pt-BR')} níveis… sem limites.`;

    if (counter > 9999) {
      window.clearInterval(runMeter);
      measureReadout.textContent = 'Resultado final: beleza infinita ♾️';
    }
  }, 90);

  switchMediaToVideo();

  window.setTimeout(() => {
    tenButton.classList.add('show');
  }, 3000);
}

function switchMediaToVideo() {
  tributeImage.style.display = 'none';
  tributeVideo.style.display = 'block';
  dropHint.textContent = 'Análise avançada em andamento…';

  const playAttempt = tributeVideo.play();
  if (playAttempt && typeof playAttempt.catch === 'function') {
    playAttempt.catch(() => {
      dropHint.textContent = 'Vídeo não encontrado ainda. Substitua em video.mp4';
    });
  }
}

function setupTenButton() {
  tenButton.addEventListener('click', () => {
    tenButton.style.display = 'none';
    finalScreen.classList.add('active');
    finalScreen.setAttribute('aria-hidden', 'false');
    createFloatingNumbers();

    if (!state.typingStarted) {
      state.typingStarted = true;
      typeMessage(LONG_MESSAGE, 22);
    }
  });
}

function createFloatingNumbers() {
  floatingNumbers.innerHTML = '';

  for (let i = 0; i < 34; i += 1) {
    const span = document.createElement('span');
    span.className = 'float-num';
    span.textContent = String((i * 7 + 3) % 10);
    span.style.left = `${Math.random() * 98}%`;
    span.style.top = `${Math.random() * 98}%`;
    span.style.fontSize = `${Math.random() * 56 + 14}px`;
    span.style.animationDelay = `${Math.random() * 8}s`;
    span.style.animationDuration = `${Math.random() * 18 + 12}s`;
    floatingNumbers.appendChild(span);
  }
}

function typeMessage(text, delayMs) {
  let idx = 0;
  typedMessage.textContent = '';

  const typeNext = () => {
    typedMessage.textContent += text[idx];
    idx += 1;

    if (idx < text.length) {
      const char = text[idx];
      const pause = char === '\n' ? delayMs * 8 : delayMs;
      window.setTimeout(typeNext, pause);
    }
  };

  typeNext();
}

setupShapes();
setupRuler();
setupTenButton();
