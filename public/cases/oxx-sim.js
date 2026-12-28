/* OXX — starts the engine window only when it comes near the screen (the 3D library is 670 KB). */
const host = document.getElementById('oxEngine');
if (host) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); import('./oxx-sim-app.js').catch(() => host.classList.add('failed')); } }, { rootMargin: '600px' }); io.observe(host); }
