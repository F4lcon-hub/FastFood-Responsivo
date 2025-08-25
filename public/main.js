/**
 * public/main.js
 * Lógica do frontend para controlar a simulação e renderizar a visualização animada.
 *
 * Principais responsabilidades:
 * - Enviar comandos para o backend (/control/start, /control/stop)
 * - Buscar /status periodicamente e atualizar a UI
 * - Gerenciar tokens animados para cada pedido
 * - Fornecer acessibilidade básica (tabindex, atalhos, ARIA)
 *
 * Observação: este arquivo usa fetch() e requestAnimationFrame no navegador.
 */

async function fetchOrders() {
  const res = await fetch('/orders');
  return res.json();
}

function renderOrders(data) {
  const container = document.getElementById('orders-list');
  if (!data || data.length === 0) {
    container.innerText = 'Nenhum pedido';
    return;
  }
  const html = data.map(o => `
    <div class="order ${o.status}">
      <div>#${o.id} — ${o.customerName}</div>
      <div>Itens: ${o.items.join(', ')}</div>
      <div>Status: ${o.status}</div>
    </div>
  `).join('');
  container.innerHTML = html;
}

/**
 * Inicia a simulação com os intervalos especificados.
 * Envia uma requisição POST para /control/start com os parâmetros de configuração.
 *
 * @param {number} cookInterval - Intervalo do cozinheiro em milissegundos.
 * @param {number} customerInterval - Intervalo de chegada do cliente em milissegundos.
 * @returns {Promise<Response>} - A promessa da requisição fetch.
 */
async function postStart(cookInterval, customerInterval) {
  var args = { cookTickMs: cookInterval, customerIntervalMs: customerInterval };
  if (arguments.length > 2) args.orderTakerMs = arguments[2];
  if (arguments.length > 3) args.deliveryDelayMs = arguments[3];
  if (arguments.length > 4) args.simulationDurationMs = arguments[4];
  return fetch('/control/start', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args)
  });
}

/**
 * Para a simulação atual.
 * Envia uma requisição POST para /control/stop.
 *
 * @returns {Promise<Response>} - A promessa da requisição fetch.
 */
async function postStop() {
  return fetch('/control/stop', { method: 'POST' });
}

/**
 * Busca o status atual da simulação.
 * Envia uma requisição GET para /status e retorna o JSON da resposta.
 *
 * @returns {Promise<Object>} - A promessa com o objeto de status da simulação.
 */
async function fetchStatus() {
  const res = await fetch('/status');
  return res.json();
}

/**
 * Valida os intervalos do cozinheiro e do cliente.
 * Exibe mensagens de aviso ou sucesso no elemento com id "warning".
 *
 * @param {number} cookMs - Intervalo do cozinheiro em milissegundos.
 * @param {number} custMs - Intervalo de chegada do cliente em milissegundos.
 * @returns {boolean} - Verdadeiro se os intervalos forem válidos, falso caso contrário.
 */
function validateIntervals(cookMs, custMs) {
  const warningEl = document.getElementById('warning');
  warningEl.innerText = '';
  warningEl.style.color = 'crimson';
  if (!Number.isFinite(cookMs) || cookMs < 50) { warningEl.innerText = 'Erro: intervalo do cozinheiro inválido. Deve ser um número inteiro >= 50 ms.'; return false; }
  if (!Number.isFinite(custMs) || custMs < 50) { warningEl.innerText = 'Erro: intervalo de chegada inválido. Deve ser um número inteiro >= 50 ms.'; return false; }
  warningEl.style.color = 'green';
  warningEl.innerText = 'Configurações válidas. Clique em Start para iniciar a simulação.';
  return true;
}

document.getElementById('btn-start').addEventListener('click', () => {
  const cookMs = Number(document.getElementById('input-cook-interval').value);
  const custMs = Number(document.getElementById('input-customer-interval').value);
  const otMs = Number(document.getElementById('input-ordertaker-interval').value);
  const delMs = Number(document.getElementById('input-delivery-interval').value);
  const simDur = Number(document.getElementById('input-simulation-duration').value);
  if (!validateIntervals(cookMs, custMs)) return;
  if (!Number.isFinite(otMs) || otMs < 10) { document.getElementById('warning').innerText = 'OrderTaker interval deve ser um número >= 10ms'; return; }
  if (!Number.isFinite(delMs) || delMs < 0) { document.getElementById('warning').innerText = 'Delivery interval deve ser um número >= 0ms'; return; }
  if (!Number.isFinite(simDur) || simDur < 0) { document.getElementById('warning').innerText = 'Duração da simulação deve ser um número >= 0 ms (0 = contínua)'; return; }
  postStart(cookMs, custMs, otMs, delMs, simDur).then(() => console.log('started'));
});

document.getElementById('btn-stop').addEventListener('click', () => {
  postStop().then(() => console.log('stopped'));
});

// Compact mode toggle
const compactCheckbox = document.getElementById('input-compact');
function setCompact(enabled) {
  if (enabled) document.body.classList.add('compact'); else document.body.classList.remove('compact');
}
compactCheckbox.addEventListener('change', (e) => setCompact(e.target.checked));
// auto-enable on small screens
if (window.innerWidth <= 800) { compactCheckbox.checked = true; setCompact(true); }

// Dark mode toggle
const darkBtn = document.getElementById('btn-darkmode');
function setDark(enabled) {
  if (enabled) { document.body.classList.add('dark'); darkBtn.classList.add('active'); darkBtn.innerText = 'Modo claro'; }
  else { document.body.classList.remove('dark'); darkBtn.classList.remove('active'); darkBtn.innerText = 'Modo escuro'; }
  try { localStorage.setItem('darkMode', JSON.stringify(!!enabled)); } catch (e) {}
}
// read saved or prefered
try {
  const saved = localStorage.getItem('darkMode');
  if (saved !== null) setDark(JSON.parse(saved));
  else setDark(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
} catch (e) { setDark(false); }
darkBtn.addEventListener('click', () => setDark(!document.body.classList.contains('dark')));

// Toggle details visibility with persistence
const toggleDetailsBtn = document.getElementById('btn-toggle-details');
// read saved preference; default: details hidden (true)
let detailsHidden = true;
try {
  const saved = localStorage.getItem('hideDetails');
  if (saved !== null) detailsHidden = JSON.parse(saved);
} catch (e) {}

function setDetailsHidden(h) {
  detailsHidden = !!h;
  if (detailsHidden) {
    document.body.classList.add('hide-details');
    toggleDetailsBtn.innerText = 'Mostrar detalhes';
    toggleDetailsBtn.setAttribute('aria-pressed','true');
  } else {
    document.body.classList.remove('hide-details');
    toggleDetailsBtn.innerText = 'Esconder detalhes';
    toggleDetailsBtn.setAttribute('aria-pressed','false');
  }
  try { localStorage.setItem('hideDetails', JSON.stringify(detailsHidden)); } catch (e) {}
}

toggleDetailsBtn.addEventListener('click', () => setDetailsHidden(!detailsHidden));
// apply initial preference
setDetailsHidden(detailsHidden);

document.getElementById('inspect-btn').addEventListener('click', () => {
  const id = Number(document.getElementById('inspect-id').value);
  const out = document.getElementById('inspect-result');
  out.innerText = '';
  if (!Number.isFinite(id) || id <= 0) { out.innerText = 'Por favor insira um ID válido (número maior que 0)'; out.style.color = 'crimson'; return; }
  fetch('/orders/' + id).then(r => {
    if (!r.ok) return r.json().then(j => { throw new Error(j.error || 'not found'); });
    return r.json();
  }).then(j => {
    out.style.color = 'black';
    out.innerText = `Pedido #${j.id} - ${j.customerName} - status: ${j.status} - itens: ${j.items.join(', ')}`;
  }).catch(err => { out.style.color = 'crimson'; out.innerText = 'Erro: ' + err.message; });
});

function updateUiBase(status) {
  document.getElementById('customers-waiting').value = status.waitingToPlace;
  document.getElementById('order-being-taken').value = status.currentTaking || '';
  document.getElementById('order-being-prepared').value = status.currentPreparing || '';
  document.getElementById('waiting-count').innerText = status.waitingOrdersCount || 0;
  document.getElementById('waiting-list').value = (status.waitingOrders || []).join(', ');
  document.getElementById('order-available').value = status.currentPickup || '';
  document.getElementById('serving-waiting').value = status.servingLineCount || 0;
  updateVisual(status);
  updateLaneCounters(status);
}

function updateLaneCounters(status) {
  document.getElementById('count-arrival').innerText = (status.waitingOrdersCount || 0);
  document.getElementById('count-taking').innerText = status.currentTaking ? 1 : 0;
  document.getElementById('count-kitchen').innerText = status.currentPreparing ? 1 : 0;
  document.getElementById('count-pickup').innerText = status.servingLineCount || 0;
}

// Visual tokens management
const tokenMap = new Map(); // key: token id (string), value: element
function ensureLaneBody(lane) {
  return document.querySelector('.lane-body[data-lane="' + lane + '"]');
}

function createToken(key, label, cls) {
  const el = document.createElement('div');
  el.className = 'token ' + (cls || 'order');
  el.innerText = label;
  el.dataset.key = key;
  el.style.opacity = '0';
  document.body.appendChild(el); // temporarily attach for measure
  // hover handlers for tooltip preview
  el.addEventListener('mouseenter', (ev) => {
    const id = Number(el.dataset.key.slice(1));
    fetch('/orders/' + id).then(r => r.json()).then(j => {
      const tt = ensureTooltip();
      tt.innerHTML = `<div><strong>#${j.id} - ${j.customerName}</strong></div><div>Status: ${j.status}</div><div>Itens: ${j.items.join(', ')}</div>`;
      const rect = el.getBoundingClientRect();
      tt.style.left = (rect.right + 8) + 'px'; tt.style.top = rect.top + 'px'; tt.classList.add('visible');
    }).catch(() => {});
  });
  el.addEventListener('mouseleave', () => { const tt = ensureTooltip(); tt.classList.remove('visible'); });
  return el;
}

// animation manager
const animState = new Map(); // key -> {x,y,tx,ty}

function placeTokenInLane(el, laneEl, index) {
  const laneRect = laneEl.getBoundingClientRect();
  const x = laneRect.left + 12; // padding
  const y = laneRect.top + 12 + index * 42; // stacked
  el.style.position = 'fixed';
  const key = el.dataset.key;
  const cur = animState.get(key) || { x: 0, y: 0 };
  cur.tx = x; cur.ty = y;
  if (typeof cur.x === 'undefined') { cur.x = x; cur.y = y; }
  animState.set(key, cur);
  el.style.opacity = '1';
}

// rAF loop to interpolate positions
let rafRunning = false;
function rafLoop() {
  rafRunning = true;
  let any = false;
  animState.forEach((s, k) => {
    const el = tokenMap.get(k);
    if (!el) return;
    const dx = s.tx - (s.x || 0);
    const dy = s.ty - (s.y || 0);
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
      s.x = s.tx; s.y = s.ty;
      el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
      return;
    }
    // simple easing
    s.x = s.x + dx * 0.2;
    s.y = s.y + dy * 0.2;
    el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
    any = true;
  });
  if (any) requestAnimationFrame(rafLoop); else rafRunning = false;
}

function updateVisual(status) {
  // desired tokens: waitingOrders (ids), currentTaking, currentPreparing, ready list (from orders in ready state not provided except count/currentPickup)
  const lanes = {
    arrival: [],
    taking: [],
    preparing: [],
    ready: []
  };
  // map waitingOrders -> arrival
  (status.waitingOrders || []).forEach((id) => lanes.arrival.push('o' + id));
  if (status.currentTaking) lanes.taking.push('o' + status.currentTaking);
  if (status.currentPreparing) lanes.preparing.push('o' + status.currentPreparing);
  // build ready list: include currentPickup and fill by servingLineCount
  if (status.currentPickup) lanes.ready.push('o' + status.currentPickup);
  // ensure tokens exist for desired set and remove tokens not desired
  const desired = new Set();
  Object.keys(lanes).forEach(l => lanes[l].forEach(k => desired.add(k)));

  // remove tokens not desired
  Array.from(tokenMap.keys()).forEach(k => {
    if (!desired.has(k)) {
      const el = tokenMap.get(k);
      el.style.opacity = '0';
      setTimeout(() => { if (el && el.parentNode) el.parentNode.removeChild(el); }, 400);
      tokenMap.delete(k);
    }
  });

  // ensure tokens exist and place them
  Object.keys(lanes).forEach(l => {
    const laneEl = ensureLaneBody(l);
    lanes[l].forEach((k, idx) => {
      let el = tokenMap.get(k);
      if (!el) {
        el = createToken(k, k.replace('o',''));
        tokenMap.set(k, el);
      }
      placeTokenInLane(el, laneEl, idx);
    });
  });
  if (!rafRunning) requestAnimationFrame(rafLoop);
}

// Tooltip element for order details
let tooltip = null;
function ensureTooltip() {
  if (!tooltip) {
    tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    document.body.appendChild(tooltip);
  }
  return tooltip;
}

// register click handler (delegation)
document.addEventListener('click', (ev) => {
  const t = ev.target.closest && ev.target.closest('.token');
  if (!t) {
    const tt = ensureTooltip(); tt.classList.remove('visible'); return;
  }
  const key = t.dataset.key;
  if (!key || key[0] !== 'o') return;
  const id = Number(key.slice(1));
  fetch('/orders/' + id).then(r => {
    if (!r.ok) return r.json().then(j => { throw new Error(j.error || 'not found'); });
    return r.json();
  }).then(j => {
    const tt = ensureTooltip();
    tt.innerHTML = `<div><strong>#${j.id} - ${j.customerName}</strong></div><div>Status: ${j.status}</div><div>Itens: ${j.items.join(', ')}</div><hr/>` +
      (j.history ? '<div>' + j.history.map(h => `${new Date(h.ts).toLocaleTimeString()} — ${h.status}`).join('<br/>') + '</div>' : '');
    const rect = t.getBoundingClientRect();
    tt.style.left = (rect.right + 8) + 'px';
    tt.style.top = rect.top + 'px';
    tt.classList.add('visible');
  }).catch(err => {
    const tt = ensureTooltip(); tt.innerText = 'Erro: ' + err.message; tt.classList.add('visible');
  });
});

// Countdown updater
function updateCountdown(status) {
  const el = document.getElementById('countdown');
  if (!el) return;
  const end = status.simulationEndsAt || null;
  if (!end) { el.innerText = ''; return; }
  const diff = end - Date.now();
  if (diff <= 0) { el.innerText = 'Simulação: finalizada'; return; }
  const s = Math.floor(diff / 1000);
  el.innerText = `Simulação termina em ${s}s`;
}

// integrate countdown into updateUi flow
const _oldUpdateUi = updateUiBase;
function updateUi(status) { _oldUpdateUi(status); updateCountdown(status); }


function tickStatus() {
  fetchStatus().then(updateUi).catch(err => console.error(err));
}

tickStatus();
setInterval(tickStatus, 500);

// Accessibility, preferences and keyboard shortcuts enhancements (added)
(function() {
  const compactCheckbox = document.getElementById('input-compact');
  const darkBtn = document.getElementById('btn-darkmode');
  const startBtn = document.getElementById('btn-start');
  const stopBtn = document.getElementById('btn-stop');
  const toggleDetailsBtn = document.getElementById('btn-toggle-details');

  // Load and apply compact preference
  try {
    const compactPref = localStorage.getItem('compact') === 'true';
    if (compactPref) document.documentElement.classList.add('compact');
    if (compactCheckbox) compactCheckbox.checked = compactPref;
  } catch (e) { /* localStorage unavailable */ }

  if (compactCheckbox) {
    compactCheckbox.addEventListener('change', function() {
      const val = !!this.checked;
      document.documentElement.classList.toggle('compact', val);
      try { localStorage.setItem('compact', val); } catch (e) {}
    });
  }

  // ARIA labels for common controls (only if present)
  if (startBtn) startBtn.setAttribute('aria-label','Iniciar simulação');
  if (stopBtn) stopBtn.setAttribute('aria-label','Parar simulação');
  if (darkBtn) darkBtn.setAttribute('aria-label','Alternar modo escuro');
  if (toggleDetailsBtn) toggleDetailsBtn.setAttribute('aria-label','Mostrar ou ocultar detalhes');

  // Add region/aria labels to lanes
  document.querySelectorAll('.lane').forEach((lane, idx) => {
    if (!lane.hasAttribute('role')) lane.setAttribute('role','region');
    if (!lane.hasAttribute('aria-label')) {
      const label = lane.dataset.lane || lane.querySelector('h3')?.textContent || `Pista ${idx+1}`;
      lane.setAttribute('aria-label', label ? label.trim() : `Pista ${idx+1}`);
    }
  });

  // Keyboard shortcuts and token accessibility
  document.addEventListener('keydown', (e) => {
    // 'd' toggles dark mode
    if ((e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      if (darkBtn) darkBtn.click();
      else {
        const on = document.documentElement.classList.toggle('dark');
        try { localStorage.setItem('darkMode', on); } catch (er) {}
      }
    }

    // If focused token, Enter/Space triggers click
    const active = document.activeElement;
    if (active && active.classList && active.classList.contains('token') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      active.click();
    }
  });

  // Ensure tokens are focusable and labeled; observe mutations for dynamic tokens
  const enhanceToken = (el) => {
    if (!el || !el.classList) return;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex','0');
    if (!el.hasAttribute('role')) el.setAttribute('role','button');
    if (!el.hasAttribute('aria-label')) {
      const id = el.dataset.orderId || el.getAttribute('data-order-id') || el.id || '';
      el.setAttribute('aria-label', id ? `Pedido ${id}` : 'Pedido');
    }
  };
  document.querySelectorAll('.token').forEach(enhanceToken);
  const mo = new MutationObserver(muts => {
    muts.forEach(m => {
      m.addedNodes.forEach(n => {
        if (n.nodeType === 1) {
          if (n.classList && n.classList.contains('token')) enhanceToken(n);
          n.querySelectorAll && n.querySelectorAll('.token').forEach(enhanceToken);
        }
      });
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });

  // Apply persisted dark mode if present
  try {
    const darkPref = localStorage.getItem('darkMode') === 'true';
    if (darkPref) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
