window.pageFormFields = {
  araclar: ['Plaka', 'Marka', 'Model', 'Model yılı', 'Araç durumu', 'Sigorta bitiş tarihi', 'Muayene tarihi', 'Son bakım tarihi', 'Sonraki bakım tarihi']
};

const openVehicleForm = window.openForm;
window.openForm = function(name, fields) {
  openVehicleForm(name, fields);
  document.querySelector('#dynamicForm')?.classList.add('vehicle-form');
  document.querySelector('#formDialog')?.classList.add('vehicle-form-dialog');
  document.querySelectorAll('#dialogFields label').forEach(label => {
    label.querySelectorAll('input, select, textarea').forEach(control => {
      control.required = true;
      control.setAttribute('aria-required', 'true');
    });
  });
};
