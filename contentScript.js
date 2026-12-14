// evita listeners duplicados si se reinyecta
if (window.__matriculaLibreCS) {
  // aun asi asegura que la UI exista
  asegurarUI();
} else {
  window.__matriculaLibreCS = true;

  chrome.runtime.onMessage.addListener(gotMessage);

  function gotMessage(message, sender, sendResponse){
      console.log(message.txt);
      if (message.txt == "runScript"){
          // aqui codigo para ejecutar
      }
  }

  window.addEventListener("message", function(event) {
      // solo escuchamos eventos de la ventada
    if (event.source != window){
      return;
    }
    // solo usamos los datos que vienen de la pagina
    if (event.data.type && (event.data.type == "FROM_PAGE")) {
      console.log("Se recibieron las suscripciones en el content script");
      console.log(event.data.suscripciones);
      chrome.storage.sync.set({"suscripciones": event.data.suscripciones}, function() {
          console.log("se guardaron las suscripciones");
      });
    }
  }, false);

  console.log('%c moxdi.com', "color: white; background: rgb(30,87,153); background: -moz-linear-gradient(left, rgba(30,87,153,1) 0%, rgba(41,137,216,1) 50%, rgba(125,185,232,1) 100%); background: -webkit-linear-gradient(left, rgba(30,87,153,1) 0%,rgba(41,137,216,1) 50%,rgba(125,185,232,1) 100%); background: linear-gradient(to right, rgba(30,87,153,1) 0%,rgba(41,137,216,1) 50%,rgba(125,185,232,1) 100%); filter: progid:DXImageTransform.Microsoft.gradient( startColorstr='#1e5799', endColorstr='#7db9e8',GradientType=1 ); font-size: x-large");
  console.log("content script ready");

  chrome.storage.sync.get(['suscripciones'], function(result) {
      window.postMessage({"type": "FROM_EXTENSION","suscripciones": result.suscripciones},"*");
  });

  asegurarUI();
}

function asegurarUI(){
  function run(){
    if(!document.body){
      setTimeout(run, 50);
      return;
    }

    var logBubble = document.getElementById("consolaActividad");
    if(!logBubble){
      logBubble = document.createElement('div');
      logBubble.id = "consolaActividad";
      logBubble.style = "position: fixed; bottom: 0; left: 0; z-index: 2147483647; background: rgba(55, 93, 212, 0.9); border: 2px solid #fff; border-radius: .4em; width: 500px; max-width: 90vw; padding: 30px 20px; margin: 1em 1em; color: white; font-weight: bold; font-size: 130%; text-shadow: 0 -0.05em 0.1em rgba(0,0,0,.3); height: 80px; overflow: auto; ";
      logBubble.textContent = "Consola de Actividad";
      document.body.appendChild(logBubble);
    }

    if(!document.getElementById("extensionId")){
      var extensionId = document.createElement('div');
      extensionId.id = "extensionId";
      extensionId.style = "display:none";
      extensionId.textContent = chrome.runtime.id;
      (document.head || document.documentElement).appendChild(extensionId);
    } else {
      document.getElementById("extensionId").textContent = chrome.runtime.id;
    }

    if(!document.getElementById("moxdiButt")){
      var moxdibut = document.createElement('a');
      moxdibut.id = "moxdiButt";
      moxdibut.style = "margin:1.5rem;position: fixed;bottom: 0px;right: 0;z-index: 2147483647;display: inline-block;padding: .5rem;font-size: 1rem;cursor: pointer;text-align: center;text-decoration: none;outline: none;color: #00FFCE;background-color: #1A1F1E;border: none; border-radius: 5px;";
      moxdibut.href = "https://www.moxdi.com";
      moxdibut.textContent = "Visita mi otro proyecto Moxdi";
      document.body.appendChild(moxdibut);
    }

    // injectar script de pagina si falta
    var existing = document.querySelector('script[data-matricula-libre="1"]');
    if(!existing){
      var s = document.createElement('script');
      s.src = chrome.runtime.getURL('script.js');
      s.setAttribute("data-matricula-libre", "1");
      (document.head || document.documentElement).appendChild(s);
    }
  }
  run();
}
