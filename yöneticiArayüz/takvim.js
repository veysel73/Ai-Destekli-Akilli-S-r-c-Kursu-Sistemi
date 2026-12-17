window.pageFormFields = {
  takvim: ['Kursiyer', 'Eğitmen', 'Araç / plaka', 'Tarih', 'Başlangıç saati', 'Bitiş saati', 'Ders durumu', 'Açıklama']
};

const openScheduleForm = window.openForm;
window.openForm = function(name, fields) {
  openScheduleForm(name, fields);
  const form = document.querySelector('#dynamicForm');
  const dialog = document.querySelector('#formDialog');
  form?.classList.add('schedule-form');
  dialog?.classList.add('schedule-form-dialog');
  document.querySelectorAll('#dialogFields label').forEach(label => {
    const labelText = (label.dataset.fieldLabel || label.childNodes[0]?.textContent || '').trim();
    const optional = labelText === 'Açıklama' || labelText === 'Araç / plaka';
    label.querySelectorAll('input, select, textarea').forEach(control => {
      control.required = !optional;
      if (!optional) control.setAttribute('aria-required', 'true');
      else control.removeAttribute('aria-required');
    });
  });

  const statusLabel = [...document.querySelectorAll('#dialogFields label')]
    .find(label => (label.childNodes[0]?.textContent || '').trim() === 'Ders durumu');
  const statusSelect = statusLabel?.querySelector('select');
  if (statusSelect) {
    statusSelect.innerHTML = '<option value="">Durum seçin</option><option>Planlandı</option><option>Devam ediyor</option><option>Tamamlandı</option><option>Ertelendi</option><option>İptal edildi</option>';
  }
};
