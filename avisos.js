// Botón "Enviar aviso" para Inspectoría y docentes
(function () {
  const llave = 'api_sesion_' + location.pathname;
  const el = (t, txt) => { const x = document.createElement(t); if (txt) x.textContent = txt; return x; };
  const estilo = 'border:0;border-radius:24px;padding:13px 18px;font:inherit;font-weight:800;color:#fff;background:#4338ca;cursor:pointer';
  const espera = setInterval(() => {
    let s = null;
    try { s = JSON.parse(sessionStorage.getItem(llave)); } catch (e) {}
    if (!s || !s.token) return;
    clearInterval(espera);
    google.script.run.withSuccessHandler(crear).avisoEstado();
  }, 2000);

  function crear(estado) {
    if (!estado.permitido) return;
    const abrir = el('button', '📢 Enviar aviso');
    abrir.style.cssText = estilo + ';position:fixed;right:16px;bottom:90px;z-index:80';
    const caja = el('dialog'); caja.style.cssText = 'border:0;border-radius:20px;padding:20px;width:min(90vw,420px)';
    const curso = el('select'), titulo = el('input'), texto = el('textarea'), msg = el('p');
    const enviar = el('button', 'Enviar'), cerrar = el('button', 'Cerrar');
    estado.cursos.forEach(c => curso.add(new Option(c === 'TODOS' ? 'Todos los cursos' : c, c)));
    titulo.placeholder = 'Título'; texto.placeholder = 'Mensaje (sin datos personales)'; texto.rows = 4;
    [curso, titulo, texto].forEach(x => x.style.cssText = 'display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:10px;font:inherit');
    enviar.style.cssText = estilo; cerrar.style.cssText = estilo + ';background:#475569;margin-left:8px';
    caja.append(el('h3', 'Enviar aviso'), curso, titulo, texto, msg, enviar, cerrar);
    abrir.onclick = () => { msg.textContent = ''; caja.showModal(); };
    cerrar.onclick = () => caja.close();
    enviar.onclick = () => {
      if (!confirm('¿Enviar a ' + curso.value + '?')) return;
      enviar.disabled = true; msg.textContent = 'Enviando…';
      google.script.run
        .withSuccessHandler(r => {
          enviar.disabled = false;
          msg.textContent = r.error ? 'Guardado en el portal, pero no llegó al celular: ' + r.error : 'Aviso enviado.';
          if (!r.error) { titulo.value = ''; texto.value = ''; }
        })
        .withFailureHandler(e => { enviar.disabled = false; msg.textContent = e.message; })
        .avisoEnviar(curso.value, titulo.value, texto.value);
    };
    document.body.append(abrir, caja);
  }
})();
