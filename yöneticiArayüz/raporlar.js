window.pageFormFields = {
  raporlar: ['Başlık', 'Tarih', 'Açıklama']
};

const openReportForm = window.openForm;
window.openForm = function(name, fields) {
  openReportForm(name, fields);
  if (!/rapor oluştur/i.test(name || '') && !fields?.some(field => field === 'Rapor türü')) return;
  document.querySelector('#dynamicForm')?.classList.add('report-create-form');
  document.querySelector('#formDialog')?.classList.add('report-create-form-dialog');
  const labels = [...document.querySelectorAll('#dialogFields label')];
  labels.forEach(label => label.querySelectorAll('input, select, textarea').forEach(control => {
    control.required = true;
    control.setAttribute('aria-required', 'true');
  }));

  const replaceWithSelect = (labelText, placeholder, options) => {
    const label = labels.find(item => (item.dataset.fieldLabel || item.childNodes[0]?.textContent || '').trim() === labelText);
    const previous = label?.querySelector('input,select');
    if (!label || !previous) return;
    const select = document.createElement('select');
    select.className = 'field';
    select.required = true;
    select.setAttribute('aria-required', 'true');
    select.add(new Option(placeholder, ''));
    options.forEach(([value, text]) => select.add(new Option(text, value)));
    previous.replaceWith(select);
  };

  replaceWithSelect('Rapor türü', 'Rapor türü seçin', [
    ['students', 'Kursiyer kayıt raporu'],
    ['instructors', 'Eğitmen çalışma raporu'],
    ['vehicle-expenses', 'Araç gider raporu'],
    ['income-expenses', 'Gelir-gider raporu'],
    ['debts', 'Borç ve ödeme raporu'],
    ['exam-results', 'Sınav başarı raporu'],
  ]);
  replaceWithSelect('Dosya türü', 'Dosya türü seçin', [['pdf', 'PDF'], ['csv', 'CSV / Excel']]);
};
