const script = document.createElement('script');
script.src = chrome.runtime.getURL('main.js');
script.onload = () => script.remove();
(document.head || document.documentElement).appendChild(script);

window.addEventListener('message', (event) => {
  if (event.source !== window || !event.data || event.data.type !== 'IVS_TRANSCRIBE') return;

  chrome.runtime.sendMessage({
    type: 'TRANSCRIBE',
    url: event.data.url
  }, (response) => {
    window.postMessage({
      type: 'IVS_TRANSCRIBE_RESULT',
      id: event.data.id,
      text: response?.text,
      error: response?.error
    }, '*');
  });
});