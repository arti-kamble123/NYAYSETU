const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--user-data-dir=C:\\NYAYSETU\\.edge-temp',
  '--remote-debugging-port=9222',
  '--window-size=390,844',
  'http://localhost:5173/dashboard?menu=cases-my'
]);

setTimeout(async () => {
  try {
    const listRes = await fetch('http://localhost:9222/json');
    const tabs = await listRes.json();
    const appTab = tabs.find(t => t.url.includes('localhost:5173'));
    if (!appTab) {
      console.log('App tab not found', tabs);
      proc.kill();
      process.exit(1);
    }

    const ws = new WebSocket(appTab.webSocketDebuggerUrl);
    ws.onopen = () => {
      const expr = `
        (() => {
          const docW = document.documentElement.scrollWidth;
          const winW = window.innerWidth;
          const bodyW = document.body.scrollWidth;
          const badEls = [];
          document.querySelectorAll('*').forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.right > winW + 1) {
              badEls.push({
                tag: el.tagName,
                cls: String(el.className),
                rectRight: Math.round(rect.right),
                rectWidth: Math.round(rect.width),
                scrollWidth: el.scrollWidth,
                clientWidth: el.clientWidth,
                text: el.innerText ? el.innerText.substring(0, 30).replace(/\\n/g, ' ') : ''
              });
            }
          });
          return { winW, docW, bodyW, badEls: badEls.slice(0, 30) };
        })()
      `;
      const msg = {
        id: 1,
        method: 'Runtime.evaluate',
        params: {
          expression: expr,
          returnByValue: true
        }
      };
      ws.send(JSON.stringify(msg));
    };

    ws.onmessage = (event) => {
      const resp = JSON.parse(event.data);
      if (resp.id === 1) {
        console.log('RESULT:', JSON.stringify(resp.result?.result?.value, null, 2));
        ws.close();
        proc.kill();
        process.exit(0);
      }
    };
  } catch (e) {
    console.error('Error:', e);
    proc.kill();
    process.exit(1);
  }
}, 3000);
