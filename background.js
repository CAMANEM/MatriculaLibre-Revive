// Copyright 2018 The Chromium Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

function esUrlMatricula(url) {
  return typeof url === "string" &&
    url.indexOf("https://tec-appsext.itcr.ac.cr/Matricula/") === 0;
}

function inyectarEnTab(tabId) {
  // 1) content script: consola + extensionId en el DOM
  // 2) script.js en MAIN world (sin <script src=chrome-extension://...>)
  return chrome.scripting.executeScript({
    target: { tabId: tabId },
    files: ["contentScript.js"]
  }).then(function () {
    return chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ["script.js"],
      world: "MAIN"
    });
  });
}

// respaldo si content_scripts del manifest no corre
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
      if (!tabs[0] || !tabs[0].id) {
        sendResponse({ ok: false, error: "no tab" });
        return;
      }
      var tab = tabs[0];
      if (!esUrlMatricula(tab.url)) {
        sendResponse({
          ok: false,
          error: "Abrí frmMatricula.aspx primero. URL actual: " + (tab.url || "(vacía)")
        });
        return;
      }
      inyectarEnTab(tab.id).then(function () {
        sendResponse({ ok: true, tabUrl: tab.url });
      }).catch(function (err) {
        sendResponse({ ok: false, error: String(err && err.message ? err.message : err) });
      });
    });
    return true;
  }
});
