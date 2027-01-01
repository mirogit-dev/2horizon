// Landing do 2Horizon — modal "contas em breve" (sem login falso).
(function () {
  var modal = document.getElementById('login-modal');
  if (!modal) return;
  function open() { modal.hidden = false; }
  function close() { modal.hidden = true; }
  document.querySelectorAll('[data-open-login]').forEach(function (b) {
    b.addEventListener('click', open);
  });
  document.querySelectorAll('[data-close-login]').forEach(function (b) {
    b.addEventListener('click', close);
  });
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) close();
  });
})();
