window.onload = function () {
  const timeline = document.querySelector('#class-timeline');

  if (timeline) {
    const drawing = timeline.getContext('2d');
    drawing.font = '12px sans-serif';

    const classes = [
      ['10:30', 0],
      ['12:10', 62],
      ['15:10', 174]
    ];

    for (const [time, x] of classes) {
      drawing.fillStyle = '#235388';
      drawing.fillRect(x, 6, 54, 7);
      drawing.fillStyle = '#222';
      drawing.fillText(time, x, 30);
    }

    timeline.hidden = false;
  }

  const form = document.querySelector('#feedback-form');
  if (form) {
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
};
