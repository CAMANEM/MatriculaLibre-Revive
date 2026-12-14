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
        status.textContent = 'Error: ' + chrome.runtime.lastError.message;
        return;
      }
      if (response && response.ok) {
        status.textContent = 'Listo. Mira la consola azul abajo a la izquierda.';
      } else {
        status.textContent = 'Fallo: ' + ((response && response.error) || 'desconocido');
      }
    });
  });
});
