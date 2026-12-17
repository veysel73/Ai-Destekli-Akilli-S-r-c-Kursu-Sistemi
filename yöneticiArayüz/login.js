const password = document.getElementById('password');

document.getElementById('togglePassword').onclick = () => {
  password.type = password.type === 'password' ? 'text' : 'password';
  document.getElementById('togglePassword').textContent =
    password.type === 'password' ? 'Göster' : 'Gizle';
};

document.getElementById('forgotPassword').onclick = () => {
  document.getElementById('loginToast').textContent =
    'Şifre sıfırlama bağlantısı için kurs yöneticinizle iletişime geçin.';
};

document.getElementById('loginForm').onsubmit = event => {
  event.preventDefault();
  const toast = document.getElementById('loginToast');
  toast.style.color = '#a65f4d';
  toast.textContent = 'Demo arayüz: giriş doğrulaması henüz yapılandırılmadı.';
};