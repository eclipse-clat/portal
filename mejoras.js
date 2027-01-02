// Estilo cristal, cabecera, acciones rápidas y Pasar lista
(function () {
  const $ = s => document.querySelector(s);
  const el = (t, txt, cls) => { const x = document.createElement(t); if (txt !== undefined) x.textContent = txt; if (cls) x.className = cls; if (t === 'button') x.type = 'button'; return x; };
  const css = el('style', `
  body,.bento-shell{background:radial-gradient(circle at 80% 10%,#dbeafe,transparent 45%),radial-gradient(circle at 30% 80%,#ede9fe,transparent 45%),#f5f8fd!important}
  .bento-card,.doc-course-card,.cr-panel{background:rgba(255,255,255,.6)!important;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.9)!important;box-shadow:0 8px 30px rgba(30,58,138,.09)!important;border-radius:16px}
  .bento-hero{background:transparent!important;color:#0f172a!important;box-shadow:none!important;padding:8px 2px!important}
  .bento-hero *{color:#0f172a!important}.bento-hero-pill,.bento-sem-pill,.bento-asig-hero{background:rgba(255,255,255,.7)!important}
  .bento-sidebar{background:linear-gradient(180deg,#0f1d40,#1e3570)!important;position:sticky;top:0;height:100vh;overflow-y:auto}
  .bento-sidebar-footer{margin-top:auto}
  .bento-nav-btn.active{background:rgba(255,255,255,.14)!important;box-shadow:inset 4px 0 #60a5fa!important}
  .cr-top{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #dbe3f0;padding-bottom:12px;margin-bottom:8px}
  .cr-top b{font-size:20px}.cr-acc{display:flex;flex-wrap:wrap;gap:10px;padding:14px;margin-bottom:16px}
  .cr-btn{border:1px solid #c7d2fe;background:rgba(255,255,255,.75);border-radius:10px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;color:#0f172a}
  .cr-btn:disabled{opacity:.45;cursor:not-allowed}
  #cr-lista{position:fixed;inset:0;z-index:250;overflow:auto;background:#eef3fc;padding:16px;display:none}
  #cr-lista>div{max-width:760px;margin:auto;display:flex;flex-direction:column;gap:10px}
  .cr-fila{display:grid;grid-template-columns:1fr 62px 62px 62px;align-items:center;gap:6px;padding:10px 14px;text-align:center}
  .cr-fila span:first-child{text-align:left}.cr-fila input{width:24px;height:24px;justify-self:center}
  #cr-lista input[type=password],#cr-lista textarea{padding:10px;border:1px solid #94a3b8;border-radius:10px;font:inherit}`);
  document.head.append(css);

  const main = $('.bento-main');
  if (!main) return;
  const top = el('div', undefined, 'cr-top'), izq = el('div'), quien = el('b');
  izq.append(el('b', 'Inicio / Panel del Docente'), el('div', new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })));
  top.append(izq, quien);
  const acc = el('div', undefined, 'cr-panel cr-acc');
  const boton = (txt, fn) => { const b = el('button', txt, 'cr-btn'); b.onclick = fn; return b; };
  acc.append(boton('✅ Pasar lista', abrir), boton('📅 Calendario', () => cambiarVistaDoc('calendario')), boton('🩺 Licencias', () => cambiarVistaDoc('licencias')));
  main.prepend(top, acc);
  setInterval(() => { const n = $('#doc-nombre'); if (n) quien.textContent = n.textContent; }, 1500);

  [['.bento-nav', 'bento-nav-btn', 'Pasar lista'], ['.bento-mob-nav', '', 'Lista']].forEach(([sel, cls, txt]) => {
    const cont = $(sel); if (!cont) return;
    const b = el('button', '✅ ' + txt, cls); b.onclick = abrir;
    if (!cls) b.style.cssText = 'border:0;background:none;color:inherit;font:inherit;font-size:12px';
    cont.append(b);
  });

  const panel = el('div'), caja = el('div'); panel.id = 'cr-lista'; panel.append(caja); document.body.append(panel);
  const msg = el('p');
  const fallo = e => { msg.textContent = e.message; };
  const run = (fn, ok, ...a) => google.script.run.withSuccessHandler(ok).withFailureHandler(fallo)[fn](...a);
  function pantalla(titulo) {
    caja.textContent = ''; msg.textContent = '';
    caja.append(boton('← Volver', () => { panel.style.display = 'none'; }), el('h2', titulo));
  }
  function abrir() {
    panel.style.display = 'block'; pantalla('Pasar lista · hoy'); msg.textContent = 'Cargando…'; caja.append(msg);
    run('asistenciaBloques', d => {
      msg.textContent = d.bloques.length ? '' : 'No tienes clases registradas hoy.';
      d.bloques.forEach(b => {
        const estado = !b.mio ? '🔒 Otro docente' : d.hoy.hora < b.inicio ? 'Disponible ' + b.inicio : b.hecho ? 'Registrado ✔' : 'Pendiente';
        const x = boton(`Bloque ${b.bloque} · ${b.inicio} · ${b.curso} · ${b.asig} — ${estado}`, () => lista(b));
        x.disabled = !b.mio || d.hoy.hora < b.inicio;
        caja.append(x);
      });
    });
  }
  function lista(b) {
    pantalla(`${b.curso} · ${b.asig} · Bloque ${b.bloque}`); msg.textContent = 'Cargando…'; caja.append(msg);
    run('asistenciaLista', d => {
      msg.textContent = '';
      const total = el('b'), filas = [];
      const pintar = () => {
        filas.forEach(f => { f.p.checked = !f.a.checked; });
        const aus = filas.filter(f => f.a.checked).length;
        total.textContent = `Presentes ${filas.length - aus} · Ausentes ${aus} · Atrasados ${filas.filter(f => f.t.checked).length}`;
      };
      if (d.hayPrevio) {
        const c = boton('Copiar bloque anterior', () => { filas.forEach(f => { f.a.checked = d.copia.indexOf(f.nombre) !== -1; f.t.checked = false; }); pintar(); });
        c.disabled = !d.copia; caja.append(c);
      }
      const cab = el('div', undefined, 'cr-fila');
      ['Estudiante', 'Pres.', 'Aus.', 'Atr.'].forEach(t => cab.append(el('span', t)));
      caja.append(total, cab);
      d.alumnos.forEach((al, i) => {
        const fila = el('div', undefined, 'cr-panel cr-fila'), f = { nombre: al.nombre, hora: al.hora };
        fila.append(el('span', (i + 1) + '. ' + al.nombre));
        ['p', 'a', 't'].forEach(k => { f[k] = el('input'); f[k].type = 'checkbox'; f[k].setAttribute('aria-label', { p: 'Presente ', a: 'Ausente ', t: 'Atrasado ' }[k] + al.nombre); fila.append(f[k]); });
        f.a.checked = al.ausente; f.t.checked = al.atrasado;
        f.p.onchange = () => { f.a.checked = !f.p.checked; if (f.a.checked) f.t.checked = false; pintar(); };
        f.a.onchange = () => { if (f.a.checked) f.t.checked = false; pintar(); };
        f.t.onchange = () => { if (f.t.checked) f.a.checked = false; pintar(); };
        filas.push(f); caja.append(fila);
      });
      const obs = el('textarea'), clave = el('input'); obs.placeholder = 'Observaciones'; clave.type = 'password'; clave.placeholder = 'Tu clave para confirmar';
      const ok = boton('Confirmar asistencia', () => {
        ok.disabled = true; msg.textContent = 'Guardando…';
        google.script.run.withSuccessHandler(r => { ok.disabled = false; clave.value = ''; msg.textContent = `Guardado: ${r.presentes} presentes, ${r.ausentes} ausentes, ${r.atrasados} atrasados.`; })
          .withFailureHandler(e => { ok.disabled = false; fallo(e); })
          .asistenciaGuardar(b.curso, b.bloque, filas.map(f => ({ nombre: f.nombre, ausente: f.a.checked, atrasado: f.t.checked, hora: f.hora })), obs.value, clave.value);
      });
      caja.append(obs, clave, ok, msg); pintar();
    }, b.curso, b.bloque);
  }
})();
