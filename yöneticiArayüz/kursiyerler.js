window.pageFormFields = {
  kursiyerler: ['Ad', 'Soyad', 'T.C. kimlik numarası', 'Doğum tarihi', 'Telefon', 'E-posta', 'Adres', 'Ehliyet sınıfı', 'Kayıt tarihi', 'Kurs ücreti', 'Atanan eğitmen', 'Açıklama']
};

const licenseClasses = ['M', 'A1', 'A2', 'A', 'B1', 'B', 'BE', 'C1', 'C1E', 'C', 'CE', 'D1', 'D1E', 'D', 'DE', 'F', 'G'];
const baseOpenForm = window.openForm;
window.openForm = function(name, fields) {
  baseOpenForm(name, fields);
  const form = document.querySelector('#dynamicForm');
  const dialog = document.querySelector('#formDialog');
  form?.classList.add('student-form');
  dialog?.classList.add('student-form-dialog');
  document.querySelectorAll('#dialogFields label').forEach(label => {
    const labelText = (label.childNodes[0]?.textContent || '').trim();
    const isOptional = labelText === 'Açıklama';
    label.querySelectorAll('input, select, textarea').forEach(control => {
      control.required = !isOptional;
      if (!isOptional) control.setAttribute('aria-required', 'true');
    });
  });
  const licenseLabel = [...document.querySelectorAll('#dialogFields label')]
    .find(label => (label.childNodes[0]?.textContent || '').trim() === 'Ehliyet sınıfı');
  const select = licenseLabel?.querySelector('select');
  if (!select) return;
  const selected = select.value;
  select.innerHTML = `<option value="">Seçiniz</option>${licenseClasses.map(value => `<option value="${value}">${value}</option>`).join('')}`;
  select.value = selected;
};
