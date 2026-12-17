window.pageFormFields = {
  ayarlar: ['Ad soyad', 'E-posta', 'Rol', 'Yetkiler', 'Durum']
};

const applySavedTheme = theme => {
  const supportedThemes = ['light', 'dark', 'sage', 'blue', 'sand', 'lavender'];
  const selected = supportedThemes.includes(theme) ? theme : 'light';
  document.documentElement.dataset.theme = selected;
  try { localStorage.setItem('rota-theme', selected); } catch { /* storage may be unavailable */ }
};

applySavedTheme(localStorage.getItem('rota-theme') || 'light');
document.querySelector('#exportButton')?.remove();
document.querySelector('#primaryAction')?.remove();

document.addEventListener('click', event => {
  const tab = event.target.closest('.settings-nav [data-setting="appearance"]');
  if (!tab) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  document.querySelectorAll('.settings-nav button').forEach(button => button.classList.toggle('selected', button === tab));
  const content = document.querySelector('.settings-content');
  if (!content) return;
  content.innerHTML = `
    <article class="panel appearance-panel">
      <div class="panel-heading"><div><h2>Görünüm ve tema</h2><p>Yönetim panelinin renk temasını seçin.</p></div></div>
      <label class="theme-setting" for="themeSelect"><span><strong>Renk teması</strong><small>Açık veya koyu görünümü seçin. Tercihiniz bu tarayıcıda saklanır.</small></span>
        <select class="field" id="themeSelect" aria-label="Renk teması">
          <option value="light">Varsayılan açık</option>
          <option value="sage">Yumuşak adaçayı</option>
          <option value="blue">Sisli mavi</option>
          <option value="sand">Sıcak kum</option>
          <option value="lavender">Soluk lavanta</option>
          <option value="dark">Koyu tema</option>
        </select>
      </label>
      <div class="theme-preview" aria-hidden="true"><div class="theme-preview-sidebar"></div><div class="theme-preview-card"><span></span><span></span><span></span></div></div>
    </article>`;
  const select = document.querySelector('#themeSelect');
  select.value = document.documentElement.dataset.theme || 'light';
  select.addEventListener('change', () => applySavedTheme(select.value));
}, true);
