// Copyright 2018 The Chromium Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

function esUrlMatricula(url) {
  if (typeof url !== "string") return false;
  return /tec-appsext\.itcr\.ac\.cr\/Matricula/i.test(url);
}

function pintarConsolaDiagnostico() {
  try {
    var existing = document.getElementById("consolaActividad");
    if (existing) {
      existing.textContent = "Consola de Actividad (diagnostico OK)";
      existing.style.background = "rgba(0,160,0,0.95)";
      return "updated";
    }
    var d = document.createElement("div");
    d.id = "consolaActividad";
    d.textContent = "Consola de Actividad (diagnostico OK)";
    d.style.cssText = "position:fixed;bottom:0;left:0;z-index:2147483647;background:rgba(200,0,0,0.95);border:3px solid #fff;border-radius:8px;width:520px;max-width:95vw;padding:24px;margin:12px;color:#fff;font:700 18px/1.3 sans-serif;";
    (document.body || document.documentElement).appendChild(d);
    return "created";
  } catch (e) {
    return "error:" + String(e);
  }
}

function inyectarEnTab(tabId) {
  // Paso A: inyeccion inline (no depende de archivos) para verificar permisos
  return chrome.scripting.executeScript({
    target: { tabId: tabId },
    func: pintarConsolaDiagnostico
  }).then(function (diagResults) {
    var diag = (diagResults && diagResults[0] && diagResults[0].result) || "unknown";
    // Paso B: content script completo
    return chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ["contentScript.js"]
    }).then(function () {
      // Paso C: logica de pagina
      return chrome.scripting.executeScript({
        target: { tabId: tabId },
        files: ["script.js"],
        world: "MAIN"
      }).then(function () {
        return { diag: diag, files: "ok" };
      });
    }).catch(function (err) {
      return { diag: diag, files: "fail:" + String(err && err.message ? err.message : err) };
    });
  });
}

chrome.tabs.onUpdated.addListener(function (tabId, changeInfo, tab) {
  if (changeInfo.status !== "complete" || !esUrlMatricula(tab.url)) {
    return;
  }
  inyectarEnTab(tabId).catch(function (err) {
    console.warn("Matricula Libre inject failed", err);
  });
});

chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  if (message && message.txt === "injectNow") {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (chrome.runtime.lastError) {
        sendResponse({ ok: false, error: chrome.runtime.lastError.message });
        return;
      }
      if (!tabs[0] || !tabs[0].id) {
        sendResponse({ ok: false, error: "no tab" });
        return;
      }
      var tab = tabs[0];
      inyectarEnTab(tab.id).then(function (result) {
        sendResponse({
          ok: true,
          tabUrl: tab.url || "(sin url)",
          diag: result && result.diag,
          files: result && result.files
        });
      }).catch(function (err) {
        sendResponse({
          ok: false,
          tabUrl: tab.url || "(sin url)",
          error: String(err && err.message ? err.message : err)
        });
      });
    });
    return true;
  }
});
