window.pageFormFields = {
  egitmenler: ['Ad soyad', 'Telefon', 'E-posta', 'Adres', 'Mesleki bilgiler', 'Ehliyet sınıfı / yetkinlik', 'İşe başlama tarihi', 'Çalışma durumu', 'Çalışma günleri', 'Başlangıç saati', 'Bitiş saati']
};

const instructorDays = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const licenseClasses = ['M', 'A1', 'A2', 'A', 'B1', 'B', 'BE', 'C1', 'C1E', 'C', 'CE', 'D1', 'D1E', 'D', 'DE', 'F', 'G'];
const baseOpenForm = window.openForm;
window.openForm = function(name, fields) {
  baseOpenForm(name, fields);
  const form = document.querySelector('#dynamicForm');
  const dialog = document.querySelector('#formDialog');
  form?.classList.add('instructor-form');
  dialog?.classList.add('instructor-form-dialog');

  document.querySelectorAll('#dialogFields label').forEach(label => {
    label.querySelectorAll('input, select, textarea').forEach(control => {
      control.required = true;
      control.setAttribute('aria-required', 'true');
    });
  });

  const labels = [...document.querySelectorAll('#dialogFields label')];
  const dayLabel = labels.find(label => (label.childNodes[0]?.textContent || '').trim() === 'Çalışma günleri');
  if (dayLabel) {
    dayLabel.dataset.fieldLabel = 'Çalışma günleri';
    dayLabel.innerHTML = `<span class="field-label">Çalışma günleri</span><span class="instructor-day-picker">${instructorDays.map(day => `<span class="day-option"><input type="checkbox" value="${day}"><span>${day}</span></span>`).join('')}</span>`;
  }

  const statusLabel = labels.find(label => (label.childNodes[0]?.textContent || '').trim() === 'Çalışma durumu');
  const statusSelect = statusLabel?.querySelector('select');
  if (statusSelect) statusSelect.innerHTML = '<option value="">Seçiniz</option><option>Görevde</option><option>İzinli</option><option>Pasif</option>';

  const licenseLabel = labels.find(label => (label.childNodes[0]?.textContent || '').trim() === 'Ehliyet sınıfı / yetkinlik');
  const licenseSelect = licenseLabel?.querySelector('select');
  if (licenseSelect) licenseSelect.innerHTML = `<option value="">Seçiniz</option>${licenseClasses.map(value => `<option value="${value}">${value}</option>`).join('')}`;
};

document.addEventListener('submit', event => {
  if (!event.target.matches('#dynamicForm') || !document.body.matches('[data-page="egitmenler"]')) return;
  const days = [...document.querySelectorAll('#dialogFields .instructor-day-picker input[type="checkbox"]')];
  if (days.length && !days.some(day => day.checked)) {
    event.preventDefault();
    event.stopImmediatePropagation();
    window.showToast?.('En az bir çalışma günü seçin.');
  }
}, true);
