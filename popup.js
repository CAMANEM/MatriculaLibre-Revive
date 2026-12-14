window.addEventListener('click',function(e){
  if(e.target.href!==undefined){
    chrome.tabs.create({url:e.target.href})
  }
})

document.addEventListener('DOMContentLoaded', function () {
  var btn = document.getElementById('btnActivar');
  var status = document.getElementById('status');
  if (!btn) return;

  btn.addEventListener('click', function () {
    status.textContent = 'Activando...';
    chrome.runtime.sendMessage({ txt: 'injectNow' }, function (response) {
      if (chrome.runtime.lastError) {
        status.textContent = 'Error runtime: ' + chrome.runtime.lastError.message;
        return;
      }
      if (!response) {
        status.textContent = 'Sin respuesta del service worker. Mira Errors en chrome://extensions';
        return;
      }
      if (response.ok) {
        status.textContent = 'OK diag=' + response.diag +
          ' files=' + response.files +
          ' | URL=' + response.tabUrl;
      } else {
        status.textContent = 'Fallo: ' + (response.error || 'desconocido') +
          ' | URL=' + (response.tabUrl || '');
      }
    });
  });
});
