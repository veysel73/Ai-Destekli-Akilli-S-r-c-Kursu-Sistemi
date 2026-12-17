window.pageFormFields = {
  mesajlar: ['Alıcı türü', 'Kursiyer / eğitmen seçimi', 'Konu', 'Mesaj içeriği', 'Gönderim türü']
};

const openMessageForm = window.openForm;
window.openForm = function(name, fields) {
  openMessageForm(name, fields);
  const labels = [...document.querySelectorAll('#dialogFields label')];
  const isMessageForm = /mesaj|bildirim/i.test(name || '')
    || fields?.some(field => field === 'Alıcı türü' || field === 'Bildirim türü');
  if (!isMessageForm) return;

  const fieldClassByLabel = {
    'Alıcı türü': 'message-recipient-type',
    'Kursiyer / eğitmen seçimi': 'message-recipient-picker',
    'Kursiyer veya eğitmen': 'message-recipient-picker',
    'Konu': 'message-subject',
    'Mesaj içeriği': 'message-body',
    'Gönderim türü': 'message-send-type'
  };
  labels.forEach(label => {
    const fieldLabel = (label.dataset.fieldLabel || label.childNodes[0]?.textContent || '').trim();
    if (fieldClassByLabel[fieldLabel]) label.classList.add(fieldClassByLabel[fieldLabel]);
  });
  document.querySelector('#dialogFields')?.classList.add('message-composer-grid');

  document.querySelector('#dynamicForm')?.classList.add('message-create-form');
  document.querySelector('#formDialog')?.classList.add('message-create-form-dialog');
  labels.forEach(label => label.querySelectorAll('input, select, textarea').forEach(control => {
    control.required = true;
    control.setAttribute('aria-required', 'true');
  }));

  const replaceSelect = (labelText, placeholder, options) => {
    const label = labels.find(item => (item.dataset.fieldLabel || item.childNodes[0]?.textContent || '').trim() === labelText);
    const previous = label?.querySelector('input,select');
    if (!label || !previous) return;
    const select = document.createElement('select');
    select.className = 'field';
    select.required = true;
    select.setAttribute('aria-required', 'true');
    select.add(new Option(placeholder, ''));
    options.forEach(value => select.add(new Option(value, value)));
    previous.replaceWith(select);
  };

  replaceSelect('Alıcı türü', 'Tek kişi için tür seçin', ['Kursiyer', 'Eğitmen']);
  replaceSelect('Gönderim türü', 'Gönderim kapsamı', ['Kişiye özel']);
  replaceSelect('Bildirim türü', 'Bildirim türü seçin', ['Genel duyuru', 'Ödeme hatırlatması', 'Ders duyurusu', 'Sınav duyurusu']);
  replaceSelect('Alıcı seçimi', 'Alıcı seçin', ['Tüm kursiyerler', 'Tüm eğitmenler']);

  const recipientLabel = labels.find(item => ['Kursiyer / eğitmen seçimi', 'Kursiyer veya eğitmen'].includes((item.dataset.fieldLabel || item.childNodes[0]?.textContent || '').trim()));
  const recipientInput = recipientLabel?.querySelector('input');
  if (recipientInput) {
    const selectedNames = document.createElement('input');
    selectedNames.type = 'hidden';
    selectedNames.id = 'messageRecipient';
    recipientLabel.insertBefore(selectedNames, recipientInput);
    recipientInput.id = 'messageRecipientSearch';
    recipientInput.autocomplete = 'off';
    recipientInput.placeholder = 'İsim veya bilgiye göre filtrele...';
    recipientInput.setAttribute('aria-label', 'Kişi listesinde ara');
    const options = document.createElement('div');
    options.id = 'messageRecipientOptions';
    options.className = 'message-recipient-list';
    options.setAttribute('role', 'group');
    recipientInput.insertAdjacentElement('afterend', options);
    const chips = document.createElement('div');
    chips.id = 'messageRecipientChips';
    chips.className = 'message-recipient-chips';
    recipientInput.insertAdjacentElement('afterend', chips);
    const names = new Set();
    const listHeading = document.createElement('div');
    listHeading.className = 'message-recipient-list-heading';
    listHeading.innerHTML = '<strong><span id="messageRecipientListTitle">Kursiyer Listesi</span> <span id="messageRecipientCount">0 kişi seçildi</span></strong>';
    const selectAll = document.createElement('button');
    selectAll.type = 'button'; selectAll.className = 'button button-secondary'; selectAll.textContent = 'Tümünü Seç';
    listHeading.append(selectAll);
    recipientInput.insertAdjacentElement('beforebegin', listHeading);
    const renderNames = () => {
      selectedNames.value = [...names].join(', ');
      chips.replaceChildren(...[...names].map(name => {
        const chip = document.createElement('span');
        chip.className = 'message-recipient-chip';
        const text = document.createElement('span'); text.textContent = name;
        const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', `${name} alıcısını kaldır`);
        remove.addEventListener('click', () => { names.delete(name); renderNames(); });
        chip.append(text, remove);
        return chip;
      }));
      recipientLabel.dataset.selectedRecipients = JSON.stringify([...names]);
      recipientLabel.querySelector('#messageRecipientCount').textContent = `${names.size} kişi seçildi`;
      const visibleBoxes = [...options.querySelectorAll('input[type="checkbox"]')].filter(box => !box.closest('[hidden]'));
      const allVisibleSelected = visibleBoxes.length > 0 && visibleBoxes.every(box => names.has(box.value));
      selectAll.textContent = allVisibleSelected ? 'Seçimi Kaldır' : 'Tümünü Seç';
      options.querySelectorAll('input[type="checkbox"]').forEach(box => { box.checked = names.has(box.value); });
    };
    recipientInput.addEventListener('input', () => {
      const term = recipientInput.value.trim().toLocaleLowerCase('tr-TR');
      options.querySelectorAll('[data-recipient-name]').forEach(row => {
        row.hidden = !row.dataset.searchText.includes(term);
      });
      const visibleBoxes = [...options.querySelectorAll('input[type="checkbox"]')].filter(box => !box.closest('[hidden]'));
      selectAll.textContent = visibleBoxes.length && visibleBoxes.every(box => names.has(box.value)) ? 'Seçimi Kaldır' : 'Tümünü Seç';
    });
    options.addEventListener('change', event => {
      const checkbox = event.target.closest('input[type="checkbox"]');
      if (!checkbox) return;
      if (checkbox.checked) names.add(checkbox.value); else names.delete(checkbox.value);
      renderNames();
    });
    selectAll.addEventListener('click', () => {
      const boxes = [...options.querySelectorAll('input[type="checkbox"]')].filter(box => !box.closest('[hidden]'));
      const allSelected = boxes.length > 0 && boxes.every(box => names.has(box.value));
      boxes.forEach(box => allSelected ? names.delete(box.value) : names.add(box.value));
      renderNames();
    });
    recipientLabel._messageRecipientNames = names;
    recipientLabel._renderMessageRecipients = renderNames;
  }
  const recipientTypeLabel = labels.find(item => (item.dataset.fieldLabel || item.childNodes[0]?.textContent || '').trim() === 'Alıcı türü');
  const recipientType = recipientTypeLabel?.querySelector('select');
  if (recipientType) recipientType.id = 'messageRecipientType';
  const sendTypeLabel = labels.find(item => (item.dataset.fieldLabel || item.childNodes[0]?.textContent || '').trim() === 'Gönderim türü');
  const sendType = sendTypeLabel?.querySelector('select');
  if (recipientType && !recipientType.value) recipientType.value = 'Kursiyer';
  const updateRecipientMode = () => {
    const group = false;
    if (recipientInput) {
      recipientInput.required = false;
      recipientInput.disabled = Boolean(group);
      recipientLabel.hidden = Boolean(group);
      if (group) {
        recipientInput.value = '';
        recipientLabel._messageRecipientNames?.clear();
        recipientLabel._renderMessageRecipients?.();
      }
    }
    const options = document.querySelector('#messageRecipientOptions');
    if (options) options.replaceChildren();
    const listTitle = document.querySelector('#messageRecipientListTitle');
    if (listTitle && recipientType?.value) listTitle.textContent = `${recipientType.value} Listesi`;
    if (recipientType?.value) {
      if (options) options.innerHTML = '<div class="message-recipient-state">Kişiler yükleniyor…</div>';
      window.dispatchEvent(new CustomEvent('message-recipient-list-request', { detail: { type: recipientType.value } }));
    }
  };
  sendType?.addEventListener('change', updateRecipientMode);
  recipientType?.addEventListener('change', () => {
    recipientLabel?._messageRecipientNames?.clear();
    recipientLabel?._renderMessageRecipients?.();
    updateRecipientMode();
  });
  sendType.value = 'Kişiye özel';
  sendTypeLabel.hidden = true;
  sendTypeLabel.style.display = 'none';
  updateRecipientMode();

  document.querySelector('#dynamicForm')?.addEventListener('submit', event => {
    if (sendType?.value === 'Kişiye özel' && !(recipientLabel?._messageRecipientNames?.size)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      recipientInput?.focus();
      window.showToast?.('Mesaj göndermek için listeden en az bir kişi seçin.');
    }
  }, true);

  const messageLabel = labels.find(item => ['Mesaj', 'Mesaj içeriği'].includes((item.dataset.fieldLabel || item.childNodes[0]?.textContent || '').trim()));
  const messageInput = messageLabel?.querySelector('input');
  if (messageInput) {
    const textarea = document.createElement('textarea');
    textarea.className = 'field';
    textarea.rows = 4;
    textarea.required = true;
    textarea.setAttribute('aria-required', 'true');
    textarea.value = messageInput.value;
    messageInput.replaceWith(textarea);
  }
};

document.addEventListener('click', event => {
  const selectedTab = event.target.closest('.module-tabs [data-tab]');
  if (!selectedTab) return;
  document.querySelectorAll('.module-tabs [data-tab]').forEach(tab => {
    tab.setAttribute('aria-selected', String(tab === selectedTab));
  });
});
