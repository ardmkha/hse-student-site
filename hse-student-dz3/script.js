function drawSchedule() {
  const timeline = document.querySelector('#class-timeline');
  if (!timeline) {
    return;
  }

  const drawing = timeline.getContext('2d');
  if (!drawing) {
    return;
  }

  const classes = [
    ['10:30', 0],
    ['12:10', 62],
    ['15:10', 174]
  ];

  drawing.font = '12px sans-serif';
  for (const [time, x] of classes) {
    drawing.fillStyle = '#235388';
    drawing.fillRect(x, 6, 54, 7);
    drawing.fillStyle = '#222';
    drawing.fillText(time, x, 30);
  }
  timeline.hidden = false;
}

function setupFeedback() {
  const form = document.querySelector('#feedback-form');
  if (!form) {
    return;
  }

  const status = document.querySelector('#form-status');
  const email = document.querySelector('#email');
  const reply = form.elements.reply;
  const helpButton = document.querySelector('#show-help');
  const help = document.querySelector('#form-help');

  reply.addEventListener('change', function () {
    email.required = reply.checked;
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    status.value = 'Всё заполнено. Сообщение осталось на странице.';
  });

  form.addEventListener('input', function () {
    status.value = '';
  });

  form.addEventListener('reset', function () {
    email.required = false;
    status.value = '';
  });

  helpButton.addEventListener('click', function () {
    help.showModal();
  });

  document.querySelector('#check-form').disabled = false;
  helpButton.hidden = false;
}

function setupCampusMap() {
  const target = document.querySelector('#campus-map');
  if (!target) {
    return;
  }

  const status = document.querySelector('#campus-status');
  const ol = window.ol;
  if (!ol) {
    status.textContent = 'Карта не загрузилась. Адреса можно посмотреть по ссылке ниже.';
    return;
  }

  const buttons = [...document.querySelectorAll('.campus-buttons button')];
  const features = buttons.map(function (button, index) {
    const coordinates = [Number(button.dataset.lon), Number(button.dataset.lat)];
    return new ol.Feature({
      geometry: new ol.geom.Point(ol.proj.fromLonLat(coordinates)),
      index: index
    });
  });
  const points = new ol.source.Vector({ features: features });
  const markerStyle = new ol.style.Style({
    image: new ol.style.Circle({
      radius: 8,
      fill: new ol.style.Fill({ color: '#23578a' }),
      stroke: new ol.style.Stroke({ color: 'white', width: 2 })
    })
  });
  const selectedStyle = new ol.style.Style({
    image: new ol.style.Circle({
      radius: 10,
      fill: new ol.style.Fill({ color: '#a94b27' }),
      stroke: new ol.style.Stroke({ color: 'white', width: 2 })
    })
  });
  const view = new ol.View({ maxZoom: 19 });

  target.hidden = false;
  const map = new ol.Map({
    target: target,
    layers: [
      new ol.layer.Tile({ source: new ol.source.OSM() }),
      new ol.layer.Vector({ source: points, style: markerStyle })
    ],
    view: view
  });
  view.fit(points.getExtent(), { padding: [40, 35, 40, 35], maxZoom: 14 });

  let selected = null;
  function showCampus(index, zoomIn) {
    if (selected !== null) {
      buttons[selected].setAttribute('aria-pressed', 'false');
      features[selected].setStyle(undefined);
    }

    const button = buttons[index];
    const feature = features[index];
    button.setAttribute('aria-pressed', 'true');
    feature.setStyle(selectedStyle);
    status.textContent = button.textContent + ' — ' + button.dataset.address + '.';
    selected = index;

    if (zoomIn) {
      view.setCenter(feature.getGeometry().getCoordinates());
      view.setZoom(16);
    }
  }

  buttons.forEach(function (button, index) {
    button.disabled = false;
    button.addEventListener('click', function () {
      showCampus(index, true);
    });
  });

  map.on('singleclick', function (event) {
    const feature = map.forEachFeatureAtPixel(event.pixel, function (point) {
      return point;
    }, { hitTolerance: 6 });

    if (feature) {
      showCampus(feature.get('index'), false);
    }
  });
}

function findChatReply(message) {
  const groups = [
    {
      keywords: /^(привет|здравств)/,
      answers: [
        'Привет! Что хочешь узнать про Вышку?',
        'Привет. Можешь спросить про расписание или корпуса.'
      ]
    },
    {
      keywords: /^(расписан|заняти|лекци|пар(а|ы|у|е|ой|ам|ами|ах)?$)/,
      answers: [
        'Расписание лучше проверять перед парами. Время и аудитория иногда меняются.',
        'На главной есть пример учебного дня. Точное расписание зависит от программы и группы.',
        'Перед первой парой стоит сверить и время, и адрес корпуса.'
      ]
    },
    {
      keywords: /^(карт|корпус|кампус|адрес|метро|миэм|покров|вшэ)/,
      answers: [
        'На карте есть Покровка, МИЭМ и Школа дизайна. Нажми на метку, чтобы увидеть адрес.',
        'Выбери корпус под картой, и она приблизит нужное место.',
        'Полный список учебных зданий есть по ссылке под картой.'
      ]
    },
    {
      keywords: /^(учеб|семинар|задани|дедлайн|библиотек|экзамен|сесси|дз$)/,
      answers: [
        'Если тема сложная, можно записать вопросы и разобрать их на семинаре.',
        'Когда между парами есть окно, часть заданий удобно сделать в библиотеке.',
        'Я бы начал с конспекта и одного похожего примера.'
      ]
    }
  ];

  const words = message.toLowerCase().replaceAll('ё', 'е').split(/[^а-яa-z0-9]+/);
  const answers = [];
  for (const group of groups) {
    const matches = words.some(word => group.keywords.test(word));
    if (matches) {
      answers.push(...group.answers);
    }
  }

  if (answers.length) {
    return answers[Math.floor(Math.random() * answers.length)];
  }
}

function addChatMessage(log, sender, content) {
  const item = document.createElement('li');
  item.className = sender === 'Ты' ? 'chat-message own-message' : 'chat-message';
  const name = document.createElement('strong');
  name.textContent = sender;
  item.append(name);

  if (typeof content === 'string') {
    const text = document.createElement('p');
    text.textContent = content;
    item.append(text);
  } else {
    item.append(content);
  }

  log.append(item);
  log.scrollTop = log.scrollHeight;
}

function setupVoiceRecording(log) {
  const button = document.querySelector('#record-voice');
  const status = document.querySelector('#voice-status');
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder !== 'function') {
    status.textContent = 'Запись с микрофона здесь недоступна.';
    return;
  }

  let recorder = null;
  button.disabled = false;

  button.addEventListener('click', async function () {
    button.disabled = true;
    if (recorder?.state === 'recording') {
      recorder.stop();
      return;
    }

    let stream;
    status.textContent = 'Нужен доступ к микрофону.';
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recording = new MediaRecorder(stream);
      const chunks = [];
      let failed = false;

      recording.addEventListener('dataavailable', function (event) {
        if (event.data.size) {
          chunks.push(event.data);
        }
      });

      recording.addEventListener('error', function () {
        failed = true;
      });

      recording.addEventListener('stop', function () {
        stream.getTracks().forEach(track => track.stop());
        recorder = null;
        button.textContent = 'Записать голосовое';
        button.disabled = false;

        if (failed || !chunks.length) {
          status.textContent = 'Запись не сохранилась. Попробуй ещё раз.';
          return;
        }

        const voice = new Blob(chunks, { type: chunks[0].type || recording.mimeType });
        const player = document.createElement('audio');
        player.controls = true;
        player.src = URL.createObjectURL(voice);
        player.setAttribute('aria-label', 'Голосовое сообщение');
        addChatMessage(log, 'Ты', player);
        status.textContent = 'Голосовое добавлено в чат.';
      });

      recording.start();
      recorder = recording;
      button.textContent = 'Остановить и отправить';
      status.textContent = 'Идёт запись…';
      button.disabled = false;
    } catch (error) {
      stream?.getTracks().forEach(track => track.stop());
      button.disabled = false;
      status.textContent = error.name === 'NotAllowedError'
        ? 'Разреши доступ к микрофону в браузере.'
        : 'Не удалось включить микрофон.';
    }
  });

  window.addEventListener('pagehide', function () {
    recorder?.stream.getTracks().forEach(track => track.stop());
  });
}

function setupChat() {
  const form = document.querySelector('#chat-form');
  if (!form) {
    return;
  }

  const log = document.querySelector('#chat-messages');
  const input = document.querySelector('#chat-input');
  const status = document.querySelector('#chat-status');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const message = input.value.trim();
    if (!message) {
      status.textContent = 'Напиши сообщение.';
      input.focus();
      return;
    }

    addChatMessage(log, 'Ты', message);
    const reply = findChatReply(message);
    if (reply) {
      addChatMessage(log, 'Автор', reply);
      status.textContent = '';
    } else {
      status.textContent = 'Попробуй спросить про расписание, учёбу или корпуса.';
    }
    input.value = '';
    input.focus();
  });

  input.disabled = false;
  document.querySelector('#send-message').disabled = false;
  setupVoiceRecording(log);
}

window.onload = function () {
  drawSchedule();
  setupFeedback();
  setupChat();
  setupCampusMap();
};
