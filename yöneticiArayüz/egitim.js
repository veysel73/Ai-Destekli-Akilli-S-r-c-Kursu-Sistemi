window.pageFormFields = {
  egitim: ['Başlık', 'Kategori / konu', 'İçerik türü', 'PDF, video veya görsel dosyası', 'Yayın durumu']
};

const openEducationForm = window.openForm;
window.openForm = function(name, fields) {
  openEducationForm(name, fields);
  const isContentForm = /eğitim içeri/i.test(name || '') || fields?.some(field => field === 'İçerik türü');
  if (!isContentForm) return;
  document.querySelector('#dynamicForm')?.classList.add('education-content-form');
  document.querySelector('#formDialog')?.classList.add('education-content-form-dialog');
  document.querySelectorAll('#dialogFields label').forEach(label => {
    label.querySelectorAll('input, select, textarea').forEach(control => {
      control.required = true;
      control.setAttribute('aria-required', 'true');
    });
  });
};
