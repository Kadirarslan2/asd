const { contextBridge, ipcRenderer, webFrame } = require('electron');

contextBridge.exposeInMainWorld('api', {
  load: () => ipcRenderer.invoke('db:load'),
  save: data => ipcRenderer.invoke('db:save', data),
  exportBackup: data => ipcRenderer.invoke('db:export', data),
  importBackup: () => ipcRenderer.invoke('db:import'),
  saveText: (name, content) => ipcRenderer.invoke('file:saveText', { name, content }),
  printHtml: html => ipcRenderer.invoke('print:html', html),
  dataPath: () => ipcRenderer.invoke('app:dataPath'),
  setZoom: f => webFrame.setZoomFactor(f),
  coverSearch: term => ipcRenderer.invoke('cover:search', term),
  coverFetch: id => ipcRenderer.invoke('cover:fetch', id),
});
