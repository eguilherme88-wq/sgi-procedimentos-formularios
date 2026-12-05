/* ======================================================================
   SGI – modo nuvem (Firebase)
   Só funciona quando o sistema é aberto pela pasta de uma empresa (ex.: /essencis/).
   Dados no Firestore do projeto da empresa; login com Firebase Authentication.
   Na pasta principal este arquivo não faz nada (versão de testes, dados locais).
   © 2026 Partner Sistemas Modulares. Todos os direitos reservados.
   ====================================================================== */
if (window.NUVEM) (() => {
  const FBV = '10.13.2', CFG = NUVEM.fb, DOM = 'login.partnersgi.app';
  const COLS = ['docs', 'forms', 'funcs'];
  let F = null, fs = null, auth = null;
  let base = null, ouvintes = [], pendentes = {}, refreshT = null, prontoP = null, criando = false, aviso = '';
  const NV = window.NV = { pausa: 0 };
  const zeraBase = () => { base = { docs: new Map(), forms: new Map(), funcs: new Map(), cfg: null, matriz: null, pubLogo: null }; };
  zeraBase();

  NV.msg = e => {
    const c = (e && e.code) || '';
    return ({
      'auth/invalid-credential': 'Usuário ou senha inválidos.', 'auth/wrong-password': 'Usuário ou senha inválidos.',
      'auth/user-not-found': 'Usuário ou senha inválidos.', 'auth/invalid-login-credentials': 'Usuário ou senha inválidos.',
      'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
      'auth/network-request-failed': 'Sem conexão com a internet.', 'auth/weak-password': 'Senha fraca: use ao menos 6 caracteres.',
      'permission-denied': 'Sem permissão para esta operação.', 'unavailable': 'Sem conexão com o servidor. Tente de novo.'
    })[c] || (e && e.message) || String(e);
  };

  /* ---------------- Firebase ---------------- */
  async function fb() {
    if (F) return F;
    const b = `https://www.gstatic.com/firebasejs/${FBV}/`;
    const [A, AU, FS] = await Promise.all([import(b + 'firebase-app.js'), import(b + 'firebase-auth.js'), import(b + 'firebase-firestore.js')]);
    const app = A.getApps().find(a => a.name === 'sgi') || A.initializeApp(CFG, 'sgi');
    // cache em memória: o cache persistente com várias abas usa o localStorage do github.io (dividido com os outros apps),
    // que pode ficar cheio e travar em "Conectando ao banco de dados…" (QuotaExceededError)
    try { fs = FS.initializeFirestore(app, {}); }
    catch (e) { fs = FS.getFirestore(app); }
    F = { ...A, ...AU, ...FS, app };
    auth = AU.getAuth(app);
    return F;
  }
  const D = (...p) => F.doc(fs, ...p);
  const emailNovo = login => `${String(login).replace(/[^a-z0-9]/g, '').slice(0, 30) || 'u'}.${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}@${DOM}`;
  // cria a conta de login sem desconectar quem está usando (app secundário)
  async function criarConta(email, senha) {
    const sec = F.getApps().find(a => a.name === 'sgi-contas') || F.initializeApp(CFG, 'sgi-contas');
    const sa = F.getAuth(sec);
    const c = await F.createUserWithEmailAndPassword(sa, email, senha);
    const id = c.user.uid; await F.signOut(sa); return id;
  }

  /* ---------------- Tela de "carregando" ---------------- */
  document.body.insertAdjacentHTML('beforeend', `<div id="nvCarrega" style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:var(--bg);z-index:9999;font-size:15px;color:var(--mut);text-align:center;padding:24px">Conectando ao banco de dados…</div>`);
  const carregando = (on, txt) => { const e = document.getElementById('nvCarrega'); e.style.display = on ? 'flex' : 'none'; if (txt) e.textContent = txt; };

  /* ---------------- Ouvintes (tempo real) ---------------- */
  function aplica(tipo, snap) {
    if (tipo === 'cfg') {
      const j = snap.exists() ? snap.data().j : '{}';
      let o = {}; try { o = JSON.parse(j); } catch (e) { }
      DB.cfg = Object.assign({}, DEF.cfg, o); base.cfg = JSON.stringify(DB.cfg); base.pubLogo = DB.cfg.logo || '';
    } else if (tipo === 'matriz') {
      DB.matriz = normaliza({ matriz: snap.exists() ? snap.data() : null }).matriz; base.matriz = JSON.stringify(DB.matriz);
    } else {
      const arr = [], m = new Map();
      snap.forEach(d => { const j = d.data().j; try { arr.push(JSON.parse(j)); m.set(d.id, j); } catch (e) { } });
      DB[tipo] = arr; base[tipo] = m;
    }
  }
  function recebe(tipo, snap) {
    if (NV.pausa) { pendentes[tipo] = snap; return; }
    aplica(tipo, snap); agendaRefresh();
  }
  function aplicaPendentes() {
    const p = pendentes; pendentes = {};
    for (const t in p) aplica(t, p[t]);
    if (Object.keys(p).length) agendaRefresh();
  }
  function ouvir() {
    if (prontoP) return prontoP;
    prontoP = new Promise((res, rej) => {
      const falta = new Set(['cfg', 'matriz', ...COLS]);
      const ok = t => { if (falta.delete(t) && !falta.size) res(); };
      const erro = e => { console.warn('SGI nuvem', e); rej(e); };
      ouvintes.push(F.onSnapshot(D('sgi', 'cfg'), s => { recebe('cfg', s); ok('cfg'); }, erro));
      ouvintes.push(F.onSnapshot(D('sgi', 'matriz'), s => { recebe('matriz', s); ok('matriz'); }, erro));
      for (const c of COLS) ouvintes.push(F.onSnapshot(F.collection(fs, c), s => { recebe(c, s); ok(c); }, erro));
    });
    return prontoP;
  }
  function pararOuvintes() { ouvintes.forEach(u => { try { u(); } catch (e) { } }); ouvintes = []; prontoP = null; pendentes = {}; }

  // atualiza a tela quando outra pessoa altera os dados (não mexe em edição aberta)
  function agendaRefresh() { clearTimeout(refreshT); refreshT = setTimeout(refresca, 250); }
  function refresca() {
    if (!U) return;
    const u = DB.funcs.find(x => x.id === U.id);
    if (!temAcesso(u)) { toast('Seu acesso foi desativado.'); sair(); return; }
    U = u; uNome.textContent = U.nome.split(' ')[0]; uNivel.textContent = NIVEIS[U.acesso.nivel];
    atualizaBadge();
    if (document.getElementById('modal').classList.contains('show')) return;
    if (!document.getElementById('v-editor').classList.contains('hidden')) return;
    if (viewAtual === 'cfg' || viewAtual === 'matriz') return;
    const fn = ({ painel, procs: lista, forms: listaForms, funcs: listaFuncs, backup: telaBackup })[viewAtual];
    if (fn) { montaMenu(); document.querySelectorAll('#menu a').forEach(a => a.classList.toggle('on', a.dataset.v === viewAtual)); fn(); aplicaPerms(document.getElementById('v-' + viewAtual)); }
  }

  /* ---------------- Gravação ---------------- */
  window.persist = function () {
    if (!F || !auth || !auth.currentUser) return true;
    const ops = [];
    for (const c of COLS) {
      const vistos = new Set();
      for (const it of DB[c]) {
        if (!it || !it.id) continue;
        vistos.add(it.id);
        const j = JSON.stringify(it);
        if (base[c].get(it.id) === j) continue;
        if (j.length > 900000) { toast('Não foi possível salvar "' + (it.numero || it.codigo || it.nome || '') + '": ficou grande demais (reduza as imagens).'); continue; }
        ops.push(b => b.set(D(c, it.id), { j, em: F.serverTimestamp(), por: U ? U.nome : '' }));
        base[c].set(it.id, j);
      }
      for (const id of [...base[c].keys()]) if (!vistos.has(id)) { ops.push(b => b.delete(D(c, id))); base[c].delete(id); }
    }
    const cj = JSON.stringify(DB.cfg);
    if (cj !== base.cfg) {
      ops.push(b => b.set(D('sgi', 'cfg'), { j: cj })); base.cfg = cj;
      if ((DB.cfg.logo || '') !== base.pubLogo) { const lg = DB.cfg.logo || ''; ops.push(b => b.set(D('sgi', 'publico'), { logo: lg })); base.pubLogo = lg; }
    }
    const mj = JSON.stringify(DB.matriz);
    if (mj !== base.matriz) { const m = clone(DB.matriz); ops.push(b => b.set(D('sgi', 'matriz'), m)); base.matriz = mj; }
    for (let i = 0; i < ops.length; i += 400) {
      const b = F.writeBatch(fs); ops.slice(i, i + 400).forEach(f => f(b));
      b.commit().catch(e => toast('Não foi possível salvar no banco de dados: ' + NV.msg(e)));
    }
    return true;
  };

  /* ---------------- Acesso (login/senha/nível) de um funcionário ---------------- */
  NV.acesso = async function (funcId, antes, depois, funcAtivo) {
    NV.pausa++;
    try {
      const b = F.writeBatch(fs);
      const liga = !!(depois && depois.ativo && funcAtivo);
      if (depois && depois._pw) {
        const em = emailNovo(depois.login);
        depois.uid = await criarConta(em, depois._pw); depois.email = em;
      }
      if (depois) delete depois._pw;
      if (depois && depois.uid) b.set(D('uids', depois.uid), { funcId, nivel: depois.nivel, ativo: liga });
      if (liga) {
        if (!depois.uid) throw new Error('Defina uma senha para este usuário.');
        b.set(D('logins', depois.login), { email: depois.email, funcId });
      }
      if (antes && antes.uid && (!depois || antes.uid !== depois.uid)) b.delete(D('uids', antes.uid));
      if (antes && antes.login && (!liga || antes.login !== depois.login)) b.delete(D('logins', antes.login));
      await b.commit();
    } finally { NV.pausa--; if (!NV.pausa) aplicaPendentes(); }
  };

  /* ---------------- Sessão ---------------- */
  async function semSessao() {
    pararOuvintes(); U = null; DB = normaliza({}); zeraBase(); DB.cfg.seedPTE = true;
    let ini = true;
    try { ini = (await F.getDoc(D('sgi', 'init'))).exists(); } catch (e) { }
    try { const p = await F.getDoc(D('sgi', 'publico')); DB.cfg.logo = p.exists() ? (p.data().logo || '') : ''; } catch (e) { }
    carregando(false);
    if (!ini) mostra('tSetup'); else { telaLogin(); if (aviso) lErr.textContent = aviso; }
    aviso = '';
  }
  async function abrirSessao(user) {
    carregando(true, 'Carregando os dados…');
    let s;
    try { s = await F.getDoc(D('uids', user.uid)); } catch (e) { s = null; }
    if (!s || !s.exists() || s.data().ativo !== true) {
      aviso = 'Acesso desativado ou não cadastrado. Procure o administrador.'; await F.signOut(auth); return;
    }
    try { await ouvir(); }
    catch (e) { carregando(true, 'Não foi possível carregar os dados: ' + NV.msg(e)); return; }
    const f = DB.funcs.find(x => x.id === s.data().funcId);
    if (!temAcesso(f)) { aviso = 'Acesso desativado. Procure o administrador.'; await F.signOut(auth); return; }
    carregando(false);
    entrar(f);
    if (!DB.cfg.seedPTE && f.acesso.nivel === 'admin') seedPTE(false);
  }

  window.fazLogin = async function (e) {
    e.preventDefault(); lErr.textContent = '';
    const bt = e.target.querySelector('button[type=submit]'); bt.disabled = true;
    const lg = lUser.value.trim().toLowerCase();
    try {
      if (!/^[a-z0-9._@-]{3,}$/.test(lg)) throw { code: 'auth/invalid-credential' };
      const s = await F.getDoc(D('logins', lg));
      if (!s.exists()) throw { code: 'auth/invalid-credential' };
      await F.signInWithEmailAndPassword(auth, s.data().email, lPass.value);
      lPass.value = '';
    } catch (x) { lErr.textContent = NV.msg(x); lPass.value = ''; }
    bt.disabled = false;
  };

  window.fazSetup = async function (e) {
    e.preventDefault(); sErr.textContent = '';
    if (sPass.value !== sPass2.value) { sErr.textContent = 'As senhas não conferem.'; return; }
    const login = sUser.value.trim().toLowerCase();
    if (!/^[a-z0-9._@-]{3,}$/.test(login)) { sErr.textContent = 'Login inválido: use ao menos 3 caracteres (letras, números, ponto, hífen).'; return; }
    const bt = e.target.querySelector('button[type=submit]'); bt.disabled = true;
    criando = true;
    try {
      const em = emailNovo(login);
      const c = await F.createUserWithEmailAndPassword(auth, em, sPass.value);
      const f = { id: uid(), nome: sNome.value.trim(), matricula: '', cargo: 'Administrador do sistema', setor: '', email: '', fone: '', ativo: true,
        acesso: { ativo: true, login, nivel: 'admin', uid: c.user.uid, email: em } };
      const b = F.writeBatch(fs);
      b.set(D('uids', c.user.uid), { funcId: f.id, nivel: 'admin', ativo: true });
      b.set(D('sgi', 'init'), { em: F.serverTimestamp(), por: f.nome });
      b.set(D('logins', login), { email: em, funcId: f.id });
      try { await b.commit(); }
      catch (x) { await F.signOut(auth); throw new Error('O sistema já foi configurado por outra pessoa. Entre com o seu usuário.'); }
      await ouvir();
      DB.cfg.seedPTE = false; DB.funcs.push(f); U = f;
      persist();
      criando = false;
      await abrirSessao(c.user);
      toast('Administrador criado. Bem-vindo!');
    } catch (x) { criando = false; sErr.textContent = NV.msg(x); }
    bt.disabled = false;
  };

  window.sair = function () {
    if (sujo && !confirm('Há alterações não salvas. Sair mesmo assim?')) return;
    sujo = false; U = null; closeModal(); carregando(true, 'Saindo…');
    F.signOut(auth);
  };

  window.trocaSenha = async function () {
    if (ms1.value.length < 6) return msE.textContent = 'A nova senha deve ter ao menos 6 caracteres.';
    if (ms1.value !== ms2.value) return msE.textContent = 'As senhas não conferem.';
    try {
      const u = auth.currentUser;
      await F.reauthenticateWithCredential(u, F.EmailAuthProvider.credential(u.email, ms0.value));
      await F.updatePassword(u, ms1.value);
      closeModal(); toast('Senha alterada.');
    } catch (x) { msE.textContent = /credential|wrong-password/.test(x.code || '') ? 'Senha atual incorreta.' : NV.msg(x); }
  };

  // Importar backup: os dados entram no banco; quem tem login na nuvem continua com o mesmo acesso.
  // Funcionários vindos do backup ficam sem acesso até o administrador definir login e senha.
  window.restaurar = function (e) {
    const fl = e.target.files[0]; if (!fl) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const o = JSON.parse(r.result); if (!Array.isArray(o.docs)) throw 0;
        if (!confirm(`Substituir os procedimentos, formulários e configurações pelo backup?\n${o.docs.length} procedimentos, ${(o.forms || []).length} formulários, ${(o.funcs || []).length} funcionários.\n\nOs usuários que já entram no sistema continuam com o mesmo login e senha.`)) return;
        const atuais = DB.funcs.filter(x => x.acesso && x.acesso.uid);
        const n = normaliza(o);
        n.funcs.forEach(f => {
          const c = atuais.find(a => a.id === f.id);
          if (c) f.acesso = c.acesso;
          else if (f.acesso) f.acesso = { ativo: false, login: f.acesso.login || '', nivel: f.acesso.nivel || 'usuario' };
        });
        atuais.forEach(a => { if (!n.funcs.some(f => f.id === a.id)) n.funcs.push(a); });
        n.cfg.seedPTE = true;
        DB = n; persist();
        U = DB.funcs.find(x => x.id === U.id) || U;
        montaMenu(); ir('painel');
        toast('Backup importado. Para quem veio do backup, defina login e senha em Funcionários.');
      } catch (x) { toast('Arquivo de backup inválido.'); }
    };
    r.readAsText(fl); e.target.value = '';
  };

  /* ---------------- Início ---------------- */
  (async () => {
    document.title = 'SGI – ' + NUVEM.nome;
    const mf = document.querySelector('link[rel=manifest]');
    if (mf) mf.href = new URL(NUVEM.id + '/manifest.webmanifest', document.baseURI).href;
    aplicaUI();
    try { await fb(); }
    catch (e) { carregando(true, 'Não foi possível conectar ao banco de dados. Verifique a internet e recarregue a página.'); return; }
    F.onAuthStateChanged(auth, u => {
      if (criando) return;
      if (u) abrirSessao(u).catch(e => carregando(true, 'Erro: ' + NV.msg(e)));
      else semSessao();
    });
  })();
})();
