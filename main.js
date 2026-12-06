chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'TRANSCRIBE') {
    (async () => {
      try {
        const audioRes = await fetch(msg.url);
        const blob = await audioRes.blob();

        const buffer = await blob.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = '';
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
        }
        const base64 = btoa(binary);

        const tr = await fetch('https://quillbot.com/api/raven/stt/process-recording', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioData: base64,
            language: 'fr',
            mode: 'text'
          })
        });

        const json = await tr.json();
        const text = json?.data?.raw || json?.data?.text || json?.raw || json?.text || json?.message || 'Pas de texte';
        sendResponse({ text: typeof text === 'string' ? text : JSON.stringify(text) });
      } catch (err) {
        sendResponse({ error: err.message });
      }
    })();
    return true;
  }
});