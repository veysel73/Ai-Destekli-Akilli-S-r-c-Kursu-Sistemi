(() => {
  // Live Server uses its own origin (usually localhost:5500). Do not redirect
  // those pages to the .NET API port; keep the automatic fallback only for
  // direct file:// previews where relative asset URLs cannot work correctly.
  if (location.protocol === 'file:') {
    const file = decodeURIComponent(location.pathname.replace(/\\/g, '/').split('/').filter(Boolean).at(-1) || 'index.html');
    const destination = new URL(file, 'http://localhost:5082/');
    destination.search = location.search;
    destination.hash = location.hash;
    location.replace(destination.href);
    return;
  }

  // The static site may be served by VS Code Live Server (port 5500), while
  // the database API remains on 5082. Keep UI navigation on Live Server and
  // send only API requests to the .NET service.
  const localHost = ['localhost', '127.0.0.1', '::1'].includes(location.hostname);
  // Baslat.ps1 binds Kestrel to localhost:5082. Use that same host even when
  // Live Server opened the page through 127.0.0.1:5500; otherwise the browser
  // can target a different loopback interface and every filter request fails.
  const apiOrigin = localHost ? 'http://127.0.0.1:5082' : location.origin;
  const apiUrl = path => new URL(path, apiOrigin).toString();

  const page = location.pathname.split('/').filter(Boolean).at(-1) || 'index.html';
  const section = page === 'index.html' ? 'dashboard' : page.replace('.html','');
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const toast = message => window.showToast?.(message);
  const storageKey = name => name === 'slots' ? 'rota-demo:shared:slots' : `rota-demo:${section}:${name}`;
  const memoryStore = new Map();
  const recordCache = new Map();
  const domainTableModules = new Set(['kursiyerler', 'egitmenler', 'araclar', 'takvim', 'talepler', 'finans', 'egitim', 'mesajlar']);
  const read = name => { try { const saved=localStorage.getItem(storageKey(name)); return saved?JSON.parse(saved):memoryStore.get(name)||[]; } catch { return memoryStore.get(name) || []; } };
  const write = (name, value) => { memoryStore.set(name, value); try { localStorage.setItem(storageKey(name), JSON.stringify(value)); } catch { /* Restricted file previews fall back to session memory. */ } };
  const clean = value => (value || '').toString().trim();
  const getFormValues = form => $$('#dialogFields label', form).map(label => {
    const controls = $$('input,select,textarea', label);
    const checked = controls.filter(control => control.type === 'checkbox' && control.checked).map(control => control.value);
    return {
      label: label.dataset.fieldLabel || label.childNodes[0]?.textContent?.trim() || '',
      value: checked.length ? checked.join(',') : clean(controls.find(control => control.type !== 'checkbox')?.value),
    };
  });
  const initials = name => clean(name).split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toLocaleUpperCase('tr-TR') || 'YK';
  const esc = value => clean(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
  const detailTabs = ['Genel', 'Eğitim', 'Dersler', 'Sınavlar', 'Ödemeler', 'Belgeler', 'İşlem geçmişi'];
  const normalized = value => clean(value).toLocaleLowerCase('tr-TR');
  const recordFields = record => Array.isArray(record?.payload?.values) ? record.payload.values : [];
  const fieldValue = (fields, ...labels) => {
    const wanted = labels.map(normalized);
    return fields.find(item => wanted.includes(normalized(item.label)))?.value || '';
  };

  async function refreshStudentStats() {
    if (section !== 'kursiyerler') return;
    try {
      const response = await fetch(apiUrl('/api/students/summary'));
      if (!response.ok) return;
      const summary = await response.json();
      const stats = $$('.stat-card');
      for (const card of stats) {
        const label = normalized($('.stat-label', card)?.textContent);
        const value = $('.stat-value', card);
        if (!value) continue;
        if (label === normalized('Toplam kursiyer')) value.textContent = summary.total;
        if (label === normalized('Aktif eğitimde')) value.textContent = summary.inTraining;
        if (label === normalized('Bu ay yeni kayıt')) value.textContent = summary.thisMonth;
      }
    } catch (error) { console.warn('Kursiyer sayıları veritabanından alınamadı:', error); }
  }

  function renderDetailFields(fields, emptyMessage) {
    const grid = $('#courseDetailGrid');
    if (!grid) return;
    const visible = fields.filter(item => clean(item.label) && clean(item.value));
    grid.innerHTML = visible.length
      ? visible.map(item => `<div><small>${esc(item.label)}</small><b>${esc(item.value)}</b></div>`).join('')
      : `<p class="detail-empty">${esc(emptyMessage)}</p>`;
  }

  async function renderStudentDetailTab(tabName, record, fullName) {
    const grid = $('#courseDetailGrid');
    if (!grid) return;
    grid.dataset.tab = tabName;
    const fields = recordFields(record);

    if (tabName === 'Genel') {
      renderDetailFields(fields, 'Bu kayıt için ek bilgi bulunmuyor.');
      return;
    }
    if (tabName === 'Eğitim') {
      const education = fields.filter(item => /ehliyet|sınıf|kayıt tarihi|eğitmen|kurs ücreti|eğitim|durum|açıklama|notlar/i.test(item.label));
      renderDetailFields(education, 'Eğitim bilgisi eklenmemiş.');
      return;
    }
    if (tabName === 'Belgeler') {
      renderDetailFields(fields.filter(item => /belge|dosya|rapor|fotoğraf/i.test(item.label)), 'Bu kursiyere henüz belge eklenmemiş.');
      return;
    }
    if (tabName === 'İşlem geçmişi') {
      renderDetailFields([
        { label: 'Kayıt durumu', value: record?.status || 'Aktif' },
        { label: 'Oluşturulma', value: record?.createdAt ? new Date(record.createdAt).toLocaleString('tr-TR') : 'Bilgi yok' },
        { label: 'Son güncelleme', value: record?.updatedAt ? new Date(record.updatedAt).toLocaleString('tr-TR') : 'Bilgi yok' },
      ], 'İşlem geçmişi bulunmuyor.');
      return;
    }

    const relatedModule = tabName === 'Dersler' ? 'takvim' : tabName === 'Ödemeler' ? 'finans' : 'egitim';
    grid.innerHTML = '<p class="detail-empty">İlgili kayıtlar yükleniyor…</p>';
    try {
      const response = await fetch(apiUrl(`/api/records/${relatedModule}?limit=1000`));
      if (!response.ok) throw new Error('İlgili kayıtlar alınamadı.');
      const records = await response.json();
      if (!grid.isConnected || grid.dataset.tab !== tabName) return;
      const personName = normalized(fullName);
      const related = records.filter(item => {
        const payload = item.payload || {};
        if (normalized(payload.personName) === personName) return true;
        return recordFields(item).some(field => {
          const label = normalized(field.label);
          const value = normalized(field.value);
          return (label.includes('kursiyer') || label.includes('ilgili kişi') || label.includes('alıcı'))
            && value === personName;
        });
      });
      if (related.length) {
        grid.innerHTML = related.map(item => {
          const values = recordFields(item).filter(field => clean(field.value));
          return `<article class="detail-related"><strong>${esc(item.title || 'İlgili kayıt')}</strong>${values.map(field => `<div><small>${esc(field.label)}</small><span>${esc(field.value)}</span></div>`).join('')}</article>`;
        }).join('');
      } else {
        renderDetailFields([], tabName === 'Dersler' ? 'Bu kursiyer için henüz ders kaydı yok.' : tabName === 'Ödemeler' ? 'Bu kursiyer için henüz ödeme kaydı yok.' : 'Bu kursiyerle eşleşen sınav kaydı yok.');
      }
    } catch (error) {
      if (grid.isConnected && grid.dataset.tab === tabName)
        renderDetailFields([], error?.message || 'İlgili kayıtlar yüklenemedi.');
    }
  }

  function openStudentDetails(row) {
    const id = row?.dataset.demoId || '';
    const record = recordCache.get(id) || { id, payload: { values: [] } };
    let fields = recordFields(record);
    if (!fields.length) {
      const headers = $$('thead th', row.closest('table'));
      fields = $$('td', row).slice(0, -1).map((cell, index) => ({
        label: clean(headers[index]?.textContent) || `Alan ${index + 1}`,
        value: clean(cell.innerText),
      }));
    }
    const rowName = clean($('.person-cell strong', row)?.textContent) || 'Kursiyer';
    const firstName = fieldValue(fields, 'Ad', 'Adı');
    const lastName = fieldValue(fields, 'Soyad', 'Soyadı');
    const fullName = [firstName, lastName].filter(Boolean).join(' ') || rowName;

    const form = $('#dynamicForm');
    delete form.dataset.viewMode;
    openForm(`${fullName} · Detay`, []);
    form.dataset.viewMode = 'details';
    form.dataset.recordId = id;
    $('#dialogEyebrow').textContent = 'KURSİYER BİLGİLERİ';
    $('button[type="submit"]', form).hidden = true;
    $('#dialogFields').innerHTML = `
      <div class="detail-profile"><div class="avatar avatar-sky">${esc(initials(fullName))}</div><div><strong>${esc(fullName)}</strong><small>${esc(fieldValue(fields, 'Ehliyet sınıfı', 'Sınıf') || 'Ehliyet sınıfı belirtilmemiş')} · ${esc(fieldValue(fields, 'Kayıt tarihi') || 'Kayıt tarihi belirtilmemiş')}</small></div></div>
      <div class="detail-tabs" role="tablist">${detailTabs.map((tab, index) => `<button type="button" role="tab" aria-selected="${index === 0}" class="${index === 0 ? 'selected' : ''}" data-course-detail-tab="${esc(tab)}">${esc(tab)}</button>`).join('')}</div>
      <div class="detail-grid" id="courseDetailGrid" role="tabpanel"></div>`;
    renderStudentDetailTab('Genel', record, fullName);
  }

  async function loadInstructorChoices() {
    if (section !== 'kursiyerler') return;
    delete $('#dynamicForm')?.dataset.viewMode;
    delete $('#dynamicForm')?.dataset.recordId;
    const label = $$('#dialogFields label').find(item => normalized(item.childNodes[0]?.textContent).includes('atanan eğitmen'));
    const previous = $('input,select', label);
    if (!label || !previous) return;
    const selected = previous.value || '';
    const select = document.createElement('select');
    select.className = 'field instructor-select';
    select.required = previous.required;
    if (select.required) select.setAttribute('aria-required', 'true');
    select.innerHTML = '<option value="">Eğitmen seçin</option>';
    previous.replaceWith(select);
    try {
      const response = await fetch(apiUrl('/api/instructors'));
      if (!response.ok) throw new Error('Eğitmen listesi alınamadı.');
      const names = await response.json();
      names.forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        select.append(option);
      });
      if (selected && !names.includes(selected)) {
        const option = document.createElement('option');
        option.value = selected;
        option.textContent = selected;
        select.append(option);
      }
      select.value = selected;
      if (!names.length) select.options[0].textContent = 'Kayıtlı eğitmen bulunamadı';
    } catch (error) {
      select.options[0].textContent = 'Eğitmen listesi yüklenemedi';
      console.error(error);
    }
  }

  let scheduleOptionsPromise;
  function getScheduleOptions() {
    if (!scheduleOptionsPromise) scheduleOptionsPromise = fetch(apiUrl('/api/schedule/options'))
      .then(response => { if (!response.ok) throw new Error('Yeni ders seçenekleri API’si yok.'); return response.json(); })
      .catch(async () => {
        const getRecords = async module => {
          const response = await fetch(apiUrl(`/api/records/${module}?limit=1000`));
          if (!response.ok) throw new Error(`${module} listesi alınamadı.`);
          return response.json();
        };
        const [students, instructors, vehicles] = await Promise.all([
          getRecords('kursiyerler'), getRecords('egitmenler'), getRecords('araclar'),
        ]);
        const value = (record, label) => record.payload?.values?.find(item => normalized(item.label) === normalized(label))?.value || '';
        return {
          students: students.map(record => ({ id: record.id, name: record.title })).filter(item => item.name),
          instructors: instructors.map(record => ({ id: record.id, name: record.title })).filter(item => item.name),
          vehicles: vehicles.map(record => {
            const plate = value(record, 'Plaka');
            return { id: record.id, plate, label: [plate, record.title].filter(Boolean).join(' · ') };
          }).filter(item => item.plate),
        };
      }).catch(error => {
        scheduleOptionsPromise = undefined;
        // Keep the calendar filters usable when the page has demo lessons but
        // the SQL API is temporarily unavailable. Database records still take
        // precedence whenever the endpoint succeeds.
        if (section === 'takvim') {
          const students = new Map(); const instructors = new Map(); const vehicles = new Map();
          $$('.calendar-event').forEach(event => {
            const student = clean($('strong', event)?.textContent);
            const details = clean($('small', event)?.textContent).split('·').map(value => value.trim());
            const instructor = details[0] || ''; const plate = details[1] || '';
            if (student) students.set(student, { id: `demo-student-${student}`, name: student });
            if (instructor) instructors.set(instructor, { id: `demo-instructor-${instructor}`, name: instructor });
            if (plate) vehicles.set(plate, { id: `demo-vehicle-${plate}`, plate, label: plate });
          });
          return { students: [...students.values()], instructors: [...instructors.values()], vehicles: [...vehicles.values()] };
        }
        throw new Error('Eğitmen, kursiyer ve araç filtreleri veritabanından yüklenemedi. API bağlantısını kontrol edin.');
      });
    return scheduleOptionsPromise;
  }
  function fillSelect(select, placeholder, options, valueOf, labelOf) {
    if (!select) return;
    const current = select.value;
    const previous = normalized(current).startsWith('tüm ') ? '' : current;
    select.replaceChildren(new Option(placeholder, ''));
    options.forEach(item => select.add(new Option(labelOf(item), valueOf(item))));
    if (previous && ![...select.options].some(option => option.value === previous))
      select.add(new Option(previous, previous));
    select.value = previous;
  }
  function setScheduleFilters(options) {
    const filters = $$('.calendar-toolbar .filter-row > select');
    fillSelect(filters[0], 'Tüm eğitmenler', options.instructors, item => item.name, item => item.name);
    fillSelect(filters[1], 'Tüm kursiyerler', options.students, item => item.name, item => item.name);
    fillSelect(filters[2], 'Tüm araçlar', options.vehicles, item => item.plate, item => item.label);
    applyFilters();
  }
  function setScheduleFormOptions(options) {
    const labels = $$('#dialogFields label');
    const findLabel = name => labels.find(label => normalized(label.dataset.fieldLabel || label.childNodes[0]?.textContent) === normalized(name));
    const setAutocomplete = (label, listId, placeholder, entries) => {
      const previous = $('input,select', label);
      if (!previous) return;
      const input = previous.tagName === 'INPUT' ? previous : document.createElement('input');
      input.type = 'text';
      input.className = 'field';
      input.placeholder = placeholder;
      input.setAttribute('autocomplete', 'off');
      input.setAttribute('list', listId);
      if (input !== previous) { input.value = previous.value; previous.replaceWith(input); }
      let list = $(`#${listId}`);
      if (!list) { list = document.createElement('datalist'); list.id = listId; input.after(list); }
      list.replaceChildren(...entries.map(item => new Option(item.name, item.name)));
    };
    setAutocomplete(findLabel('Kursiyer'), 'scheduleStudentOptions', 'Kursiyer yazın veya seçin', options.students);
    setAutocomplete(findLabel('Eğitmen'), 'scheduleInstructorOptions', 'Eğitmen yazın veya seçin', options.instructors);
    const vehicleLabel = findLabel('Araç / plaka');
    const vehicleControl = $('input,select', vehicleLabel);
    if (vehicleControl) {
      const select = vehicleControl.tagName === 'SELECT' ? vehicleControl : document.createElement('select');
      select.className = 'field';
      const selected = vehicleControl.value;
      if (select !== vehicleControl) vehicleControl.replaceWith(select);
      fillSelect(select, 'Araç seçin (isteğe bağlı)', options.vehicles, item => item.plate, item => item.label);
      select.value = selected;
    }
  }
  function configurePaymentForm() {
    if (section !== 'finans' || !normalized($('#dialogTitle')?.textContent).includes('ödeme')) return;
    setFinanceFormLayout();
    const labels = $$('#dialogFields label');
    const findLabel = name => labels.find(label => normalized(label.dataset.fieldLabel || label.childNodes[0]?.textContent) === normalized(name));
    const setPaymentSelect = (labelName, placeholder, values) => {
      const label = findLabel(labelName);
      const previous = $('input,select', label);
      if (!label || !previous) return;
      const selected = previous.value;
      const select = document.createElement('select');
      select.className = 'field';
      select.required = true;
      select.add(new Option(placeholder, ''));
      // Keep an existing historical status editable without offering it on new payments.
      if (selected && !values.includes(selected)) select.add(new Option(selected, selected));
      values.forEach(value => select.add(new Option(value, value)));
      previous.replaceWith(select);
      select.value = values.includes(selected) ? selected : '';
    };
    setPaymentSelect('Ödeme yöntemi', 'Ödeme yöntemi seçin', ['Nakit', 'Banka kartı', 'Havale / EFT']);
    setPaymentSelect('Ödeme durumu', 'Ödeme durumu seçin', ['Tahsil edildi', 'Bekliyor', 'İptal edildi']);

    const studentLabel = findLabel('Kursiyer');
    const previous = $('input,select', studentLabel);
    if (!studentLabel || !previous) return;
    const input = previous.tagName === 'INPUT' ? previous : document.createElement('input');
    input.type = 'text';
    input.className = 'field';
    input.placeholder = 'Kursiyer yazın veya seçin';
    input.autocomplete = 'off';
    input.setAttribute('list', 'paymentStudentOptions');
    input.required = true;
    if (input !== previous) { input.value = previous.value; previous.replaceWith(input); }
    let list = $('#paymentStudentOptions');
    if (!list) { list = document.createElement('datalist'); list.id = 'paymentStudentOptions'; input.after(list); }
    getScheduleOptions().then(options => {
      list.replaceChildren(...options.students.map(student => new Option(student.name, student.name)));
    }).catch(error => {
      console.error(error);
      toast('Kursiyer önerileri veritabanından alınamadı.');
    });
  }
  function configureEducationContentForm() {
    if (section !== 'egitim' || !normalized($('#dialogTitle')?.textContent).includes('içerik')) return;
    const definitions = [
      ['Kategori / konu', ['Trafik ve çevre', 'İlk yardım', 'Araç tekniği', 'Trafik adabı', 'Trafik mevzuatı', 'Sınav hazırlığı']],
      ['İçerik türü', ['PDF dokümanı', 'Video dersi', 'Görsel materyal', 'Metin / bağlantı']],
      ['Yayın durumu', ['Taslak', 'Yayında', 'Arşivlendi']],
    ];
    for (const [labelName, values] of definitions) {
      const label = $$('#dialogFields label').find(item => normalized(item.dataset.fieldLabel || item.childNodes[0]?.textContent) === normalized(labelName));
      const control = $('input,select', label);
      if (!label || !control) continue;
      if (control.tagName === 'SELECT' && values.every(value => [...control.options].some(option => option.value === value))) continue;
      const current = control.value;
      const select = document.createElement('select'); select.className = 'field'; select.required = true;
      select.add(new Option('Seçiniz', ''));
      values.forEach(value => select.add(new Option(value, value)));
      if (current && !values.includes(current)) select.add(new Option(`Mevcut: ${current}`, current));
      control.replaceWith(select);
      select.value = current || '';
    }
  }
  function configureStudentEducationStatus() {
    if (section !== 'kursiyerler') return;
    const title = normalized($('#dialogTitle')?.textContent);
    if (!title.includes('kursiyer') && !title.includes('kaydı düzenle')) return;
    const label = $$('#dialogFields label').find(item => normalized(item.dataset.fieldLabel || item.childNodes[0]?.textContent).includes('eğitim durumu'));
    const previous = $('input,select', label);
    if (!label || !previous) return;
    const choices = ['Yeni kayıt', 'Teorik eğitimde', 'Direksiyon eğitiminde', 'Sınav aşamasında', 'Tamamlandı', 'Ayrıldı'];
    if (previous.tagName === 'SELECT' && choices.every(value => [...previous.options].some(option => option.value === value))) return;
    const selected = previous.value;
    const select = document.createElement('select'); select.className = 'field';
    select.add(new Option('Eğitim durumu seçin', ''));
    choices.forEach(value => select.add(new Option(value, value)));
    if (selected && !choices.includes(selected)) select.add(new Option(`Mevcut: ${selected}`, selected));
    previous.replaceWith(select);
    select.value = selected && [...select.options].some(option => option.value === selected) ? selected : '';
  }
  const educationDialogObserver = new MutationObserver(() => {
    if ($('#formDialog')?.open) configureEducationContentForm();
    if ($('#formDialog')?.open) configureStudentEducationStatus();
  });
  const educationFields = $('#dialogFields');
  if (educationFields) educationDialogObserver.observe(educationFields, { childList: true, subtree: true });
  function configureExpenseStudentSuggestions() {
    if (section !== 'finans' || !normalized($('#dialogTitle')?.textContent).includes('gider')) return;
    setFinanceFormLayout();
    const label = $$('#dialogFields label').find(item => normalized(item.dataset.fieldLabel || item.childNodes[0]?.textContent).includes('araç / ilgili gider kalemi'));
    const previous = $('input,select', label);
    if (!label || !previous) return;
    const input = previous.tagName === 'INPUT' ? previous : document.createElement('input');
    input.type = 'text'; input.className = 'field'; input.placeholder = 'Plaka, servis veya gider kalemi girin';
    input.autocomplete = 'off'; input.removeAttribute('list');
    if (input !== previous) { input.value = previous.value; previous.replaceWith(input); }
  }
  function setFinanceFormLayout() {
    const form = $('#dynamicForm');
    const dialog = $('#formDialog');
    form?.classList.add('finance-record-form');
    dialog?.classList.add('finance-record-form-dialog');
    $$('#dialogFields label').forEach(label => {
      const labelText = normalized(label.dataset.fieldLabel || label.childNodes[0]?.textContent);
      label.querySelectorAll('input,select,textarea').forEach(control => {
        const optional = labelText === normalized('Açıklama');
        control.required = !optional;
        if (optional) control.removeAttribute('aria-required');
        else control.setAttribute('aria-required', 'true');
      });
    });
  }
  if (section === 'takvim') {
    getScheduleOptions().then(setScheduleFilters).catch(error => { console.error(error); toast(error.message); });
    // Retry on interaction if the page was opened before the local API started.
    let filterRetryPending = false;
    const retryScheduleFilters = () => {
      if (filterRetryPending) return;
      filterRetryPending = true;
      getScheduleOptions().then(setScheduleFilters).catch(error => { console.error(error); toast(error.message); })
        .finally(() => { filterRetryPending = false; });
    };
    $$('.calendar-toolbar .filter-row > select').forEach(select => {
      select.addEventListener('focus', retryScheduleFilters, { once: false });
      select.addEventListener('pointerdown', retryScheduleFilters, { once: false });
    });
    document.addEventListener('click', event => {
      if (event.target.closest('#primaryAction, [data-open-form], [data-rowaction="Düzenle"]'))
        setTimeout(() => getScheduleOptions().then(setScheduleFormOptions).catch(error => { console.error(error); toast(error.message); }), 0);
    }, true);
  }

  document.addEventListener('click', event => {
    if (section === 'kursiyerler') {
      if (event.target.closest('#primaryAction, [data-open-form], [data-rowaction="Düzenle"]'))
        setTimeout(loadInstructorChoices, 0);
      const detailAction = event.target.closest('[data-rowaction="Görüntüle"]');
      if (detailAction) {
        event.preventDefault();
        event.stopImmediatePropagation();
        openStudentDetails(detailAction.closest('tr'));
        return;
      }
      const tab = event.target.closest('[data-course-detail-tab]');
      if (tab) {
        event.preventDefault();
        event.stopImmediatePropagation();
        $$('.detail-tabs [data-course-detail-tab]').forEach(button => {
          const selected = button === tab;
          button.classList.toggle('selected', selected);
          button.setAttribute('aria-selected', String(selected));
        });
        const record = recordCache.get($('#dynamicForm')?.dataset.recordId) || {};
        const fullName = $('.detail-profile strong')?.textContent || 'Kursiyer';
        renderStudentDetailTab(tab.dataset.courseDetailTab, record, fullName);
        return;
      }
    }
  }, true);
  const stableGuid = value => {
    let a = 0x811c9dc5, b = 0x9e3779b9;
    for (const char of value) { a = Math.imul(a ^ char.charCodeAt(0), 0x01000193); b = Math.imul(b ^ char.charCodeAt(0), 0x85ebca6b); }
    const hex = (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0') + (Math.imul(a ^ b, 0xc2b2ae35) >>> 0).toString(16).padStart(8, '0') + (Math.imul(b ^ a, 0x27d4eb2f) >>> 0).toString(16).padStart(8, '0');
    return `${hex.slice(0,8)}-${hex.slice(8,12)}-5${hex.slice(13,16)}-a${hex.slice(17,20)}-${hex.slice(20,32)}`;
  };

  function appendRow(values, record = {}) {
    const activeView = $('.module-view.selected') || $('#pageContent');
    const tbody = section === 'mesajlar'
      ? (record.recordType === 'bildirim' ? $('#msg-notifications table tbody') : $('#msg-out table tbody'))
      : $('table tbody', activeView);
    if (!tbody && section === 'mesajlar') {
      const list = $('.inbox-list');
      if (!list) return;
      const item = document.createElement('button'); item.className = 'inbox-item'; item.dataset.demoId = record.id || '';
      item.innerHTML = `<div class="person-cell"><div class="avatar avatar-sky">${esc(initials(values[1]?.value || values[0]?.value))}</div><div><strong>${esc(values[1]?.value || values[0]?.value || 'Yeni alıcı')}</strong><small>${esc(values[2]?.value || values[3]?.value || 'Yeni mesaj')}</small></div></div><time>Şimdi</time>`;
      list.prepend(item); item.addEventListener('click', () => { const bubble = $('.message-bubble p'); if (bubble) bubble.textContent = values[3]?.value || 'Yeni mesaj taslağı'; });
      return;
    }
    if (!tbody && section === 'takvim') {
      const date = values.find(item => /tarih/i.test(item.label))?.value;
      const time = values.find(item => /başlangıç saati/i.test(item.label))?.value;
      const student = values.find(item => /kursiyer/i.test(item.label))?.value || 'Yeni kursiyer';
      const instructor = values.find(item => /eğitmen/i.test(item.label))?.value || 'Eğitmen ataması';
      const grid = $('.week-grid');
      if (!date || !time || !grid) return;
      const day = (new Date(`${date}T12:00:00`).getDay() + 6) % 7;
      const dayColumn = Math.min(day, 6);
      const hour = Number(time.slice(0,2));
      const row = $$('.week-row', grid).find(item => Number($('time', item)?.textContent.slice(0,2)) === hour) || $('.week-row', grid);
      const slot = row?.children[dayColumn + 1];
      if (slot) slot.insertAdjacentHTML('beforeend', `<div class="calendar-event event-1"><strong>${esc(student)}</strong><small>${esc(instructor)} · ${esc(values.find(item => /araç/i.test(item.label))?.value || 'Araç bekliyor')}</small><button class="event-detail">Ders detayları</button></div>`);
      return;
    }
    if (!tbody && section === 'egitim') {
      const cards = $('.content-cards', activeView);
      if (cards) {
        cards.insertAdjacentHTML('afterbegin', `<article class="content-card"><span class="stat-icon icon-blue">▤</span><strong>${esc(values[0]?.value || 'Yeni içerik')}</strong><small>${esc(values[1]?.value || values[2]?.value || 'Taslak içerik')}</small><button class="text-link" data-content-open>Düzenle →</button></article>`);
        return;
      }
      if (activeView?.id === 'edu-exams') {
        if (record.recordType === 'soru') {
          toast('Soru oluşturuldu ve onaya gönderildi. Onaylandıktan sonra sınavlarda seçilebilir.');
          return;
        }
        const builder = $('.exam-builder', activeView);
        const card = document.createElement('div'); card.className='exam-created';
        card.innerHTML=`<strong>${esc(values[0]?.value || 'Yeni deneme sınavı')}</strong><span>${esc(values[1]?.value || 'Konu belirlenmedi')} · ${esc(values[2]?.value || '20')} soru · ${esc(values[3]?.value || '30')} dk</span><button class="button button-secondary" data-publish-exam>Yayınla</button>`;
        builder?.append(card);
        return;
      }
      return;
    }
    if (!tbody && section === 'raporlar') {
      const result = document.createElement('article'); result.className='panel report-result';
      result.innerHTML=`<div class="panel-heading"><div><h2>${esc(values[0]?.value || 'Yeni rapor')}</h2><p>${esc(values[1]?.value || 'Bu dönem')} — ${esc(values[2]?.value || 'Güncel')}</p></div><span class="status status-active">Hazır</span></div><p>Rapor görünümü oluşturuldu. PDF veya CSV olarak dışa aktarabilirsiniz.</p><button class="button button-secondary" data-report-export>Raporu CSV indir</button>`;
      $('#pageContent')?.prepend(result);
      return;
    }
    if (!tbody) return;
    const cells = [];
    if (section === 'kursiyerler') {
      const readField = (...labels) => fieldValue(values, ...labels);
      const name = [readField('Ad', 'Adı'), readField('Soyad', 'Soyadı')].filter(Boolean).join(' ') || record.title || 'Yeni kursiyer';
      const educationStatus = readField('Eğitim durumu') || record.status || 'Yeni kayıt';
      const statusClass = /aktif|tamamlandı/i.test(educationStatus) ? 'status-active' : 'status-pending';
      cells.push(`<div class="person-cell"><div class="avatar avatar-sky">${esc(initials(name))}</div><div><strong>${esc(name)}</strong><small>${esc(readField('E-posta') || readField('T.C. kimlik numarası') || 'Kursiyer')}</small></div></div>`);
      cells.push(esc(readField('Telefon') || '—'), esc(readField('Ehliyet sınıfı') || 'B'), esc(readField('Kayıt tarihi') || '—'), `<span class="status ${statusClass}">${esc(educationStatus)}</span>`, '<span class="status status-pending">Bekliyor</span>');
    } else if (section === 'egitmenler') {
      const name = values[0]?.value || 'Yeni eğitmen';
      const status = values.find(item => /çalışma durumu/i.test(item.label))?.value || 'Görevde';
      const schedule = [fieldValue(values, 'Çalışma günleri'), [fieldValue(values, 'Başlangıç saati'), fieldValue(values, 'Bitiş saati')].filter(Boolean).join('–')].filter(Boolean).join(' · ');
      cells.push(`<div class="person-cell"><div class="avatar avatar-sky">${esc(initials(name))}</div><div><strong>${esc(name)}</strong><small>${esc(values[5]?.value || 'Eğitmen')}</small></div></div>`, esc(values[5]?.value || '—'), esc(schedule || '—'), '0', `<span class="status ${/görevde|aktif/i.test(status) ? 'status-active' : 'status-pending'}">${esc(status)}</span>`);
    } else if (section === 'ayarlar') {
      const name = fieldValue(values, 'Ad soyad') || record.title || 'Kullanıcı';
      const status = fieldValue(values, 'Durum') || 'Aktif';
      cells.push(`<div class="person-cell"><div class="avatar avatar-sky">${esc(initials(name))}</div><div><strong>${esc(name)}</strong></div></div>`, esc(fieldValue(values, 'E-posta') || '—'), esc(fieldValue(values, 'Rol') || '—'), `<span class="status ${status === 'Aktif' ? 'status-active' : 'status-pending'}">${esc(status)}</span>`, esc(fieldValue(values, 'Son giriş') || '—'));
    } else if (section === 'araclar') {
      cells.push(`<div class="person-cell"><div class="avatar avatar-sky">▱</div><div><strong>${esc([values[1]?.value, values[2]?.value].filter(Boolean).join(' ') || 'Yeni araç')}</strong><small>${esc(values[3]?.value || 'Model yılı girilmedi')}</small></div></div>`, esc(values[0]?.value || '—'), '<span class="status status-active">Aktif</span>', esc(values[7]?.value || '—'), esc(values[8]?.value || '—'), 'Atama yok');
    } else if (section === 'finans' && record.recordType === 'gider') {
      cells.push(esc(fieldValue(values, 'Kategori') || record.title || 'Gider'), esc(fieldValue(values, 'Tarih') || '—'), esc(fieldValue(values, 'İlgili') || '—'), esc(fieldValue(values, 'Açıklama') || '—'), esc(fieldValue(values, 'Tutar') || '—'), esc(fieldValue(values, 'Belge') || '—'));
    } else if (section === 'finans') {
      const student = fieldValue(values, 'Kursiyer') || record.title || 'Kursiyer';
      const amount = fieldValue(values, 'Tutar');
      const rawDate = fieldValue(values, 'Ödeme tarihi');
      const dateParts = rawDate.split('-').map(Number);
      const date = dateParts.length === 3 && dateParts.every(Number.isFinite)
        ? new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(dateParts[0], dateParts[1] - 1, dateParts[2]))
        : rawDate || '—';
      const status = fieldValue(values, 'Ödeme durumu') || record.status || 'Bekliyor';
      const personCell = `<div class="person-cell"><div class="avatar avatar-sky">${esc(initials(student))}</div><div><strong>${esc(student)}</strong></div></div>`;
      const amountCell = amount ? `₺${esc(amount)}` : '—';
      const statusCell = `<span class="status ${/tahsil edildi/i.test(status) ? 'status-active' : 'status-pending'}">${esc(status)}</span>`;
      const debt = fieldValue(values, 'Kalan borç');
      const debtCell = debt !== '' ? `₺${esc(debt)}` : '—';
      if (tbody.closest('#fin-overview')) cells.push(personCell, esc(date), esc(fieldValue(values, 'Ödeme yöntemi') || '—'), esc(fieldValue(values, 'Açıklama') || '—'), amountCell, statusCell, debtCell);
      else cells.push(personCell, amountCell, esc(date), esc(fieldValue(values, 'Ödeme yöntemi') || '—'), esc(fieldValue(values, 'Açıklama') || '—'), statusCell, debtCell);
    } else if (section === 'mesajlar' && record.recordType === 'bildirim') {
      const type = fieldValue(values, 'Bildirim türü');
      const target = fieldValue(values, 'Alıcı seçimi') || fieldValue(values, 'Alıcı özeti') || '—';
      cells.push(esc(record.title || fieldValue(values, 'Başlık') || type || 'Bildirim'), esc(target), esc(record.createdAt ? new Date(record.createdAt).toLocaleDateString('tr-TR') : 'Bugün'), `<span class="status status-active">${esc(record.status || 'Gönderildi')}</span>`);
    } else if (section === 'mesajlar') {
      const recipientName = fieldValue(values, 'Kursiyer / eğitmen seçimi', 'Kursiyer veya eğitmen') || record.title || 'Alıcı';
      const recipientType = fieldValue(values, 'Alıcı türü') || 'Kursiyer';
      const messageStatus = !record.status || record.status === 'Aktif' ? 'Gönderildi' : record.status;
      cells.push(`<div class="person-cell"><div class="avatar avatar-sky">${esc(initials(recipientName))}</div><div><strong>${esc(recipientName)}</strong><small>${esc(recipientType)}</small></div></div>`, esc(fieldValue(values, 'Konu') || record.title || '—'), esc(record.createdAt ? new Date(record.createdAt).toLocaleDateString('tr-TR') : 'Bugün'), esc(fieldValue(values, 'Gönderim türü') || 'Kişiye özel'), `<span class="status status-active">${esc(messageStatus)}</span>`);
    } else if (section === 'egitim' && record.recordType === 'soru') {
      cells.push(esc(fieldValue(values, 'Soru / içerik') || record.title), esc(fieldValue(values, 'Kategori') || '—'), esc(fieldValue(values, 'Zorluk') || 'Orta'), esc(['A seçeneği','B seçeneği','C seçeneği','D seçeneği'].map(label => fieldValue(values, label)).filter(Boolean).join(' · ')), esc(fieldValue(values, 'Doğru cevap') || '—'), `<span class="status status-pending">${esc(record.status || 'Onay bekliyor')}</span>`);
    } else if (section === 'egitim' && record.recordType === 'deneme-sınavı') {
      cells.push(esc(record.title || fieldValue(values, 'Başlık')), esc(fieldValue(values, 'Kategori') || '—'), esc(fieldValue(values, 'Soru sayısı') || '10'), esc(fieldValue(values, 'Süre (dakika)') || '45'), `<span class="status status-pending">${esc(record.status || 'Taslak')}</span>`);
    } else if (section === 'egitim') {
      cells.push(esc(values[0]?.value || 'Yeni içerik'), esc(values[1]?.value || values[2]?.value || 'Genel'), esc(values[3]?.value || '—'), esc(values[4]?.value || 'Taslak'), '<span class="status status-pending">Taslak</span>');
    } else {
      cells.push(esc(values[0]?.value || values[1]?.value || 'Yeni kayıt'), esc(values[1]?.value || '—'), esc(values[2]?.value || new Date().toLocaleDateString('tr-TR')), '<span class="status status-pending">Yeni</span>');
    }
    const headerCount = $$('thead th', tbody.closest('table')).length;
    if (headerCount > cells.length) cells.push('<button class="row-more" aria-label="Kayıt işlemleri">···</button>');
    const row = document.createElement('tr');
    row.dataset.demoId = record.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    if (section === 'mesajlar' && record.recordType === 'bildirim') {
      row.dataset.notificationType = fieldValue(values, 'Bildirim türü');
      row.dataset.notificationTarget = fieldValue(values, 'Alıcı seçimi');
    }
    cells.forEach(html => { const cell = document.createElement('td'); cell.innerHTML = html; row.append(cell); });
    tbody.prepend(row);
  }

  async function persistAndRender(values, editRow = null, editId = '') {
    const existingId = editId || editRow?.dataset.demoId;
    const isStudentEntity = section === 'kursiyerler';
    const existingRecord = existingId ? recordCache.get(existingId) : null;
    // Keep the database's original key for every entity type (student:7,
    // expense:12, etc.). Replacing an unrecognized key with a UUID silently
    // turns an edit into an insert on the API.
    const id = existingId && !existingRecord?.payload?.seeded
      ? existingId
      : crypto.randomUUID();
    const recordType = existingRecord?.recordType || section;
    const editFormTitles = { payment:'Ödeme düzenle', gider:'Gider düzenle', soru:'Soru ekle', 'deneme-sınavı':'Deneme sınavı düzenle', bildirim:'Bildirim düzenle', kullanıcı:'Kullanıcı düzenle' };
    const formTitle = existingId ? (editFormTitles[recordType] || 'Kaydı düzenle') : clean($('#dialogTitle')?.textContent);
    const title = isStudentEntity
      ? [fieldValue(values, 'Ad', 'Adı'), fieldValue(values, 'Soyad', 'Soyadı')].filter(Boolean).join(' ')
      : values.map(item => item.value).find(Boolean) || 'Yeni kayıt';
    const response = await fetch(apiUrl('/api/records'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, module: section, recordType, formTitle, title, payload: { values }, status: 'Aktif' }),
    });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.error || `Kayıt API isteği başarısız oldu (HTTP ${response.status}).`);
    }
    const saved = await response.json();
    const displayValues = section === 'ayarlar' ? values.filter(item => !/şifre|parola/i.test(item.label)) : [...values];
    if (section === 'finans' && saved.remainingBalance != null) displayValues.push({ label: 'Kalan borç', value: String(saved.remainingBalance) });
    const record = { ...saved, id: saved.id, module: section, payload: { values: displayValues }, values: displayValues, createdAt: new Date().toISOString() };
    recordCache.set(record.id, record);
    editRow?.remove();
    appendRow(displayValues, record);
    if (section === 'mesajlar' && record.recordType !== 'bildirim') {
      const tbody = $('#msg-out table tbody');
      if (tbody) {
        try {
          const response = await fetch(apiUrl('/api/records/mesajlar?limit=1000'));
          if (response.ok) {
            const messages = await response.json();
            tbody.replaceChildren();
            messages.forEach(message => { recordCache.set(message.id, message); appendRow(message.payload?.values || [], message); });
          }
        } catch (error) { console.warn('Giden mesajlar yenilenemedi:', error); }
      }
    }
    await refreshStudentStats();
  }

  // Persist form changes through the API, then refresh the visible record row.
  const form = $('#dynamicForm');
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (form.dataset.viewMode === 'details') return;
    const values = getFormValues(form);
    if (section === 'raporlar') {
      const readReportField = label => values.find(item => normalized(item.label) === normalized(label))?.value || '';
      const reportKey = readReportField('Rapor türü');
      const startDate = parseReportDate(readReportField('Başlangıç tarihi'));
      const endDate = parseReportDate(readReportField('Bitiş tarihi'));
      if (!reportKey || !startDate || !endDate) {
        toast('Rapor türünü ve geçerli tarih aralığını seçin.');
        return;
      }
      if (startDate > endDate) {
        toast('Başlangıç tarihi bitiş tarihinden sonra olamaz.');
        return;
      }
      $('#formDialog')?.close();
      exportReport(reportKey, readReportField('Dosya türü'), {
        start: readReportField('Başlangıç tarihi'),
        end: readReportField('Bitiş tarihi'),
      });
      return;
    }
    const title = clean($('#dialogTitle')?.textContent).toLocaleLowerCase('tr-TR');
    if (section === 'takvim' && title.includes('ders')) {
      const readValue = key => values.find(item => item.label.toLocaleLowerCase('tr-TR').includes(key))?.value || '';
      const date = readValue('tarih');
      const time = readValue('başlangıç saati');
      const instructor = readValue('eğitmen');
      const vehicle = readValue('araç');
      const slots = read('slots');
      const demoSlots = [
        { date:'2026-11-05', time:'09:00', instructor:'Mehmet Yılmaz', vehicle:'34 ABC 123' },
        { date:'2026-11-05', time:'10:30', instructor:'Selin Kaya', vehicle:'34 RTA 08' },
        { date:'2026-11-05', time:'13:00', instructor:'Burak Şen', vehicle:'34 MNR 42' },
        ...slots,
      ];
      const minute = value => { const [h,m] = (value || '').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
      const overlap = demoSlots.some(slot => slot.date === date && Math.abs(minute(time) - minute(slot.time)) < 50 && ((instructor && slot.instructor?.toLocaleLowerCase('tr-TR') === instructor.toLocaleLowerCase('tr-TR')) || (vehicle && slot.vehicle?.toLocaleLowerCase('tr-TR') === vehicle.toLocaleLowerCase('tr-TR'))));
      if (overlap) { toast('Bu eğitmen veya araç seçilen saatte başka bir derste.'); return; }
      if (date && time) { slots.push({ date, time, instructor, vehicle }); write('slots', slots); }
    }
    const editId = form.dataset.editId || '';
    const editRow = editId ? $$('tr[data-demo-id]').find(row => row.dataset.demoId === editId) || null : null;
    try {
      await persistAndRender(values, editRow, editId);
    } catch (error) {
      console.error(error);
      toast(error?.message || 'Kayıt API isteği tamamlanamadı.');
      return;
    }
    delete form.dataset.editId;
    $('#formDialog')?.close();
    toast('Kayıt SürücüDB2 veritabanına kaydedildi.');
  }, true);

  // Keep the page's illustrative rows local. Only explicit user actions are persisted.
  if (!domainTableModules.has(section)) {
    $$('table tbody tr').forEach((row, index) => { if (!row.dataset.demoId) row.dataset.demoId = `seed-${section}-${index}`; });
    $$('table tbody tr').forEach((row, index) => {
      if (!row.dataset.demoId.startsWith('seed-')) return;
      const values = $$('td', row).filter((_, cellIndex) => cellIndex < ($$('thead th', row.closest('table')).length - 1))
        .map((cell, cellIndex) => ({ label: clean($$('thead th', row.closest('table'))[cellIndex]?.textContent) || `Alan ${cellIndex + 1}`, value: clean(cell.innerText) }));
      const seedKey = `${section}|table|${index}|${values.map(item => item.value).join('|')}`;
      const id = stableGuid(seedKey);
      recordCache.set(id, { id, module: section, payload: { seeded: true, values } });
      row.dataset.demoId = id;
    });
  }
  fetch(apiUrl(`/api/records/${encodeURIComponent(section)}`))
    .then(response => { if (!response.ok) throw new Error('API yanıt vermedi.'); return response.json(); })
    .then(records => {
      if (section === 'talepler') {
        const requestList = $('.request-list');
        if (requestList) {
          const getValue = (record, label) => record.payload?.values?.find(item => normalized(item.label) === normalized(label))?.value || '';
          const isPending = status => /uygunluk|bekliyor|yeni/i.test(status || '');
          requestList.replaceChildren();
          records.forEach(record => {
            recordCache.set(record.id, record);
            const student = record.title || getValue(record, 'Kursiyer') || 'Kursiyer';
            const topic = getValue(record, 'Ders konusu') || 'Direksiyon dersi';
            const dateValue = getValue(record, 'Tarih');
            const timeValue = getValue(record, 'Saat');
            const dateParts = dateValue.split('-').map(Number);
            const dateLabel = dateParts.length === 3 && dateParts.every(Number.isFinite)
              ? new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }).format(new Date(dateParts[0], dateParts[1] - 1, dateParts[2]))
              : dateValue;
            const status = record.status || record.payload?.requestStatus || getValue(record, 'Durum') || 'Bekliyor';
            const row = document.createElement('div');
            row.className = `request-row${isPending(status) ? '' : ' request-complete'}`;
            row.dataset.demoId = record.id;
            row.innerHTML = `
              <div class="person-cell"><div class="avatar avatar-sky">${esc(initials(student))}</div><div><strong>${esc(student)}</strong><small>${esc(topic)}</small></div></div>
              <div><small>TALEP EDİLEN ZAMAN</small><strong>${esc(dateLabel)} · ${esc(timeValue)}</strong></div>
              <div><small>EĞİTMEN</small><strong>${esc(getValue(record, 'Eğitmen') || 'Atanmadı')}</strong></div>
              <span class="status ${/onay/i.test(status) ? 'status-active' : 'status-pending'}">${esc(status)}</span>
              ${isPending(status) ? '<button type="button" class="button button-primary request-approve">Onayla</button><button type="button" class="button button-secondary request-reject">Reddet</button>' : ''}
              ${getValue(record, 'Ret nedeni') ? `<small class="request-reason">Açıklama: ${esc(getValue(record, 'Ret nedeni'))}</small>` : ''}`;
            requestList.append(row);
          });
          if (!records.length) requestList.innerHTML = '<p class="detail-empty">Veritabanında randevu talebi bulunmuyor.</p>';
          const pendingCount = records.filter(record => isPending(record.status || record.payload?.requestStatus || getValue(record, 'Durum'))).length;
          const approvedCount = records.filter(record => /onay/i.test(record.status || record.payload?.requestStatus || getValue(record, 'Durum'))).length;
          const statCards = $$('.stat-card');
          if (statCards[0]) $('.stat-value', statCards[0]).textContent = String(pendingCount);
          if (statCards[1]) $('.stat-value', statCards[1]).textContent = String(approvedCount);
          if (statCards[2]) $('.stat-value', statCards[2]).textContent = String(pendingCount);
        }
        return;
      }
      // Only replace the starter table after we have actual renderable rows.
      // Some API responses contain placeholder records without field values;
      // clearing on those responses makes the whole page appear empty.
      const renderableRecords = records.filter(record => Array.isArray(record.payload?.values) && record.payload.values.length > 0);
      if (domainTableModules.has(section) && renderableRecords.length > 0) {
        $('table tbody')?.replaceChildren();
        if (section === 'takvim') $$('.calendar-event').forEach(item => item.remove());
        if (section === 'egitim') $$('.content-cards').forEach(cards => cards.replaceChildren());
      }
      renderableRecords.reverse().forEach(record => {
      recordCache.set(record.id, record);
      const values = record.payload?.values || [];
      if (values.length) appendRow(values, { id: record.id });
      });
      applyFilters();
      refreshStudentStats();
    })
    .catch(error => {
      console.warn('SürücüDB2 kayıtları yüklenemedi:', error);
      if (section === 'talepler') {
        const requestList = $('.request-list');
        if (requestList) requestList.innerHTML = '<p class="detail-empty">Randevu talepleri veritabanından yüklenemedi. API ve SQL bağlantısını kontrol edin.</p>';
        $$('.stat-card .stat-value').forEach(value => { value.textContent = '—'; });
        toast('Randevu talepleri veritabanından yüklenemedi.');
      }
    });

  const secondaryLists = {
    'fin-payments': '/api/records/finans',
    'fin-expenses': '/api/finance/expenses',
    'edu-questions': '/api/education/questions',
    'edu-exams': '/api/education/exams',
    'msg-notifications': '/api/messages/notifications',
  };
  let examQuestionRecords = [];
  let examRecords = [];
  let editingExamId = '';
  const selectedExamQuestionIds = new Set();
  const examQuestionMatchesFilters = record => {
    const fields = record.payload?.values || [];
    const wantedTopic = normalize($('#examTopic')?.value || '');
    const wantedDifficulty = normalize($('#examDifficulty')?.value || '');
    const category = normalize(fieldValue(fields, 'Kategori'));
    const topic = normalize(fieldValue(fields, 'Konu'));
    const difficulty = normalize(fieldValue(fields, 'Zorluk'));
    return (!wantedTopic || category === wantedTopic || topic === wantedTopic)
      && (!wantedDifficulty || difficulty === wantedDifficulty);
  };
  const renderExamQuestions = () => {
    const list = $('#examQuestionList');
    if (!list) return;
    const matching = examQuestionRecords.filter(examQuestionMatchesFilters);
    const targetCount = Math.max(1, Number($('#examQuestionCount')?.value) || 1);
    $('#examQuestionSelectionCount').textContent = `${selectedExamQuestionIds.size} / ${targetCount} soru seçildi`;
    if (!matching.length) {
      list.innerHTML = '<p class="detail-empty">Seçilen konu ve zorlukta onaylı soru bulunamadı.</p>';
      return;
    }
    list.innerHTML = matching.map(record => {
      const fields = record.payload?.values || [];
      const id = record.id || '';
      const chosen = selectedExamQuestionIds.has(id) ? ' checked' : '';
      return `<label class="exam-question-option"><input type="checkbox" data-exam-question="${esc(id)}"${chosen}><span><strong>${esc(fieldValue(fields, 'Soru / içerik') || record.title)}</strong><small>${esc(fieldValue(fields, 'Kategori') || 'Genel')} · ${esc(fieldValue(fields, 'Zorluk') || 'Belirtilmedi')}</small><small class="exam-question-answers">A) ${esc(fieldValue(fields, 'A seçeneği'))}　B) ${esc(fieldValue(fields, 'B seçeneği'))}　C) ${esc(fieldValue(fields, 'C seçeneği'))}　D) ${esc(fieldValue(fields, 'D seçeneği'))}</small></span></label>`;
    }).join('');
  };
  const renderExamRecords = (records = examRecords) => {
    const list = $('#examList');
    if (!list) return;
    list.innerHTML = records.length ? records.map(record => {
      const fields = record.payload?.values || [];
      const title = fieldValue(fields, 'Başlık') || record.title || 'Deneme sınavı';
      const topic = fieldValue(fields, 'Kategori') || 'Tüm konular';
      const count = fieldValue(fields, 'Soru sayısı') || '—';
      const duration = fieldValue(fields, 'Süre (dakika)') || '—';
      const difficulty = fieldValue(fields, 'Zorluk') || '—';
      const published = /yayında/i.test(record.status || '');
      return `<article class="exam-created" data-exam-id="${esc(record.id || '')}"><div><strong>${esc(title)}</strong><small>${esc(topic)} · ${esc(count)} soru · ${esc(duration)} dk · ${esc(difficulty)}</small></div><span class="status ${published ? 'status-active' : 'status-pending'}">${published ? 'Yayında' : 'Taslak'}</span><button type="button" class="button button-secondary" data-edit-exam>Düzenle</button>${published ? '' : '<button type="button" class="button button-secondary" data-publish-exam>Yayınla</button>'}</article>`;
    }).join('') : '<p class="detail-empty">Kayıtlı deneme sınavı yok.</p>';
  };
  const loadExamBuilder = async () => {
    try {
      const [questionResponse, examResponse] = await Promise.all([
        fetch(apiUrl('/api/education/questions')),
        fetch(apiUrl('/api/education/exams')),
      ]);
      if (!questionResponse.ok || !examResponse.ok) throw new Error('Soru havuzu veya deneme sınavları veritabanından alınamadı.');
      const questions = await questionResponse.json();
      const exams = await examResponse.json();
      examQuestionRecords = questions.filter(record => /onaylandı/i.test(record.status || ''));
      examRecords = exams;
      const topicSelect = $('#examTopic');
      if (topicSelect) {
        const oldValue = topicSelect.value;
        const topics = [...new Set([
          'Trafik ve çevre', 'İlk yardım', 'Araç tekniği', 'Trafik adabı', 'Trafik mevzuatı', 'Sınav hazırlığı',
          ...examQuestionRecords.flatMap(record => {
            const fields = record.payload?.values || [];
            return [fieldValue(fields, 'Kategori'), fieldValue(fields, 'Konu')].filter(Boolean);
          })
        ])].sort((a, b) => a.localeCompare(b, 'tr'));
        topicSelect.replaceChildren(new Option('Tüm konular', ''), ...topics.map(topic => new Option(topic, topic)));
        if (topics.includes(oldValue)) topicSelect.value = oldValue;
      }
      renderExamQuestions();
      renderExamRecords(exams);
    } catch (error) {
      toast(error.message || 'Deneme sınavı alanı yüklenemedi.');
    }
  };
  document.addEventListener('click', event => {
    const tab = event.target.closest('.module-tabs [data-tab], .subnav-tabs [data-tab]');
    const endpoint = tab && secondaryLists[tab.dataset.tab];
    if (!endpoint) return;
    setTimeout(async () => {
      const view = document.getElementById(tab.dataset.tab);
      if (tab.dataset.tab === 'edu-exams') { await loadExamBuilder(); return; }
      const tbody = view && $('table tbody', view);
      if (!tbody) return;
      try {
        const response = await fetch(apiUrl(endpoint));
        if (!response.ok) throw new Error('Kayıt listesi alınamadı.');
        const records = await response.json();
        tbody.replaceChildren();
        records.forEach(record => {
          recordCache.set(record.id, record);
          appendRow(record.payload?.values || [], record);
        });
        if (tab.dataset.tab === 'edu-questions') updateQuestionCategoryOptions(records);
        applyFilters();
      } catch (error) { console.error(error); toast(error.message || 'Kayıt listesi yüklenemedi.'); }
    }, 0);
  });
  if (section === 'mesajlar' && location.hash === '#msg-notifications') {
    setTimeout(() => document.querySelector('.module-tabs [data-tab="msg-notifications"]')?.click(), 0);
  }
  document.addEventListener('change', event => {
    if (section !== 'egitim') return;
    if (event.target.matches('#examTopic, #examDifficulty, #examQuestionCount')) {
      if (event.target.matches('#examTopic, #examDifficulty')) {
        for (const id of [...selectedExamQuestionIds]) {
          const record = examQuestionRecords.find(item => item.id === id);
          if (!record || !examQuestionMatchesFilters(record)) selectedExamQuestionIds.delete(id);
        }
      }
      if (event.target.matches('#examQuestionCount')) {
        const limit = Math.max(1, Number(event.target.value) || 1);
        while (selectedExamQuestionIds.size > limit) selectedExamQuestionIds.delete([...selectedExamQuestionIds].at(-1));
      }
      renderExamQuestions();
    }
    const checkbox = event.target.closest('[data-exam-question]');
    if (!checkbox) return;
    const id = checkbox.dataset.examQuestion;
    const limit = Math.max(1, Number($('#examQuestionCount')?.value) || 1);
    if (checkbox.checked && selectedExamQuestionIds.size >= limit) {
      checkbox.checked = false;
      toast(`Bu sınav için en fazla ${limit} soru seçebilirsiniz.`);
      return;
    }
    if (checkbox.checked) selectedExamQuestionIds.add(id);
    else selectedExamQuestionIds.delete(id);
    $('#examQuestionSelectionCount').textContent = `${selectedExamQuestionIds.size} / ${limit} soru seçildi`;
  });
  document.addEventListener('input', event => {
    if (section !== 'egitim' || !event.target.matches('#examQuestionCount, #examTopic, #examDifficulty')) return;
    if (event.target.matches('#examTopic, #examDifficulty')) {
      for (const id of [...selectedExamQuestionIds]) {
        const record = examQuestionRecords.find(item => item.id === id);
        if (!record || !examQuestionMatchesFilters(record)) selectedExamQuestionIds.delete(id);
      }
    }
    if (event.target.matches('#examQuestionCount')) {
      const limit = Math.max(1, Number(event.target.value) || 1);
      while (selectedExamQuestionIds.size > limit) selectedExamQuestionIds.delete([...selectedExamQuestionIds].at(-1));
    }
    renderExamQuestions();
  });
  $('#buildExamButton')?.addEventListener('click', async () => {
    const title = clean($('#examTitle')?.value);
    const questionCount = Number($('#examQuestionCount')?.value);
    const duration = Number($('#examDuration')?.value);
    const questionIds = [...selectedExamQuestionIds].map(id => Number(id.split(':').at(-1))).filter(Number.isInteger);
    if (!title) { toast('Sınav adını girin.'); $('#examTitle')?.focus(); return; }
    if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 100) { toast('Soru sayısı 1 ile 100 arasında olmalıdır.'); $('#examQuestionCount')?.focus(); return; }
    if (!Number.isInteger(duration) || duration < 1 || duration > 600) { toast('Sınav süresi 1 ile 600 dakika arasında olmalıdır.'); $('#examDuration')?.focus(); return; }
    if (questionIds.length !== questionCount) { toast(`Sınav için tam ${questionCount} soru seçin.`); return; }
    const topic = $('#examTopic')?.value || 'Tüm teorik konular';
    const difficulty = $('#examDifficulty')?.value || 'Karışık';
    const values = [
      { label: 'Başlık', value: title },
      { label: 'Kategori', value: topic },
      { label: 'Soru sayısı', value: String(questionCount) },
      { label: 'Süre (dakika)', value: String(duration) },
      { label: 'Zorluk', value: difficulty },
      { label: 'Soru IDleri', value: questionIds.join(',') },
    ];
    const button = $('#buildExamButton');
    button.disabled = true;
    try {
      const existingId = editingExamId;
      const response = await fetch(apiUrl('/api/records'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: existingId || crypto.randomUUID(), module: 'egitim', recordType: 'deneme-sınavı', formTitle: 'Deneme sınavı oluştur', title, status: 'Taslak', payload: { values } }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Deneme sınavı kaydedilemedi.');
      const oldRecord = examRecords.find(record => record.id === existingId);
      const savedRecord = { ...oldRecord, ...result, payload: { values }, status: oldRecord?.status || 'Taslak' };
      examRecords = existingId ? examRecords.map(record => record.id === existingId ? savedRecord : record) : [savedRecord, ...examRecords];
      renderExamRecords();
      selectedExamQuestionIds.clear();
      $('#examTitle').value = '';
      $('#examTopic').value = '';
      $('#examDifficulty').value = '';
      $('#examQuestionCount').value = '10';
      $('#examDuration').value = '45';
      editingExamId = '';
      button.dataset.editId = '';
      button.textContent = 'Seçilen sorulardan sınav oluştur';
      renderExamQuestions();
      toast(existingId ? 'Deneme sınavı güncellendi.' : 'Deneme sınavı soru havuzundaki seçili sorularla veritabanına kaydedildi.');
    } catch (error) { toast(error.message || 'Deneme sınavı kaydedilemedi.'); }
    finally { button.disabled = false; }
  });

  // Global search and table filters respond while typing or changing filters.
  const normalize = value => clean(value).toLocaleLowerCase('tr-TR')
    .replace(/ehliyet sınıfı|sınıfı|sınıf/g, '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i')
    .replace(/\s+/g, ' ').trim();
  // Filters live inside panels on the standalone pages, not as direct children
  // of #pageContent. Include visible panel filters as well as tab and calendar filters.
  const activeFilters = () => $$('.filter-row select, .filter-row input:not([type="date"]), .calendar-toolbar select')
    .filter(control => !control.closest('[hidden], .module-view:not(.selected)'));
  const updateQuestionCategoryOptions = records => {
    const select = $('#edu-questions .filter-row select');
    if (!select) return;
    const selectedValue = select.value;
    const categories = [...new Set([
      'Trafik ve çevre',
      'İlk yardım',
      'Araç tekniği',
      'Trafik adabı',
      'Trafik mevzuatı',
      'Sınav hazırlığı',
      ...records.flatMap(record => (record.payload?.values || [])
        .filter(item => normalize(item.label) === 'kategori').map(item => clean(item.value)).filter(Boolean))
    ])];
    categories.sort((a, b) => a.localeCompare(b, 'tr'));
    select.replaceChildren(new Option('Tüm kategoriler', ''), ...categories.map(category => new Option(category, category)));
    if (categories.includes(selectedValue)) select.value = selectedValue;
  };
  const applyFilters = () => {
    const selectedView = $('.module-view.selected');
    if (section === 'egitim' && selectedView?.id === 'edu-questions') {
      const view = selectedView;
      const controls = $$('.filter-row input:not([type="date"]), .filter-row select', view);
      const search = normalize(controls.find(control => control.tagName === 'INPUT')?.value || '');
      const category = normalize(controls.find(control => control.tagName === 'SELECT')?.value || '');
      const rows = $$('table tbody tr', view);
      rows.forEach(row => {
        const cells = $$('td', row);
        const rowCategory = normalize(cells[1]?.textContent || '');
        const visible = (!search || normalize(row.textContent).includes(search))
          && (!category || rowCategory === category);
        row.hidden = !visible;
        row.style.display = visible ? '' : 'none';
      });
      const table = $('.table-scroll', view);
      let empty = $('.filter-empty', table?.parentElement);
      if (!rows.some(row => !row.hidden) && rows.length) {
        if (!empty) { empty = document.createElement('div'); empty.className = 'filter-empty'; empty.textContent = 'Seçilen kategoride soru bulunamadı.'; table?.insertAdjacentElement('afterend', empty); }
        empty.hidden = false;
      } else if (empty) empty.hidden = true;
      return;
    }
    const searchTerms = [$('#globalSearch')?.value, $('.filter-row input[placeholder*="ara" i]')?.value]
      .map(normalize).filter(Boolean);
    const selectedControls = activeFilters().filter(control => control.tagName === 'SELECT');
    const selected = selectedControls
      .map(select => ({ select, value: normalize(select.value) }))
      .filter(item => item.value && !/^(tüm|seçin|seçiniz)/.test(item.value));
    const matches = text => {
      const content = normalize(text);
      return searchTerms.every(term => content.includes(term)) && selected.every(value => content.includes(value));
    };
    const rows = section === 'finans'
      ? $$('table tbody tr', $('.module-view.selected') || document)
      : $$('table tbody tr');
    rows.forEach(row => {
      let visible = matches(row.textContent);
      if (section === 'mesajlar' && row.closest('#msg-notifications')) {
        const controls = $$('.notification-filter', row.closest('#msg-notifications'));
        const type = normalize(controls.find(control => control.id === 'notificationTypeFilter')?.value || '');
        const target = normalize(controls.find(control => control.id === 'notificationRecipientFilter')?.value || '');
        const rowType = normalize(row.dataset.notificationType || '');
        const rowTarget = normalize(row.dataset.notificationTarget || '');
        const isPersonal = ![normalize('Tüm kursiyerler'), normalize('Tüm eğitmenler')].includes(rowTarget);
        visible = (!type || rowType === type)
          && (!target || (target === normalize('Kişiye özel') ? isPersonal : rowTarget === target))
          && searchTerms.every(term => normalize(row.textContent).includes(term));
      }
      if (section === 'finans' && row.closest('#fin-payments')) {
        const view = row.closest('#fin-payments');
        const controls = $$('.filter-row select, .filter-row input:not([type="date"])', view);
        const search = normalize(controls.find(control => control.tagName === 'INPUT')?.value || '');
        const statusFilter = normalize(controls.find(control => control.tagName === 'SELECT')?.value || '');
        const statusCell = normalize($$('td', row).at(-1)?.textContent || '');
        visible = (!search || normalize(row.textContent).includes(search))
          && (!/^tüm|^seçin/.test(statusFilter) ? statusCell.includes(statusFilter) : true);
      }
      if (section === 'kursiyerler') {
        const filterRow = $('.filter-row', $('#pageContent') || document);
        const filters = $$('select', filterRow);
        const licenseFilter = filters[0]?.selectedIndex > 0 ? normalize(filters[0].value) : '';
        const statusFilter = filters[1]?.selectedIndex > 0 ? normalize(filters[1].value) : '';
        const cells = $$('td', row);
        const licenseValue = normalize(cells[2]?.textContent || '');
        const statusValue = normalize(cells[4]?.textContent || '');
        visible = searchTerms.every(term => normalize(row.textContent).includes(term))
          && (!licenseFilter || licenseValue.includes(licenseFilter))
          && (!statusFilter || statusValue.includes(statusFilter));
      }
      row.hidden = !visible;
      if (section === 'finans' && row.closest('#fin-payments'))
        row.style.display = visible ? '' : 'none';
    });
    // Calendar events have an explicit display:grid rule, which can override
    // the browser's default [hidden] styling. Set display directly so filters
    // visibly remove non-matching lesson cards.
    $$('.calendar-event').forEach(event => {
      let visible = matches(event.textContent);
      if (section === 'takvim') {
        const filters = activeFilters().filter(control => control.tagName === 'SELECT')
          .filter(control => control.closest('.calendar-toolbar'));
        const details = clean($('small', event)?.textContent).split('·').map(value => value.trim());
        const values = [details[0] || '', $('strong', event)?.textContent || '', details[1] || ''];
        visible = searchTerms.every(term => normalize(event.textContent).includes(term))
          && filters.every((filter, index) => {
            const wanted = normalize(filter.value);
            return !wanted || normalize(values[index] || '').includes(wanted);
          });
      }
      event.hidden = !visible;
      event.style.display = visible ? '' : 'none';
    });
    $$('.inbox-item').forEach(item => { item.hidden = !matches(item.textContent); });
    $$('.table-scroll').forEach(table => {
      const visible = $$('tbody tr', table).some(row => !row.hidden);
      let empty = $('.filter-empty', table.parentElement);
      if (!visible && $('tbody tr', table)) {
        if (!empty) { empty = document.createElement('div'); empty.className = 'filter-empty'; empty.textContent = 'Aramanızla eşleşen kayıt bulunamadı.'; table.insertAdjacentElement('afterend', empty); }
        empty.hidden = false;
      } else if (empty) empty.hidden = true;
    });
  };
  $('#globalSearch')?.addEventListener('input', applyFilters);
  $$('.filter-row input,.filter-row select').forEach(control => control.addEventListener('input', applyFilters));
  $$('.filter-row select, .calendar-toolbar select').forEach(control => {
    control.addEventListener('input', applyFilters);
    control.addEventListener('change', applyFilters);
  });
  // The calendar is cloned from a template on some routes, so bind changes
  // at document level too; this also handles filters inserted after startup.
  document.addEventListener('change', event => {
    if (section === 'mesajlar' && event.target.matches('#msg-notifications .notification-filter')) {
      applyFilters();
      return;
    }
    if (section === 'finans' && event.target.matches('#fin-expenses .filter-row select')) {
      const view = $('#fin-expenses');
      const category = normalize(event.target.value);
      $$('table tbody tr', view).forEach(row => {
        const rowCategory = normalize($$('td', row)[0]?.textContent || '');
        const show = !category || /^tum/.test(category) || rowCategory.includes(category);
        row.hidden = !show;
        row.style.display = show ? '' : 'none';
      });
      const table = $('.table-scroll', view);
      const visible = $$('tbody tr', table).some(row => row.style.display !== 'none');
      let empty = $('.filter-empty', table?.parentElement);
      if (!visible && table) {
        if (!empty) { empty = document.createElement('div'); empty.className = 'filter-empty'; empty.textContent = 'Seçilen gider kategorisinde kayıt bulunamadı.'; table.insertAdjacentElement('afterend', empty); }
        empty.hidden = false;
      } else if (empty) empty.hidden = true;
      return;
    }    if (section === 'finans' && event.target.matches('#fin-payments .filter-row select')) {
      const view = $('#fin-payments');
      const status = normalize(event.target.value);
      $$('table tbody tr', view).forEach(row => {
        const cell = normalize($$('td', row).at(-1)?.textContent || '');
        const show = !status || /^(tum|secin|seciniz)/.test(status) || cell.includes(status);
        row.hidden = !show;
        row.style.display = show ? '' : 'none';
      });
      const table = $('.table-scroll', view);
      const visible = $$('tbody tr', table).some(row => row.style.display !== 'none');
      let empty = $('.filter-empty', table?.parentElement);
      if (!visible && table) {
        if (!empty) { empty = document.createElement('div'); empty.className = 'filter-empty'; empty.textContent = 'Seçilen ödeme durumunda kayıt bulunamadı.'; table.insertAdjacentElement('afterend', empty); }
        empty.hidden = false;
      } else if (empty) empty.hidden = true;
      return;
    }
    if (event.target.matches('.calendar-toolbar select, .filter-row select')) applyFilters();
  }, true);
  document.addEventListener('click', event => {
    if (section === 'finans' && event.target.closest('.module-tabs [data-tab="fin-payments"], .subnav-tabs [data-tab="fin-payments"]')) setTimeout(applyFilters, 0);
  });
  document.addEventListener('input', event => {
    if (section === 'finans' && event.target.matches('#fin-payments .filter-row input')) applyFilters();
  });
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('#globalSearch')?.focus(); }
  });
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open-form]');
    if (!trigger) return;
    const name = trigger.dataset.openForm || 'Yeni kayıt';
    const normalizedName = normalized(name);
    let fields = null;
    if (section === 'finans' && normalizedName.includes('ödeme')) fields = ['Kursiyer', 'Tutar', 'Ödeme tarihi', 'Ödeme yöntemi', 'Ödeme durumu', 'Açıklama'];
    if (section === 'finans' && normalizedName.includes('gider')) fields = ['Araç / ilgili gider kalemi', 'Kategori', 'Tutar', 'Tarih', 'Açıklama', 'Fiş veya fatura'];
    if (section === 'egitim' && normalizedName.includes('soru ekle')) fields = ['Başlık', 'Kategori', 'Konu', 'Soru / içerik', 'A seçeneği', 'B seçeneği', 'C seçeneği', 'D seçeneği', 'Doğru cevap', 'Açıklama'];
    if (section === 'egitim' && normalizedName.includes('deneme sınavı')) fields = ['Başlık', 'Kategori', 'Soru sayısı', 'Süre (dakika)', 'Zorluk'];
    if (section === 'mesajlar' && normalizedName.includes('bildirim')) fields = ['Bildirim türü', 'Alıcı seçimi', 'Başlık', 'Mesaj'];
    if (section === 'ayarlar' && normalizedName.includes('kullanıcı')) fields = ['Ad soyad', 'E-posta', 'Rol', 'Yetkiler', 'Geçici şifre', 'Durum'];
    if (!fields) return;
    event.preventDefault(); event.stopImmediatePropagation();
    openForm(name, fields);
    const questionForm = section === 'egitim' && normalizedName.includes('soru ekle');
    $('#dynamicForm')?.classList.toggle('question-form', questionForm);
    $('#formDialog')?.classList.toggle('question-form-dialog', questionForm);
    const userForm = section === 'ayarlar' && normalizedName.includes('kullanıcı');
    $('#dynamicForm')?.classList.toggle('user-settings-form', userForm);
    $('#formDialog')?.classList.toggle('user-settings-form-dialog', userForm);
    const selectField = (labelText, options) => {
      const label = $$('#dialogFields label').find(item => normalized(item.childNodes[0]?.textContent) === normalized(labelText));
      const previous = $('input,select', label);
      if (!label || !previous) return;
      const select = document.createElement('select'); select.className = 'field'; select.required = true;
      select.innerHTML = options.map(value => `<option value="${esc(value)}">${esc(value)}</option>`).join('');
      select.insertBefore(new Option('Seçiniz', ''), select.firstChild);
      previous.replaceWith(select);
    };
    if (questionForm) {
      const label = $$('#dialogFields label').find(item => normalized(item.childNodes[0]?.textContent) === 'kategori');
      const previous = $('input,select', label);
      if (label && previous) {
        const select = document.createElement('select');
        select.className = 'field';
        select.required = true;
        select.add(new Option('Kategori seçin', ''));
        ['Trafik ve çevre', 'İlk yardım', 'Araç tekniği', 'Trafik adabı', 'Trafik mevzuatı', 'Sınav hazırlığı'].forEach(value => select.add(new Option(value, value)));
        previous.replaceWith(select);
      }
    }
    if (section === 'ayarlar') {
      selectField('Rol', ['Eğitmen', 'Eğitim sorumlusu', 'Muhasebe', 'Yönetici']);
      selectField('Durum', ['Aktif', 'Pasif']);
      const passwordLabel = $$('#dialogFields label').find(item => normalized(item.childNodes[0]?.textContent).includes('geçici şifre'));
      const passwordInput = $('input', passwordLabel); if (passwordInput) { passwordInput.type = 'password'; passwordInput.required = true; }
    }
    if (section === 'egitim' && normalizedName.includes('eğitim içeri')) {
      const setEducationSelect = (labelText, choices) => {
        const label = $$('#dialogFields label').find(item => normalized(item.dataset.fieldLabel || item.childNodes[0]?.textContent) === normalized(labelText));
        const previous = $('input,select', label);
        if (!label || !previous) return;
        const select = document.createElement('select'); select.className = 'field'; select.required = true;
        select.add(new Option('Seçiniz', ''));
        choices.forEach(value => select.add(new Option(value, value)));
        previous.replaceWith(select);
      };
      setEducationSelect('Kategori / konu', ['Trafik ve çevre', 'İlk yardım', 'Araç tekniği', 'Trafik adabı', 'Trafik mevzuatı', 'Sınav hazırlığı']);
      setEducationSelect('İçerik türü', ['PDF dokümanı', 'Video dersi', 'Görsel materyal', 'Metin / bağlantı']);
      setEducationSelect('Yayın durumu', ['Taslak', 'Yayında', 'Arşivlendi']);
    }
    if (section === 'finans') { configurePaymentForm(); configureExpenseStudentSuggestions(); }
    if (section === 'finans' && normalizedName.includes('gider')) {
      const category = $$('#dialogFields label').find(item => normalized(item.dataset.fieldLabel || item.childNodes[0]?.textContent) === normalized('Kategori'));
      const previous = $('input,select', category);
      if (category && previous) {
        const select = document.createElement('select'); select.className = 'field'; select.required = true;
        select.add(new Option('Gider türü seçin', ''));
        ['Araç yakıtı', 'Araç bakım / onarım', 'Araç sigortası', 'Vergi / resmi harç', 'Personel gideri', 'Kira', 'Fatura / işletme gideri', 'Ekipman', 'Diğer'].forEach(value => select.add(new Option(value, value)));
        previous.replaceWith(select);
      }
    }
    if (section === 'mesajlar') {
      selectField('Bildirim türü', ['Genel duyuru', 'Ödeme hatırlatması', 'Ders duyurusu', 'Sınav duyurusu']);
      selectField('Alıcı seçimi', ['Tüm kursiyerler', 'Tüm eğitmenler']);
    }
  }, true);
  document.addEventListener('click', event => {
    if (section === 'finans' && event.target.closest('#primaryAction')) setTimeout(configurePaymentForm, 0);
    if (section === 'egitim' && event.target.closest('#primaryAction')) setTimeout(() => {
      if (!normalized($('#dialogTitle')?.textContent).includes('içerik')) return;
      const choices = [
        ['Kategori / konu', ['Trafik ve çevre', 'İlk yardım', 'Araç tekniği', 'Trafik adabı', 'Trafik mevzuatı', 'Sınav hazırlığı']],
        ['İçerik türü', ['PDF dokümanı', 'Video dersi', 'Görsel materyal', 'Metin / bağlantı']],
        ['Yayın durumu', ['Taslak', 'Yayında', 'Arşivlendi']],
      ];
      choices.forEach(([labelText, values]) => {
        const label = $$('#dialogFields label').find(item => normalized(item.dataset.fieldLabel || item.childNodes[0]?.textContent) === normalized(labelText));
        const previous = $('input,select', label);
        if (!label || !previous) return;
        const select = document.createElement('select'); select.className = 'field'; select.required = true;
        select.add(new Option('Seçiniz', ''));
        values.forEach(value => select.add(new Option(value, value)));
        previous.replaceWith(select);
      });
    }, 0);
  }, true);
  document.addEventListener('click', event => {
    if (event.target.closest('#primaryAction') && section === 'ayarlar') $('.settings-nav [data-setting="users"]')?.click();
  }, true);
  document.addEventListener('click', event => {
    const approve = event.target.closest('.request-approve');
    const reject = event.target.closest('.request-reject');
    if (!approve && !reject) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const requestRow = (approve || reject).closest('.request-row');
    const personName = $('.person-cell strong', requestRow)?.textContent?.trim() || 'Kursiyer';
    const id = requestRow.dataset.demoId || '';
    if (!id.startsWith('request:')) {
      toast('Bu talebin veritabanı kaydı bulunamadı. Sayfayı yenileyip tekrar deneyin.');
      return;
    }
    let reason = '';
    if (reject) {
      const answer = window.prompt('Reddetme açıklamasını girin:');
      if (answer === null) return;
      reason = clean(answer) || 'Uygunluk nedeniyle reddedildi';
    }
    const status = approve ? 'Onaylandı' : 'Reddedildi';
    const buttons = $$('.request-approve, .request-reject', requestRow);
    buttons.forEach(button => { button.disabled = true; });
    fetch(apiUrl('/api/records'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        module: 'talepler',
        recordType: 'talep',
        title: personName,
        status,
        payload: { values: [{ label: 'Durum', value: status }, { label: 'Ret nedeni', value: reason }] },
      }),
    }).then(async response => {
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Talep durumu SürücüDB2 tablosuna kaydedilemedi.');
      const badge = $('.status', requestRow);
      if (badge) {
        badge.textContent = status;
        badge.classList.remove('status-pending');
        badge.classList.add(status === 'Onaylandı' ? 'status-active' : 'status-pending');
      }
      requestRow.classList.add('request-complete');
      buttons.forEach(button => button.remove());
      if (reason) {
        const reasonNode = document.createElement('small');
        reasonNode.className = 'request-reason';
        reasonNode.textContent = `Açıklama: ${reason}`;
        requestRow.append(reasonNode);
      }
      const record = recordCache.get(id);
      if (record) {
        record.status = status;
        record.payload.requestStatus = status;
        record.payload.reason = reason;
        const values = record.payload.values || [];
        for (const [label, value] of [['Durum', status], ['Ret nedeni', reason]]) {
          const field = values.find(item => normalized(item.label) === normalized(label));
          if (field) field.value = value;
          else values.push({ label, value });
        }
        record.payload.values = values;
      }
      const pendingCount = $$('.request-row').filter(row => /uygunluk|bekliyor|yeni/i.test($('.status', row)?.textContent || '')).length;
      const approvedCount = $$('.request-row').filter(row => /onay/i.test($('.status', row)?.textContent || '')).length;
      const statCards = $$('.stat-card');
      if (statCards[0]) $('.stat-value', statCards[0]).textContent = String(pendingCount);
      if (statCards[1]) $('.stat-value', statCards[1]).textContent = String(approvedCount);
      if (statCards[2]) $('.stat-value', statCards[2]).textContent = String(pendingCount);
      toast(`Talep ${status.toLocaleLowerCase('tr-TR')} olarak SürücüDB2'ye kaydedildi.`);
    }).catch(error => {
      console.error(error);
      buttons.forEach(button => { button.disabled = false; });
      toast(error.message || 'Talep durumu veritabanına kaydedilemedi.');
    });
  }, true);

  // Open edit forms from the persisted record payload so labels and values stay
  // paired, and retain the database ID through the save request.
  document.addEventListener('click', event => {
    const action = event.target.closest('[data-rowaction]');
    if (action?.dataset.rowaction === 'Düzenle') {
      const row = action.closest('tr');
      const id = row?.dataset.demoId || '';
      const record = recordCache.get(id);
      if (record?.payload?.seeded) {
        event.preventDefault(); event.stopImmediatePropagation();
        toast('Bu örnek satır veritabanında kayıtlı değil; gerçek bir kayıt seçin.');
        return;
      }
      if (record && typeof window.openForm === 'function') {
        event.preventDefault(); event.stopImmediatePropagation();
        const fields = recordFields(record);
        const titles = { payment:'Ödeme düzenle', gider:'Gider düzenle', soru:'Soru ekle', 'deneme-sınavı':'Deneme sınavı düzenle', bildirim:'Bildirim düzenle', kullanıcı:'Kullanıcı düzenle' };
        window.openForm(titles[record.recordType] || 'Kaydı düzenle', fields.map(item => item.label));
        const form = $('#dynamicForm');
        form.dataset.editId = id;
        form.dataset.editRecordType = record.recordType || section;
        if (section === 'egitim' && fields.some(field => normalized(field.label) === normalized('İçerik türü'))) {
          const fileInput = $$('#dialogFields label').find(label => normalized(label.dataset.fieldLabel || label.childNodes[0]?.textContent) === normalized('PDF, video veya görsel dosyası'))?.querySelector('input[type="file"]');
          if (fileInput) { fileInput.required = false; fileInput.removeAttribute('aria-required'); }
        }
        const submit = $('button[type="submit"]', form);
        if (submit) { submit.hidden = false; submit.disabled = false; submit.style.display = 'inline-flex'; }
        const cancel = $('#cancelDialog');
        if (cancel) cancel.style.display = 'inline-flex';
        fields.forEach(field => {
          const label = $$('#dialogFields label').find(item => normalized(item.dataset.fieldLabel || item.childNodes[0]?.textContent) === normalized(field.label));
          const controls = $$('input:not([type=file]),textarea,select', label);
          const control = controls[0];
          if (!control) return;
          if (control.type === 'checkbox') {
            const selected = new Set((field.value || '').split(',').map(value => normalized(value)));
            controls.filter(item => item.type === 'checkbox').forEach(item => { item.checked = selected.has(normalized(item.value)); });
            return;
          }
          if (control.tagName === 'SELECT' && field.value && ![...control.options].some(option => option.value === field.value)) {
            const option = document.createElement('option'); option.value = field.value; option.textContent = field.value; control.append(option);
          }
          control.value = field.value ?? '';
          // A password is never returned by the API; changing a user does not
          // require resetting it.
          if (/geçici şifre/i.test(field.label)) control.required = false;
        });
        if (section === 'kursiyerler') setTimeout(loadInstructorChoices, 0);
        if (section === 'finans' && record.recordType === 'payment') setTimeout(configurePaymentForm, 0);
      }
    }
    if (action?.dataset.rowaction === 'Sil') {
      const row = action.closest('tr');
      setTimeout(() => {
        if (!row.isConnected) {
          const id = row.dataset.demoId || '';
          if (section === 'kursiyerler' && /^student:\d+$/.test(id)) fetch(apiUrl(`/api/students/${id.slice(8)}`), { method: 'DELETE' })
            .then(response => { if (!response.ok && response.status !== 404) toast('Kursiyer veritabanından silinemedi.'); else refreshStudentStats(); })
            .catch(() => toast('SQL Server bağlantısı kurulamadı.'));
          else if (section === 'ayarlar' && /^user:\d+$/.test(id)) fetch(apiUrl(`/api/users/${id.slice(5)}`), { method: 'DELETE' })
            .then(response => { if (!response.ok && response.status !== 404) toast('Kullanıcı veritabanında pasifleştirilemedi.'); })
            .catch(() => toast('SQL Server bağlantısı kurulamadı.'));
          else if (section === 'finans' && /^expense:\d+$/.test(id)) fetch(apiUrl(`/api/finance/expenses/${id.slice(8)}`), { method: 'DELETE' })
            .then(response => { if (!response.ok && response.status !== 404) toast('Gider kaydı veritabanından silinemedi.'); })
            .catch(() => toast('SQL Server bağlantısı kurulamadı.'));
          else if (section === 'egitim' && /^question:\d+$/.test(id)) fetch(apiUrl(`/api/education/questions/${id.slice(9)}`), { method: 'DELETE' })
            .then(response => { if (!response.ok && response.status !== 404) toast('Soru arşivlenemedi.'); })
            .catch(() => toast('SQL Server bağlantısı kurulamadı.'));
          else if (section === 'egitim' && /^exam:\d+$/.test(id)) fetch(apiUrl(`/api/education/exams/${id.slice(5)}`), { method: 'DELETE' })
            .then(response => { if (!response.ok && response.status !== 404) toast('Sınav arşivlenemedi.'); })
            .catch(() => toast('SQL Server bağlantısı kurulamadı.'));
          else if (section === 'mesajlar' && /^notification:\d+$/.test(id)) fetch(apiUrl(`/api/messages/notifications/${id.slice(13)}`), { method: 'DELETE' })
            .then(response => { if (!response.ok && response.status !== 404) toast('Bildirim iptal edilemedi.'); })
            .catch(() => toast('SQL Server bağlantısı kurulamadı.'));
          else if (section === 'egitmenler' && /^instructor:\d+$/.test(id)) fetch(apiUrl(`/api/instructors/${id.slice(11)}`), { method: 'DELETE' })
            .then(response => { if (!response.ok && response.status !== 404) toast('Eğitmen veritabanında pasifleştirilemedi.'); })
            .catch(() => toast('SQL Server bağlantısı kurulamadı.'));
          else if (domainTableModules.has(section) && /^(vehicle|lesson|payment|content|message):\d+$/.test(id)) fetch(apiUrl(`/api/domain/${section}/${id.split(':')[1]}`), { method: 'DELETE' })
            .then(response => { if (!response.ok && response.status !== 404) toast('Kayıt veritabanında güncellenemedi.'); })
            .catch(() => toast('SQL Server bağlantısı kurulamadı.'));
        }
      }, 0);
    }
    if (event.target.closest('.row-more')) $$('.row-menu').filter(menu => menu.closest('tr') !== event.target.closest('tr')).forEach(menu => menu.remove());
  });
  document.addEventListener('click', event => {
    const tab = event.target.closest('.detail-tabs button');
    if (!tab || section !== 'kursiyerler') return;
    const content = {
      'Genel':[['TELEFON','0532 411 28 90'],['E-POSTA','ayse.demir@email.com'],['EĞİTİM DURUMU','Direksiyon eğitiminde · 8 / 14 ders'],['ÖDEME DURUMU','₺18.000 / ₺24.000 tahsil edildi'],['SON SINAV','Teorik sınav · Başarılı'],['ATANAN EĞİTMEN','Mehmet Yılmaz']],
      'Eğitim':[['KAYIT SINIFI','B sınıfı'],['TEORİK EĞİTİM','Tamamlandı · 32 saat'],['DİREKSİYON','8 / 14 ders tamamlandı'],['EĞİTMEN','Mehmet Yılmaz']],
      'Dersler':[['SON DERS','4 Kasım · Park ve manevra'],['YAKLAŞAN DERS','6 Kasım · 10:00'],['TAMAMLANAN','8 ders'],['KALAN','6 ders']],
      'Sınavlar':[['TEORİK SINAV','Başarılı · 82 puan'],['DİREKSİYON SINAVI','12 Kasım · 09:30'],['BAŞARI DURUMU','1 sınav tamamlandı']],
      'Ödemeler':[['TOPLAM ÜCRET','₺24.000'],['TAHSİL EDİLEN','₺18.000'],['KALAN BORÇ','₺6.000'],['SONRAKİ TAKSİT','8 Kasım · ₺3.000']],
      'Belgeler':[['KİMLİK BELGESİ','Yüklendi · Görüntüle'],['SAĞLIK RAPORU','Yüklendi · Görüntüle'],['BIOMETRİK FOTOĞRAF','Eksik · Belge iste']],
      'İşlem geçmişi':[['4 KASIM','Direksiyon dersi tamamlandı'],['2 KASIM','Ödeme alındı · ₺3.000'],['1 KASIM','Kursiyer kaydı oluşturuldu']],
    };
    const grid = $('.detail-grid');
    const rows = content[tab.textContent.trim()];
    if (grid && rows) grid.innerHTML = rows.map(item=>`<div><small>${esc(item[0])}</small><b>${esc(item[1])}</b></div>`).join('');
  });

  // Week/day/month controls and date arrows update the calendar surface.
  if (section === 'takvim') {
    let offset = 0;
    const title = $('.calendar-switch strong');
    const base = new Date(2026, 10, 2);
    let monthOffset = 0;
    const initialHead = $('.week-head');
    if (initialHead?.children.length === 7) initialHead.insertAdjacentHTML('beforeend','<div>Paz 8</div>');
    $$('.week-row').forEach(row => { if (row.children.length === 7) row.insertAdjacentHTML('beforeend','<div></div>'); });
    const formatWeek = () => {
      const start = new Date(base); start.setDate(start.getDate() + offset * 7);
      const end = new Date(start); end.setDate(end.getDate() + 6);
      const fmt = date => `${date.getDate()} ${new Intl.DateTimeFormat('tr-TR',{month:'short'}).format(date)}`;
      if (title) title.textContent = `${fmt(start)} – ${fmt(end)} ${end.getFullYear()}`;
      const head = $$('.week-head > div');
      head.forEach((cell, index) => { const day = new Date(start); day.setDate(day.getDate() + index); cell.textContent = new Intl.DateTimeFormat('tr-TR',{weekday:'short',day:'numeric'}).format(day); });
    };
    $$('.calendar-switch button').forEach(button => button.addEventListener('click', () => {
      const isMonth = $('.view-switch .selected')?.textContent.trim() === 'Ay';
      if (button.textContent.includes('←')) { offset--; if (isMonth) monthOffset--; }
      else if (button.textContent.includes('→')) { offset++; if (isMonth) monthOffset++; }
      else { offset = 0; monthOffset = 0; }
      formatWeek();
    }));
    $$('.view-switch button').forEach(button => button.addEventListener('click', () => {
      const grid = $('.week-grid');
      grid?.classList.remove('calendar-day','calendar-month');
      if (button.textContent.trim() === 'Gün') grid?.classList.add('calendar-day');
      if (button.textContent.trim() === 'Ay') grid?.classList.add('calendar-month');
      if (grid && button.textContent.trim() === 'Ay') grid.querySelectorAll('.week-row').forEach(row => row.classList.toggle('month-row', true));
      else grid?.querySelectorAll('.week-row').forEach(row => row.classList.remove('month-row'));
    }));
    formatWeek();
    const calendar = $('.week-grid');
    const weekMarkup = calendar?.innerHTML || '';
    const monthStart = () => { const date = new Date(2026, 10 + monthOffset, 1); return date; };
    const renderMonth = () => {
      const first = monthStart();
      const startOffset = (first.getDay() + 6) % 7;
      const monthName = new Intl.DateTimeFormat('tr-TR',{month:'long',year:'numeric'}).format(first);
      if (title) title.textContent = monthName.charAt(0).toLocaleUpperCase('tr-TR') + monthName.slice(1);
      const weekday = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
      const names = ['Ayşe Demir','Can Özdemir','Zeynep Arslan','Kerem Yıldız'];
      const days = Array.from({length:42},(_,index)=>{const day=index-startOffset+1;const valid=day>0&&day<=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();const event=valid&&[5,8,12,18,23,27].includes(day);return `<div class="month-cell ${valid?'':'outside-month'}"><b>${valid?day:''}</b>${event?`<small>${names[day%names.length]} · Direksiyon dersi</small>`:''}</div>`}).join('');
      if (calendar) calendar.innerHTML=`<div class="month-grid"><div class="month-weekdays">${weekday.map(day=>`<span>${day}</span>`).join('')}</div><div class="month-days">${days}</div></div>`;
    };
    const renderDay = () => {
      if (!calendar) return;
      calendar.innerHTML=weekMarkup;
      calendar.classList.add('calendar-day');
      const head=$$('.week-head > div',calendar);const rows=$$('.week-row',calendar);
      head.forEach((cell,index)=>{const keep=index===3;cell.hidden=!keep;});
      rows.forEach(row=>[...row.children].forEach((cell,index)=>{if(index>0)cell.hidden=index!==4;}));
      if(title)title.textContent='5 Kasım 2026 · Perşembe';
    };
    $$('.view-switch button').forEach(button=>button.addEventListener('click',()=>{
      if(button.textContent.trim()==='Ay')renderMonth();
      else if(button.textContent.trim()==='Gün')renderDay();
      else {if(calendar){calendar.innerHTML=weekMarkup;calendar.classList.remove('calendar-day','calendar-month');}formatWeek();}
    }));
    $$('.calendar-switch button').forEach(button=>button.addEventListener('click',()=>{if($('.view-switch .selected')?.textContent.trim()==='Ay')renderMonth();}));
  }

  // Replies belong to the selected conversation. Keep each thread's replies
  // separate while switching between inbox entries.
  const inboxReplies = new Map();
  const inboxKey = item => item?.dataset.demoId || normalized($('strong', item)?.textContent || '');
  let selectedInboxItem = $('.inbox-item.chosen') || $('.inbox-item');
  let selectedInboxContact = null;
  const inboxContacts = [];
  const inboxList = $('.inbox-list');
  const inboxSearch = $('.inbox-list > .field');
  if (section === 'mesajlar' && inboxList && inboxSearch) {
    const typeFilter = document.createElement('select');
    typeFilter.id = 'inboxRecipientType'; typeFilter.className = 'field inbox-type-filter';
    [['', 'Tüm kursiyerler ve eğitmenler'], ['Kursiyer', 'Kursiyerler'], ['Eğitmen', 'Eğitmenler']]
      .forEach(([value, label]) => typeFilter.add(new Option(label, value)));
    inboxSearch.insertAdjacentElement('afterend', typeFilter);
    const renderInboxContacts = () => {
      const query = normalize(inboxSearch.value);
      const type = typeFilter.value;
      const visible = inboxContacts.filter(contact => (!type || contact.type === type)
        && (!query || normalize(`${contact.name} ${contact.subtitle}`).includes(query)));
      const list = $('.inbox-list');
      if (!list) return;
      $$('.inbox-item', list).forEach(item => item.remove());
      if (!visible.length) {
        let empty = $('.inbox-directory-empty', list);
        if (!empty) { empty = document.createElement('p'); empty.className = 'inbox-directory-empty'; list.append(empty); }
        empty.textContent = inboxContacts.length ? 'Bu filtreyle eşleşen kişi bulunamadı.' : 'Kursiyer ve eğitmen listesi yüklenemedi.';
        return;
      }
      $('.inbox-directory-empty', list)?.remove();
      visible.forEach(contact => {
        const item = document.createElement('button');
        item.type = 'button'; item.className = 'inbox-item'; item.dataset.demoId = contact.id;
        item.dataset.recipientName = contact.name; item.dataset.recipientType = contact.type;
        item.innerHTML = `<div class="person-cell"><div class="avatar avatar-sky">${esc(initials(contact.name))}</div><div><strong>${esc(contact.name)}</strong><small>${esc(contact.subtitle || contact.type)}</small></div></div><time>${esc(contact.type)}</time>`;
        if (selectedInboxContact?.id === contact.id) item.classList.add('chosen');
        item.addEventListener('click', () => { selectedInboxContact = contact; showInboxConversation(item); });
        list.append(item);
      });
    };
    inboxSearch.addEventListener('input', renderInboxContacts);
    typeFilter.addEventListener('change', renderInboxContacts);
    const loadInboxContacts = async () => {
      try {
        const [studentsResponse, instructorsResponse] = await Promise.all([
          fetch(apiUrl('/api/records/kursiyerler?limit=1000')),
          fetch(apiUrl('/api/records/egitmenler?limit=1000'))
        ]);
        if (!studentsResponse.ok || !instructorsResponse.ok) throw new Error('Alıcı listeleri alınamadı.');
        const [students, instructors] = await Promise.all([studentsResponse.json(), instructorsResponse.json()]);
        const toContact = (record, type) => {
          const fields = record.payload?.values || [];
          const name = type === 'Kursiyer'
            ? [fieldValue(fields, 'Ad'), fieldValue(fields, 'Soyad')].filter(Boolean).join(' ') || record.title
            : fieldValue(fields, 'Ad soyad') || record.title;
          const subtitle = type === 'Kursiyer'
            ? [fieldValue(fields, 'E-posta'), fieldValue(fields, 'Ehliyet sınıfı')].filter(Boolean).join(' · ')
            : [fieldValue(fields, 'Ehliyet sınıfı / yetkinlik'), fieldValue(fields, 'Mesleki bilgiler')].filter(Boolean).join(' · ');
          return { id: record.id, name: clean(name), type, subtitle: clean(subtitle) };
        };
        inboxContacts.push(...students.map(record => toContact(record, 'Kursiyer')),
          ...instructors.map(record => toContact(record, 'Eğitmen')));
        renderInboxContacts();
      } catch (error) {
        const empty = document.createElement('p'); empty.className = 'inbox-directory-empty';
        empty.textContent = 'Kişiler veritabanından yüklenemedi. API ve SQL bağlantısını kontrol edin.';
        inboxList.append(empty);
      }
    };
    loadInboxContacts();
  }
  const showInboxConversation = item => {
    if (!item) return;
    selectedInboxItem = item;
    $$('.inbox-item').forEach(entry => entry.classList.toggle('chosen', entry === item));
    const name = $('strong', item)?.textContent || 'Kursiyer';
    const snippet = $('small', item)?.textContent || 'Mesaj geçmişi';
    const person = $('.message-person');
    const bubble = $('.message-bubble p');
    const conversation = $('.message-detail');
    const contactType = selectedInboxContact?.name === name ? selectedInboxContact.type : 'Kursiyer';
    const contactSubtitle = selectedInboxContact?.name === name ? selectedInboxContact.subtitle : '';
    if (person) person.innerHTML = `<div class="person-cell"><div class="avatar avatar-sky">${esc(initials(name))}</div><div><strong>${esc(name)}</strong><small>${esc(contactType)}${contactSubtitle ? ` · ${esc(contactSubtitle)}` : ''}</small></div></div>`;
    if (bubble) bubble.textContent = snippet;
    $$('.message-bubble.own-message', conversation).forEach(reply => reply.remove());
    for (const message of inboxReplies.get(inboxKey(item)) || []) {
      const reply = document.createElement('div');
      reply.className = 'message-bubble own-message';
      reply.textContent = message;
      conversation?.insertBefore(reply, $('.message-reply', conversation));
    }
    const input = $('.message-reply textarea');
    if (input) input.value = '';
  };
  $$('.inbox-item').forEach(item => item.addEventListener('click', () => { selectedInboxContact = null; showInboxConversation(item); }));
  $('#sendMessage')?.addEventListener('click', () => {
    const field = $('.message-reply textarea');
    const message = clean(field?.value);
    if (!message) { toast('Önce yanıtınızı yazın.'); return; }
    if (!selectedInboxItem) { toast('Önce gelen kutusundan bir kişi seçin.'); return; }
    if (!selectedInboxContact) { toast('Önce listeden kursiyer veya eğitmen seçin.'); return; }
    const send = async () => {
      const values = [
        { label: 'Alıcı türü', value: selectedInboxContact.type },
        { label: 'Kursiyer / eğitmen seçimi', value: selectedInboxContact.name },
        { label: 'Konu', value: 'Sohbet yanıtı' },
        { label: 'Mesaj içeriği', value: message },
        { label: 'Gönderim türü', value: 'Kişiye özel' },
      ];
      const response = await fetch(apiUrl('/api/records'), { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: crypto.randomUUID(), module: 'mesajlar', recordType: 'mesajlar', formTitle: 'Yeni mesaj oluştur', title: 'Sohbet yanıtı', payload: { values }, status: 'Gönderildi' }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Mesaj veritabanına kaydedilemedi.');
      const key = selectedInboxContact.id;
      const replies = inboxReplies.get(key) || []; replies.push(message); inboxReplies.set(key, replies);
      const conversation = $('.message-detail');
      const reply = document.createElement('div'); reply.className = 'message-bubble own-message'; reply.textContent = message;
      conversation?.insertBefore(reply, $('.message-reply', conversation));
      field.value = '';
      toast('Mesaj seçilen kişiye veritabanına kaydedildi.');
    };
    send().catch(error => toast(error.message || 'Mesaj gönderilemedi.'));
  });
  document.addEventListener('click', event => {
    const contentEdit = event.target.closest('[data-content-open]');
    if (contentEdit) {
      const card=contentEdit.closest('.content-card');
      openForm('Eğitim içeriğini düzenle',['Başlık','Kategori / konu','İçerik türü','PDF, video veya görsel dosyası','Yayın durumu']);
      const controls=$$('#dialogFields input,#dialogFields select');
      if(controls[0])controls[0].value=$('strong',card)?.textContent||'';
      if(controls[1])controls[1].value=$('small',card)?.textContent||'';
    }
    const editExam=event.target.closest('[data-edit-exam]');
    if(editExam){
      const card=editExam.closest('.exam-created');
      const id=card?.dataset.examId || '';
      const numericId=id.split(':').at(-1);
      if(!/^\d+$/.test(numericId || '')){toast('Düzenlenecek sınav kaydı bulunamadı.');return;}
      editExam.disabled=true;
      fetch(apiUrl(`/api/education/exams/${numericId}`))
        .then(async response=>{const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||'Sınav bilgileri alınamadı.');
          const values=result.payload?.values || [];
          $('#examTitle').value=fieldValue(values,'Başlık')||result.title||'';
          const topic=fieldValue(values,'Kategori');
          const topicSelect=$('#examTopic');
          if(topic && topic!=='Tüm teorik konular' && ![...topicSelect.options].some(option=>option.value===topic)) topicSelect.add(new Option(topic,topic));
          topicSelect.value=topic==='Tüm teorik konular'?'':topic;
          $('#examQuestionCount').value=fieldValue(values,'Soru sayısı')||'10';
          $('#examDuration').value=fieldValue(values,'Süre (dakika)')||'45';
          const difficulty=fieldValue(values,'Zorluk');
          $('#examDifficulty').value=difficulty==='Karışık'?'':difficulty;
          selectedExamQuestionIds.clear();
          (result.questionIds||[]).forEach(questionId=>selectedExamQuestionIds.add(`question:${questionId}`));
          editingExamId=result.id;
          const saveButton=$('#buildExamButton');
          saveButton.dataset.editId=editingExamId;
          saveButton.textContent='Değişiklikleri kaydet';
          renderExamQuestions();
          $('#examTitle').scrollIntoView({behavior:'smooth',block:'center'});
          toast('Sınav bilgilerini ve seçili soruları düzenleyip değişiklikleri kaydedin.');
        })
        .catch(error=>toast(error.message||'Sınav bilgileri alınamadı.'))
        .finally(()=>{editExam.disabled=false;});
      return;
    }
    const publish=event.target.closest('[data-publish-exam]');
    if(publish){
      const card=publish.closest('.exam-created');
      const id=card?.dataset.examId || '';
      const numericId=id.split(':').at(-1);
      if(!/^\d+$/.test(numericId || '')){toast('Sınav kaydı bulunamadı.');return;}
      publish.disabled=true;
      fetch(apiUrl(`/api/education/exams/${numericId}/publish`),{method:'PUT'})
        .then(async response=>{const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||'Sınav yayınlanamadı.');
          examRecords=examRecords.map(record=>record.id===id?{...record,status:'Yayında'}:record);renderExamRecords();toast('Deneme sınavı veritabanında yayınlandı.');})
        .catch(error=>{publish.disabled=false;toast(error.message||'Sınav yayınlanamadı.');});
    }
    const exportReport=event.target.closest('[data-report-export]');
    if(exportReport)downloadCsv();
    if(event.target.closest('.message-reply button.button-secondary')){
      const input=document.createElement('input');input.type='file';input.accept='.pdf,.jpg,.png,.doc,.docx';input.onchange=()=>toast(input.files?.[0]?`${input.files[0].name} mesaja eklendi.`:'');input.click();
    }
    if(event.target.closest('.profile-edit .text-link')){
      const input=document.createElement('input');input.type='file';input.accept='image/*';input.onchange=()=>{const file=input.files?.[0];if(!file)return;const avatar=$('.profile-edit .avatar');if(avatar){const reader=new FileReader();reader.onload=()=>{avatar.textContent='';avatar.style.backgroundImage=`url(${reader.result})`;avatar.style.backgroundSize='cover';};reader.readAsDataURL(file);}toast('Profil fotoğrafı önizlemeye alındı.');};input.click();
    }
  });

  // Notifications and profile controls get small, usable menus.
  $('.notification-button')?.addEventListener('click', async event => {
    let menu = $('#notificationMenu');
    if (menu) { menu.remove(); return; }
    menu = document.createElement('div'); menu.id = 'notificationMenu'; menu.className = 'floating-menu';
    menu.innerHTML = '<strong>Bildirimler</strong><div class="notification-menu-items"><p>Bildirimler yükleniyor…</p></div><a href="mesajlar.html#msg-notifications">Tüm bildirimleri görüntüle →</a>';
    event.currentTarget.parentElement.append(menu);
    try {
      const response = await fetch(apiUrl('/api/messages/notifications'));
      if (!response.ok) throw new Error('Bildirimler alınamadı.');
      const records = await response.json();
      const items = $('.notification-menu-items', menu);
      if (!items) return;
      const recent = records.slice(0, 5);
      items.innerHTML = recent.length ? recent.map(record => {
        const values = record.payload?.values || [];
        const title = fieldValue(values, 'Başlık') || record.title || fieldValue(values, 'Bildirim türü') || 'Bildirim';
        const detail = fieldValue(values, 'Mesaj') || fieldValue(values, 'Alıcı seçimi') || '';
        return `<p><strong>${esc(title)}</strong>${detail ? `<span>${esc(detail)}</span>` : ''}</p>`;
      }).join('') : '<p>Henüz bildirim bulunmuyor.</p>';
    } catch (error) {
      const items = $('.notification-menu-items', menu);
      if (items) items.innerHTML = `<p>${esc(error.message || 'Bildirimler yüklenemedi.')}</p>`;
    }
  });
  $('.top-profile')?.addEventListener('click', () => { location.href = 'ayarlar.html'; });
  $('.help-card button')?.addEventListener('click', () => toast('Destek: destek@rotakursu.com · 0212 555 01 01'));

  // Report exports are limited to the selected report and date period.
  const downloadCsv = () => {
    const exportRoot = $('.module-view.selected') || $('#pageContent');
    const rows = $$('table tr', exportRoot).filter(row => !row.hidden).map(row => $$('th,td', row).map(cell => `"${clean(cell.innerText).replaceAll('"','""')}"`).join(';'));
    const data = rows.length ? rows.join('\r\n') : [...$$('.stat-card')].map(card => `"${clean($('.stat-label',card)?.textContent)}";"${clean($('.stat-value',card)?.textContent)}"`).join('\r\n');
    if (!data) { toast('Dışa aktarılacak veri bulunamadı.'); return; }
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'})); link.download = `${section}-raporu.csv`; link.click(); setTimeout(()=>URL.revokeObjectURL(link.href),1000); toast('Excel ile açılabilen CSV raporu indirildi.');
  };
  $('#exportButton')?.addEventListener('click', downloadCsv);
  const reportSources = {
    students: { title: 'Kursiyer kayıt raporu', urls: ['/api/records/kursiyerler'] },
    instructors: { title: 'Eğitmen çalışma raporu', urls: ['/api/records/takvim'] },
    'vehicle-expenses': { title: 'Araç gider raporu', urls: ['/api/finance/expenses'] },
    'income-expenses': { title: 'Gelir-gider raporu', urls: ['/api/records/finans', '/api/finance/expenses'], addType: true },
    debts: { title: 'Borç ve ödeme raporu', urls: ['/api/records/finans'] },
    'exam-results': { title: 'Sınav başarı raporu', urls: ['/api/reports/exam-results'] },
  };
  const parseReportDate = raw => {
    const value = String(raw || '').trim();
    let match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    match = value.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})/);
    if (match) return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };
  const applyReportPeriod = (records, range = null) => {
    const period = $('#reportPeriod')?.value || 'Bu ay';
    const now = new Date();
    const start = range?.start ? parseReportDate(range.start) : period === 'Bu yıl' ? new Date(now.getFullYear(), 0, 1)
      : period === 'Son 3 ay' ? new Date(now.getFullYear(), now.getMonth() - 2, 1)
      : new Date(now.getFullYear(), now.getMonth(), 1);
    const end = range?.end ? parseReportDate(range.end) : new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (end) end.setHours(23, 59, 59, 999);
    return records.filter(record => {
      const values = record?.payload?.values || [];
      const dateField = values.find(item => /tarih/i.test(item.label || ''));
      const date = parseReportDate(dateField?.value);
      return !date || date >= start && (!end || date <= end);
    });
  };
  const reportRows = records => {
    const fields = [];
    for (const record of records) for (const item of record.payload?.values || [])
      if (item?.label && !fields.includes(item.label)) fields.push(item.label);
    return { fields, rows: records.map(record => {
      const values = Object.fromEntries((record.payload?.values || []).map(item => [item.label, item.value ?? '']));
      return fields.map(field => values[field] ?? '');
    }) };
  };
  const loadReport = async (reportKey, range = null) => {
    const report = reportSources[reportKey];
    if (!report) throw new Error('Önce indirilecek raporu seçin.');
    const collections = await Promise.all(report.urls.map(async url => {
      const response = await fetch(apiUrl(url));
      if (!response.ok) throw new Error(`Rapor verisi alınamadı (HTTP ${response.status}). API ve veritabanı bağlantısını kontrol edin.`);
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    }));
    let records = collections.flat();
    if (reportKey === 'vehicle-expenses') records = records.filter(record => /yakıt|bakım|onarım/i.test(
      (record.payload?.values || []).filter(item => /kategori/i.test(item.label || '')).map(item => item.value || '').join(' ')
    ));
    if (report.addType) records = records.map(record => ({
      ...record,
      payload: { ...record.payload, values: [{ label: 'Kayıt türü', value: record.recordType === 'gider' ? 'Gider' : 'Tahsilat' }, ...(record.payload?.values || [])] }
    }));
    return { report, records: applyReportPeriod(records, range) };
  };
  const escapeReportHtml = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const exportReport = async (reportKey, format, range = null) => {
    if (!reportKey) { toast('İndirmek için önce bir rapor seçin.'); return; }
    const pdfWindow = format === 'pdf' ? window.open('', '_blank') : null;
    if (format === 'pdf' && !pdfWindow) { toast('PDF penceresi tarayıcı tarafından engellendi. Açılır pencerelere izin verin.'); return; }
    if (pdfWindow) pdfWindow.document.write('<p>Rapor hazırlanıyor…</p>');
    try {
      const { report, records } = await loadReport(reportKey, range);
      const { fields, rows } = reportRows(records);
      if (!rows.length) throw new Error('Seçilen dönem için bu raporda kayıt bulunamadı.');
      const csv = [fields, ...rows].map(row => row.map(value => `"${String(value ?? '').replaceAll('"', '""')}"`).join(';')).join('\r\n');
      if (format === 'pdf') {
        const periodLabel = range ? `${range.start} – ${range.end}` : ($('#reportPeriod')?.value || 'Bu ay');
        const heading = `<h1>${escapeReportHtml(report.title)}</h1><p>Dönem: ${escapeReportHtml(periodLabel)}</p>`;
        const table = `<table><thead><tr>${fields.map(field => `<th>${escapeReportHtml(field)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(value => `<td>${escapeReportHtml(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
        pdfWindow.document.open();
        pdfWindow.document.write(`<!doctype html><html lang="tr"><meta charset="utf-8"><title>${escapeReportHtml(report.title)}</title><style>body{font:12px Arial,sans-serif;margin:24px;color:#222}h1{font-size:20px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:6px;text-align:left}th{background:#edf3ef}@media print{button{display:none}}</style>${heading}${table}<script>window.onload=()=>window.print()<\/script></html>`);
        pdfWindow.document.close();
      } else {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
        link.download = `${report.title.toLocaleLowerCase('tr-TR').replaceAll(' ', '-')}.csv`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      }
    } catch (error) {
      pdfWindow?.close();
      toast(error.message || 'Rapor indirilemedi.');
    }
  };
  const selectReportCard = card => {
    $$('.report-card').forEach(item => item.classList.toggle('selected', item === card));
  };
  const defaultReportCard = $('.report-card');
  if (defaultReportCard) selectReportCard(defaultReportCard);
  $$('.report-card-main').forEach(button => button.addEventListener('click', () => selectReportCard(button.closest('.report-card'))));
  $$('.report-card-download').forEach(button => button.addEventListener('click', () => exportReport(button.closest('.report-card')?.dataset.report, button.dataset.reportDownload)));
  $$('.report-filters [data-report-format]').forEach(button => button.addEventListener('click', () => exportReport($('.report-card.selected')?.dataset.report, button.dataset.reportFormat)));

  const saveSettings = async (key) => {
    const content = $('.settings-content');
    if (!content) return;
    const values = $$('input,select,textarea', content).map(control => ({
      label: control.closest('label')?.childNodes[0]?.textContent?.trim() || control.name || control.type,
      value: control.type === 'checkbox' ? control.checked : control.value,
    }));
    try {
      const response = await fetch(apiUrl(`/api/settings/${encodeURIComponent(key)}`), {
        method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ values }),
      });
      if (!response.ok) throw new Error('Tercihler kaydedilemedi.');
      toast('Değişiklikler SürücüDB2 veritabanına kaydedildi.');
    } catch (error) {
      console.error(error);
      toast('Ayarlar kaydedilemedi. SQL API bağlantısını kontrol edin.');
    }
  };
  const loadProfile = async () => {
    try {
      const response = await fetch(apiUrl('/api/settings/admin-profile'));
      if (!response.ok) return;
      const saved = await response.json();
      const inputs = $$('.settings-content input');
      (saved.values || []).forEach((item,index) => { if (inputs[index]) inputs[index].value = item.value; });
    } catch (error) { console.warn('Yönetici profili yüklenemedi:', error); }
  };
  const loadSettingsUsers = async () => {
    if (section !== 'ayarlar') return;
    const tbody = $('.settings-content table tbody');
    if (!tbody) return;
    try {
      const response = await fetch(apiUrl('/api/users'));
      if (!response.ok) throw new Error('Kullanıcı listesi alınamadı.');
      const users = await response.json();
      tbody.replaceChildren();
      users.forEach(record => {
        recordCache.set(record.id, record);
        const values = record.payload?.values || [];
        const read = label => values.find(item => normalized(item.label) === normalized(label))?.value || '—';
        const name = read('Ad soyad');
        const row = document.createElement('tr'); row.dataset.demoId = record.id;
        row.innerHTML = `<td><div class="person-cell"><div class="avatar avatar-sky">${esc(initials(name))}</div><div><strong>${esc(name)}</strong></div></div></td><td>${esc(read('E-posta'))}</td><td>${esc(read('Rol'))}</td><td><span class="status status-active">${esc(read('Durum'))}</span></td><td>${esc(read('Son giriş'))}</td><td><button class="row-more" aria-label="Kayıt işlemleri">···</button></td>`;
        tbody.append(row);
      });
    } catch (error) { console.error(error); toast(error.message || 'Kullanıcı listesi yüklenemedi.'); }
  };
  if (section === 'ayarlar') loadProfile();
  window.addEventListener('message-recipient-list-request', async event => {
    if (section !== 'mesajlar') return;
    const type = event.detail?.type;
    const module = type === 'Eğitmen' ? 'egitmenler' : type === 'Kursiyer' ? 'kursiyerler' : '';
    if (!module) return;
    const options = $('#messageRecipientOptions');
    const input = $('#messageRecipient');
    if (!options || !input) return;
    const requestedType = type;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const response = await fetch(apiUrl(`/api/records/${module}?limit=1000`), { signal: controller.signal });
      clearTimeout(timeout);
      if (!response.ok) throw new Error('Alıcı listesi yüklenemedi.');
      const records = await response.json();
      if (!options.isConnected || !input.isConnected || $('#messageRecipientType')?.value !== requestedType) return;
      const people = records.map(record => {
        const fields = record.payload?.values || [];
        const name = module === 'egitmenler'
          ? fieldValue(fields, 'Ad soyad', 'Ad Soyad') || record.title || ''
          : [fieldValue(fields, 'Ad', 'Adı'), fieldValue(fields, 'Soyad', 'Soyadı')].filter(Boolean).join(' ') || record.title || '';
        const subtitle = module === 'egitmenler'
          ? [fieldValue(fields, 'Ehliyet sınıfı / yetkinlik'), fieldValue(fields, 'Mesleki bilgiler')].filter(Boolean).join(' · ')
          : [fieldValue(fields, 'E-posta'), fieldValue(fields, 'Ehliyet sınıfı')].filter(Boolean).join(' · ');
        return { name: clean(name), subtitle: clean(subtitle) };
      }).filter(person => person.name);
      const selected = recipientLabelNames();
      const rows = [...new Map(people.map(person => [person.name, person])).values()].sort((a, b) => a.name.localeCompare(b.name, 'tr')).map(personData => {
        const { name, subtitle } = personData;
        const label = document.createElement('label');
        label.dataset.recipientName = name;
        label.dataset.searchText = `${name} ${subtitle}`.toLocaleLowerCase('tr-TR');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox'; checkbox.value = name; checkbox.checked = selected.has(name);
        const avatar = document.createElement('span'); avatar.className = 'message-recipient-avatar'; avatar.textContent = initials(name);
        const detail = document.createElement('span'); detail.className = 'message-recipient-detail';
        const person = document.createElement('strong'); person.textContent = name;
        const info = document.createElement('small'); info.textContent = subtitle || (module === 'egitmenler' ? 'Eğitmen' : 'Kursiyer');
        detail.append(person, info);
        label.append(avatar, detail, checkbox);
        return label;
      });
      if (rows.length) options.replaceChildren(...rows);
      else options.innerHTML = '<div class="message-recipient-state">Bu türde kayıtlı kişi bulunamadı.</div>';
      function recipientLabelNames() {
        try { return new Set(JSON.parse($('[data-field-label="Kursiyer / eğitmen seçimi"], [data-field-label="Kursiyer veya eğitmen"]')?.dataset.selectedRecipients || '[]')); }
        catch { return new Set(); }
      }
    } catch (error) {
      if (options.isConnected) options.innerHTML = `<div class="message-recipient-state">${error.name === 'AbortError' ? 'Veritabanından yanıt alınamadı (12 sn zaman aşımı). API ve SQL bağlantısını kontrol edin.' : 'Kişi listesi alınamadı. API bağlantısını kontrol edin.'}</div>`;
      toast(error.name === 'AbortError' ? 'Kişi listesi isteği zaman aşımına uğradı.' : (error.message || 'Alıcı listesi alınamadı.'));
    }
  });
  document.addEventListener('click', event => {
    if (section === 'ayarlar' && event.target.closest('[data-setting="users"]')) loadSettingsUsers();
  });
  $('#saveSettings')?.addEventListener('click', () => saveSettings('admin-profile'));
  document.addEventListener('click', event => {
    if (event.target.closest('[data-save-settings]')) {
      const active = $('.settings-nav [data-setting].selected')?.dataset.setting || 'notifications';
      saveSettings(active);
    }
  });
})();
