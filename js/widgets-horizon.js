const frame = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

export const horizonWidgets = {
  countdown: {
    name: 'Countdown',
    description: 'Count down to a date you choose.',
    icon: frame('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4m8-4v4M4 10h16m-8 3v4m-2-2h4"/>'),
    showName: true,
    size: '2x2',
    sizes: ['2x2', '4x2'],
    create: () => ({ date: '' }),
    mount(body, widget, api) {
      body.innerHTML = '<div class="hw-tile"><output class="hw-value"></output><input type="date" aria-label="Countdown target date"></div>';
      const date = body.querySelector('input');
      const value = body.querySelector('output');
      date.value = widget.data.date;
      const update = () => {
        const target = date.valueAsNumber;
        const now = new Date();
        const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        const days = Math.ceil((target - today) / 86400000);
        value.textContent = !Number.isFinite(days) ? 'Set a date' : days === 0 ? 'Today' :
          days > 0 ? `${days} ${days === 1 ? 'day' : 'days'}` : 'Finished';
      };
      date.addEventListener('change', () => {
        widget.data.date = date.value;
        api.save();
        update();
      });
      update();
    },
  },
  counter: {
    name: 'Counter',
    description: 'Keep a running tally with plus and minus.',
    icon: frame('<path d="M5 8h6m-3-3v6m5 5h6M5 19 19 5"/>'),
    showName: true,
    size: '2x2',
    sizes: ['2x2', '4x2'],
    create: () => ({ value: 0 }),
    mount(body, widget, api) {
      body.innerHTML = '<div class="hw-tile"><output class="hw-value" aria-live="polite"></output><div class="hw-controls"><button type="button" aria-label="Decrease count">−</button><button type="button" aria-label="Increase count">+</button></div></div>';
      const output = body.querySelector('output');
      const render = () => { output.textContent = widget.data.value.toLocaleString(); };
      const change = (amount) => {
        widget.data.value += amount;
        render();
        api.save();
      };
      const [down, up] = body.querySelectorAll('button');
      down.addEventListener('click', () => change(-1));
      up.addEventListener('click', () => change(1));
      render();
    },
  },
};
