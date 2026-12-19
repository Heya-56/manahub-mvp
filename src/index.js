// ManaHub : le réseau social local du fenua (Cloudflare Workers + D1 + R2).
import { ILES, esc, uid, nowIso, clean, sign, verify, getCookie, setCookie, html, redirect, withMsg } from './lib.js';
import { page, flashDe, carte, avatar, badge } from './views.js';
import { stockage } from './store.js';
import { langueDe, t, LANGUES, cookieLangue } from './i18n.js';
import { compte, effacerPrive } from './compte.js';

const SESSION = 'mh_s', INSCR = 'mh_i', ETAT = 'mh_g';
const JOUR = 86400;
const MAX_PHOTOS = 4, MAX_OCTETS = 5 * 1024 * 1024, MAX_POSTS_JOUR = 30;
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export default {
  async fetch(request, env) {
    try { return await route(request, stockage(env)); } catch (e) {
      console.error('ManaHub', e && e.stack);
      return html(page('Oups', '<div class="carte"><h1>Oups</h1><p>Un souci technique. Réessaie dans un instant.</p></div>'), 500);
    }
  },
};

const secure = (url) => url.protocol === 'https:';
const admins = (env) => String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);

async function moiDe(request, env) {
  const s = await verify(getCookie(request, SESSION), env.SESSION_SECRET);
  if (!s?.u) return null;
  const u = await env.DB.prepare('SELECT * FROM utilisateurs WHERE id = ? AND suspendu = 0').bind(s.u).first();
  if (u) { u.admin = admins(env).includes(u.email.toLowerCase()); u.lang = langueDe(request, u); }
  return u;
}

async function route(request, env) {
  const url = new URL(request.url);
  const p = url.pathname, m = request.method;
  // Protection simple contre les envois depuis un autre site.
  if (m === 'POST') {
    const o = request.headers.get('origin');
    if (o && o !== url.origin) return new Response('Origine refusée', { status: 403 });
  }
  if (p.startsWith('/media/')) return media(env, p.slice(7));
  if (p === '/manifest.json') return manifest();
  if (p === '/charte') return html(page('Charte', charte(), { moi: await moiDe(request, env) }));
  // Changer de langue sans compte : /langue?l=en
  if (p === '/langue') { const l = LANGUES[url.searchParams.get('l')] ? url.searchParams.get('l') : 'fr'; return redirect('/connexion', { 'set-cookie': cookieLangue(l, secure(url)) }); }

  // Connexion
  if (p === '/connexion') return connexion(request, env, url);
  if (p === '/auth/google') return googleDebut(env, url);
  if (p === '/auth/google/retour') return googleRetour(request, env, url);
  if (p === '/auth/manashop') return manashopRetour(env, url);
  if (p === '/auth/dev' && env.DEV_LOGIN === '1') return inscrireOuConnecter(env, url, { email: clean(url.searchParams.get('email'), 120).toLowerCase(), nom: clean(url.searchParams.get('nom') || 'Test', 60), source: 'dev', verifie: url.searchParams.get('verifie') === '1' ? 1 : 0, boutique_url: url.searchParams.get('boutique') || null });
  if (p === '/bienvenue') return bienvenue(request, env, url);
  if (p === '/deconnexion' && m === 'POST') return redirect('/connexion', { 'set-cookie': setCookie(SESSION, '', 0, secure(url)) });

  const moi = await moiDe(request, env);
  if (!moi) return redirect('/connexion');

  if (p === '/' && m === 'GET') return fil(env, url, moi);
  if (p === '/publier') return m === 'POST' ? publier(request, env, moi) : html(page('Publier', formPublier(moi), { moi, nav: 'publier', flash: flashDe(url) }));
  if (p === '/chercher') return chercher(env, url, moi);
  if (p === '/moi') return m === 'POST' ? majProfil(request, env, moi) : html(page('Mon profil', formProfil(moi), { moi, flash: flashDe(url) }));
  if (p === '/moi/supprimer' && m === 'POST') return supprimerCompte(request, env, url, moi);
  if (p === '/admin') return admin(request, env, url, moi);
  if (p === '/compte' || p.startsWith('/compte/')) { const r = await compte(request, env, url, moi, p); if (r) return r; }

  let r = p.match(/^\/p\/([a-f0-9]{32})$/);
  if (r && m === 'GET') return voirPost(env, url, moi, r[1]);
  r = p.match(/^\/p\/([a-f0-9]{32})\/(aime|repondre|signaler|supprimer|masquer)$/);
  if (r && m === 'POST') return actionPost(request, env, moi, r[1], r[2]);
  r = p.match(/^\/u\/([a-z0-9_.]{3,30})$/);
  if (r && m === 'GET') return profil(env, url, moi, r[1]);
  r = p.match(/^\/u\/([a-z0-9_.]{3,30})\/suivre$/);
  if (r && m === 'POST') return suivre(env, moi, r[1]);
  return html(page('Introuvable', '<div class="carte"><h1>Introuvable</h1><p><a href="/">Retour au fil</a></p></div>', { moi }), 404);
}

/* ---------- Connexion ---------- */

function connexion(request, env, url) {
  const L = langueDe(request, null);
  const autre = L === 'fr' ? '<a href="/langue?l=en">English</a>' : '<a href="/langue?l=fr">Français</a>';
  const corps = `<div class="carte centre" style="background:#05060c;padding:0;overflow:hidden"><video src="/intro.mp4" poster="/intro.jpg" autoplay muted loop playsinline preload="auto" aria-label="ManaHub : le Pacifique relié depuis la Polynésie" style="width:100%;display:block;aspect-ratio:1"></video></div>
  <div class="carte">
    <p class="serif" style="font-size:1.25rem;margin:4px 0 12px">${t(L, 'cx.accroche')}</p>
    <p class="small" style="font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8a6a1f;margin:0 0 8px">${t(L, 'cx.rejoindre')}</p>
    <a class="btn blanc plein" href="/auth/google">${t(L, 'cx.google')}</a>
    <a class="btn or plein" style="margin-top:10px" href="${esc(env.MANASHOP_ORIGIN)}/manahub/connexion">${t(L, 'cx.boutique')}</a>
    <p class="small muet" style="margin-top:14px">${t(L, 'cx.majeur')} ${t(L, 'cx.vitrine')} <a href="/charte">${t(L, 'cx.charte')}</a> · ${autre}</p>
  </div>`;
  return html(page('Connexion', corps, { flash: flashDe(url), lang: L }));
}

function googleDebut(env, url) {
  if (!env.GOOGLE_CLIENT_ID) return redirect(withMsg('/connexion', 'err', 'La connexion Google arrive très bientôt.'));
  const state = uid();
  const q = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: `${url.origin}/auth/google/retour`, response_type: 'code', scope: 'openid email profile', state, prompt: 'select_account' });
  return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${q}`, { 'set-cookie': setCookie(ETAT, state, 600, secure(url)) });
}

async function googleRetour(request, env, url) {
  const code = url.searchParams.get('code'), state = url.searchParams.get('state');
  if (!code || !state || state !== getCookie(request, ETAT)) return redirect(withMsg('/connexion', 'err', 'Connexion Google interrompue, réessaie.'));
  const tok = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: `${url.origin}/auth/google/retour`, grant_type: 'authorization_code' }) }).then((r) => r.json()).catch(() => null);
  if (!tok?.access_token) return redirect(withMsg('/connexion', 'err', 'Connexion Google refusée.'));
  const info = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { authorization: `Bearer ${tok.access_token}` } }).then((r) => r.json()).catch(() => null);
  if (!info?.email || !info.email_verified) return redirect(withMsg('/connexion', 'err', 'Adresse Google non vérifiée.'));
  return inscrireOuConnecter(env, url, { email: info.email.toLowerCase(), nom: clean(info.name || info.email.split('@')[0], 60), source: 'google', verifie: 0, boutique_url: null });
}

// ManaShop renvoie ici avec un jeton signé (secret partagé) : e-mail, nom de la boutique, lien, statut vérifié.
async function manashopRetour(env, url) {
  const t = await verify(url.searchParams.get('t'), env.MANASHOP_SSO_SECRET);
  if (!t?.e || !t.exp) return redirect(withMsg('/connexion', 'err', 'Lien ManaShop expiré, réessaie depuis ta boutique.'));
  const boutique = /^https:\/\/[a-z0-9.-]+(\/[\w./-]*)?$/i.test(t.u || '') ? t.u : null;
  return inscrireOuConnecter(env, url, { email: String(t.e).toLowerCase(), nom: clean(t.n || 'Ma boutique', 60), source: 'manashop', verifie: t.v ? 1 : 0, boutique_url: boutique });
}

async function inscrireOuConnecter(env, url, who) {
  if (!who.email || !who.email.includes('@')) return redirect(withMsg('/connexion', 'err', 'Adresse invalide.'));
  const u = await env.DB.prepare('SELECT id, suspendu FROM utilisateurs WHERE email = ?').bind(who.email).first();
  if (u?.suspendu) return redirect(withMsg('/connexion', 'err', 'Ce compte est suspendu.'));
  if (u) {
    if (who.source === 'manashop') await env.DB.prepare('UPDATE utilisateurs SET verifie = ?, boutique_url = ? WHERE id = ?').bind(who.verifie, who.boutique_url, u.id).run();
    return ouvrirSession(env, url, u.id, '/');
  }
  const jeton = await sign({ ...who, exp: Date.now() + 30 * 60 * 1000 }, env.SESSION_SECRET);
  return redirect('/bienvenue', { 'set-cookie': setCookie(INSCR, jeton, 1800, secure(url)) });
}

async function ouvrirSession(env, url, id, to) {
  const s = await sign({ u: id, exp: Date.now() + 30 * JOUR * 1000 }, env.SESSION_SECRET);
  const h = new Headers({ location: to });
  h.append('set-cookie', setCookie(SESSION, s, 30 * JOUR, secure(url)));
  h.append('set-cookie', setCookie(INSCR, '', 0, secure(url)));
  return new Response(null, { status: 303, headers: h });
}

// Première connexion : pseudo, île, et les deux engagements obligatoires (18 ans, charte).
async function bienvenue(request, env, url) {
  const who = await verify(getCookie(request, INSCR), env.SESSION_SECRET);
  if (!who) return redirect(withMsg('/connexion', 'err', 'Recommence la connexion.'));
  const L = langueDe(request, null);
  if (request.method === 'POST') {
    const f = await request.formData();
    const pseudo = clean(f.get('pseudo'), 30).toLowerCase();
    const ile = ILES.includes(f.get('ile')) ? f.get('ile') : 'Tahiti';
    const type = who.source === 'manashop' ? 'commercant' : (['acheteur', 'partenaire'].includes(f.get('type_compte')) ? f.get('type_compte') : 'acheteur');
    const back = (msg) => redirect(withMsg('/bienvenue', 'err', msg));
    if (!f.get('majeur') || !f.get('charte')) return back('Coche les deux cases pour continuer.');
    if (!/^[a-z0-9_.]{3,30}$/.test(pseudo)) return back('Pseudo : 3 à 30 caractères, lettres minuscules, chiffres, point ou tiret bas.');
    if (await env.DB.prepare('SELECT 1 FROM utilisateurs WHERE pseudo = ?').bind(pseudo).first()) return back('Ce pseudo est déjà pris.');
    const id = uid(), ts = nowIso();
    try {
      await env.DB.prepare('INSERT INTO utilisateurs (id, email, nom, pseudo, ile, source, verifie, boutique_url, majeur_le, charte_le, type_compte, langue) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
        .bind(id, who.email, clean(f.get('nom') || who.nom, 60) || who.nom, pseudo, ile, who.source, who.verifie, who.boutique_url, ts, ts, type, L).run();
    } catch { return back('Ce compte existe déjà : reconnecte-toi.'); }
    return ouvrirSession(env, url, id, withMsg('/?tour=1', 'ok', t(L, 'bv.ok')));
  }
  const propose = who.nom.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '').slice(0, 24);
  const typeBloc = who.source === 'manashop' ? '' : `<label>${t(L, 'bv.type')}</label>
    <label class="coche"><input type="radio" name="type_compte" value="acheteur" checked> <span>${t(L, 'type.acheteur')}</span></label>
    <label class="coche"><input type="radio" name="type_compte" value="partenaire"> <span>${t(L, 'type.partenaire')}</span></label>`;
  const corps = `<div class="carte"><h1 style="margin-top:0">${t(L, 'bv.titre')} 🌺</h1>
  <form method="post">
    <label for="nom">${t(L, 'bv.nom')}</label><input id="nom" name="nom" maxlength="60" value="${esc(who.nom)}" required>
    <label for="pseudo">${t(L, 'bv.pseudo')}</label><input id="pseudo" name="pseudo" maxlength="30" value="${esc(propose.length >= 3 ? propose : '')}" required pattern="[a-z0-9_.]{3,30}">
    ${typeBloc}
    <label for="ile">${t(L, 'bv.ile')}</label><select id="ile" name="ile">${ILES.map((i) => `<option ${who.source !== 'manashop' && L !== 'fr' && i === 'Hors Polynésie' ? 'selected' : ''}>${esc(i)}</option>`).join('')}</select>
    <label class="coche"><input type="checkbox" name="majeur" value="1" required> <span>${t(L, 'bv.majeur')}</span></label>
    <label class="coche"><input type="checkbox" name="charte" value="1" required> <span>${t(L, 'bv.charte')}</span></label>
    <button class="btn plein" style="margin-top:14px">${t(L, 'bv.creer')}</button></form></div>`;
  return html(page('Bienvenue', corps, { flash: flashDe(url), lang: L }));
}

/* ---------- Fil ---------- */

const SELECT_POST = `SELECT p.*, u.nom, u.pseudo, u.avatar, u.verifie, u.boutique_url,
  EXISTS(SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = ?1) AS j_aime
  FROM posts p JOIN utilisateurs u ON u.id = p.auteur_id`;

async function fil(env, url, moi) {
  const L = moi.lang, horsFenua = moi.ile === 'Hors Polynésie';
  const f = ['moi', 'ile', 'fenua'].includes(url.searchParams.get('f')) ? url.searchParams.get('f') : (horsFenua ? 'fenua' : 'ile');
  const avant = /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(url.searchParams.get('avant') || '') ? url.searchParams.get('avant') : '9999';
  const filtre = f === 'moi' ? 'AND (p.auteur_id = ?1 OR p.auteur_id IN (SELECT suivi_id FROM abonnements WHERE suiveur_id = ?1))'
    : f === 'ile' ? 'AND p.ile = ?3' : '';
  // ?3 est toujours lié : on le cite pour les onglets qui ne filtrent pas par île.
  const { results } = await env.DB.prepare(`${SELECT_POST} WHERE p.parent_id IS NULL AND p.masque = 0 AND u.suspendu = 0 AND p.cree_le < ?2 AND ?3 IS NOT NULL ${filtre} ORDER BY p.cree_le DESC LIMIT 20`)
    .bind(moi.id, avant, moi.ile).all();
  const { results: infos } = await env.DB.prepare('SELECT * FROM infos WHERE fin > ? AND (ile IS NULL OR ile = ?) ORDER BY cree_le DESC LIMIT 3').bind(nowIso(), moi.ile).all();
  const onglet = (k, l) => `<a href="/?f=${k}" class="${f === k ? 'on' : ''}">${l}</a>`;
  const suite = results.length === 20 ? `<p class="centre"><a class="btn blanc" href="/?f=${f}&avant=${encodeURIComponent(results[19].cree_le)}">${t(L, 'fil.plus')}</a></p>` : '';
  const vide = f === 'moi' ? 'Suis des comptes pour voir leurs publications ici. <a href="/chercher">Chercher</a>' : 'Aucune publication pour l’instant. <a href="/publier">Sois le premier à publier !</a>';
  const acheteur = moi.type_compte !== 'commercant';
  const corps = `<h1 class="titre">${t(L, acheteur ? 'fil.titre.acheteur' : 'fil.titre')}</h1><p class="sous">${t(L, acheteur ? 'fil.sous.acheteur' : 'fil.sous')}</p>
  <div class="onglets">${onglet('moi', t(L, 'fil.moi'))}${horsFenua ? '' : onglet('ile', `📍 ${esc(moi.ile)}`)}${onglet('fenua', t(L, 'fil.fenua'))}</div>
  ${infos.map((i) => `<div class="info"><b>${t(L, 'fil.info')}</b> · ${esc(i.texte)}</div>`).join('')}
  ${results.length ? results.map((p) => carte(p, moi)).join('') : `<div class="carte muet">${vide}</div>`}${suite}`;
  return html(page('Fil', corps, { moi, nav: 'fil', flash: flashDe(url), tour: url.searchParams.get('tour') === '1' }), 200, { 'cache-control': 'no-store' });
}

function formPublier(moi) {
  return `<div class="carte"><h1 style="margin-top:0">Publier</h1>
  <form method="post" action="/publier" enctype="multipart/form-data">
    <label for="t">Ton message</label><textarea id="t" name="texte" maxlength="1000" required placeholder="Une nouveauté, une question, un bon plan au fenua…"></textarea>
    <label for="ph">Photos (jusqu'à ${MAX_PHOTOS}, 5 Mo maximum chacune)</label><input id="ph" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple>
    <label for="ile">Île</label><select id="ile" name="ile">${ILES.map((i) => `<option ${i === moi.ile ? 'selected' : ''}>${esc(i)}</option>`).join('')}</select>
    <button class="btn plein" style="margin-top:14px">Publier</button></form>
  <p class="small muet">Respecte la <a href="/charte">charte</a>. Pas de numéros de carte, pas d'arnaque.</p></div>`;
}

async function enregistrerPhotos(env, moi, files) {
  const keys = [];
  for (const file of files.slice(0, MAX_PHOTOS)) {
    if (!file || typeof file === 'string' || !file.size) continue;
    const ext = TYPES[file.type];
    if (!ext) return { error: 'Photos : JPEG, PNG ou WebP seulement.' };
    if (file.size > MAX_OCTETS) return { error: 'Une photo dépasse 5 Mo.' };
    const k = `${moi.id}/${uid()}.${ext}`;
    await env.MEDIA.put(k, file.stream(), { httpMetadata: { contentType: file.type, cacheControl: 'public, max-age=31536000, immutable' } });
    keys.push(k);
  }
  return { keys };
}

async function publier(request, env, moi, parent = null) {
  const f = await request.formData();
  const texte = clean(f.get('texte'), 1000);
  const back = parent ? `/p/${parent.id}` : '/publier';
  if (!texte) return redirect(withMsg(back, 'err', 'Écris un message.'));
  const n = (await env.DB.prepare("SELECT COUNT(*) n FROM posts WHERE auteur_id = ? AND cree_le > ?").bind(moi.id, new Date(Date.now() - JOUR * 1000).toISOString()).first()).n;
  if (n >= MAX_POSTS_JOUR) return redirect(withMsg(back, 'err', 'Limite de publications atteinte pour aujourd’hui.'));
  const ph = parent ? { keys: [] } : await enregistrerPhotos(env, moi, f.getAll('photos'));
  if (ph.error) return redirect(withMsg(back, 'err', ph.error));
  const ile = parent ? parent.ile : (ILES.includes(f.get('ile')) ? f.get('ile') : moi.ile);
  const id = uid();
  await env.DB.prepare('INSERT INTO posts (id, auteur_id, texte, photos_json, ile, parent_id) VALUES (?,?,?,?,?,?)').bind(id, moi.id, texte, JSON.stringify(ph.keys), ile, parent?.id || null).run();
  if (parent) {
    await env.DB.prepare('UPDATE posts SET nb_reponses = nb_reponses + 1 WHERE id = ?').bind(parent.id).run();
    return redirect(`/p/${parent.id}#p-${id}`);
  }
  return redirect(withMsg('/?f=ile', 'ok', 'Publié !'));
}

async function voirPost(env, url, moi, id) {
  const p = await env.DB.prepare(`${SELECT_POST} WHERE p.id = ?2 AND (p.masque = 0 OR ?3)`).bind(moi.id, id, moi.admin ? 1 : 0).first();
  if (!p) return html(page('Introuvable', '<div class="carte">Publication introuvable ou retirée. <a href="/">Retour</a></div>', { moi }), 404);
  const { results } = await env.DB.prepare(`${SELECT_POST} WHERE p.parent_id = ?2 AND p.masque = 0 ORDER BY p.cree_le ASC LIMIT 200`).bind(moi.id, id).all();
  const corps = `<p><a href="/">← Fil</a></p>${carte(p, moi, { detail: true })}
  <h2 style="font-size:1.1rem">Réponses</h2>${results.map((r) => carte(r, moi)).join('') || '<p class="muet small">Pas encore de réponse.</p>'}
  <div class="carte"><form method="post" action="/p/${esc(id)}/repondre"><label for="r" style="margin-top:0">Répondre</label><textarea id="r" name="texte" maxlength="1000" required></textarea><button class="btn" style="margin-top:8px">Envoyer</button></form></div>`;
  return html(page('Publication', corps, { moi, flash: flashDe(url) }), 200, { 'cache-control': 'no-store' });
}

async function actionPost(request, env, moi, id, action) {
  const p = await env.DB.prepare('SELECT * FROM posts WHERE id = ?').bind(id).first();
  if (!p) return redirect('/');
  const retour = request.headers.get('referer') && new URL(request.headers.get('referer')).origin === new URL(request.url).origin ? new URL(request.headers.get('referer')).pathname + new URL(request.headers.get('referer')).search : '/';
  if (action === 'aime') {
    const r = await env.DB.prepare('INSERT OR IGNORE INTO likes (user_id, post_id) VALUES (?, ?)').bind(moi.id, id).run();
    if (r.meta.changes) await env.DB.prepare('UPDATE posts SET nb_likes = nb_likes + 1 WHERE id = ?').bind(id).run();
    else {
      await env.DB.prepare('DELETE FROM likes WHERE user_id = ? AND post_id = ?').bind(moi.id, id).run();
      await env.DB.prepare('UPDATE posts SET nb_likes = MAX(0, nb_likes - 1) WHERE id = ?').bind(id).run();
    }
    return redirect(`${retour}#p-${id}`);
  }
  if (action === 'repondre') return publier(request, env, moi, p);
  if (action === 'signaler') {
    const f = await request.formData();
    await env.DB.prepare('INSERT OR IGNORE INTO signalements (id, post_id, auteur_id, motif) VALUES (?,?,?,?)').bind(uid(), id, moi.id, clean(f.get('motif'), 60) || 'Autre').run();
    return redirect(withMsg(retour, 'ok', 'Merci, l’équipe va regarder ce signalement.'));
  }
  if (action === 'supprimer' && (p.auteur_id === moi.id || moi.admin)) {
    await supprimerMedias(env, [p]);
    await env.DB.prepare('DELETE FROM posts WHERE id = ?').bind(id).run();
    if (p.parent_id) await env.DB.prepare('UPDATE posts SET nb_reponses = MAX(0, nb_reponses - 1) WHERE id = ?').bind(p.parent_id).run();
    return redirect(withMsg(p.parent_id ? `/p/${p.parent_id}` : '/', 'ok', 'Publication supprimée.'));
  }
  if (action === 'masquer' && moi.admin) {
    await env.DB.prepare('UPDATE posts SET masque = 1 - masque WHERE id = ?').bind(id).run();
    await env.DB.prepare('UPDATE signalements SET traite = 1 WHERE post_id = ?').bind(id).run();
    return redirect(withMsg('/admin', 'ok', 'Fait.'));
  }
  return redirect('/');
}

async function supprimerMedias(env, posts) {
  for (const p of posts) { let ks = []; try { ks = JSON.parse(p.photos_json || '[]'); } catch {} for (const k of ks) await env.MEDIA.delete(k).catch(() => {}); }
}

/* ---------- Profils ---------- */

async function profil(env, url, moi, pseudo) {
  const u = await env.DB.prepare('SELECT * FROM utilisateurs WHERE pseudo = ? AND suspendu = 0').bind(pseudo).first();
  if (!u) return html(page('Introuvable', '<div class="carte">Profil introuvable.</div>', { moi }), 404);
  const [abonnes, suit, posts] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) n FROM abonnements WHERE suivi_id = ?').bind(u.id).first(),
    env.DB.prepare('SELECT 1 FROM abonnements WHERE suiveur_id = ? AND suivi_id = ?').bind(moi.id, u.id).first(),
    env.DB.prepare(`${SELECT_POST} WHERE p.auteur_id = ?2 AND p.parent_id IS NULL AND p.masque = 0 ORDER BY p.cree_le DESC LIMIT 30`).bind(moi.id, u.id).all(),
  ]);
  const estMoi = u.id === moi.id;
  const corps = `<div class="carte"><div class="couv"></div>
    <div style="margin-top:-36px">${avatar(u).replace('class="av"', 'class="av" style="width:76px;height:76px;font-size:1.6rem;border-width:3px"')}</div>
    <h1 style="margin:8px 0 0;font-size:1.4rem">${esc(u.nom)}</h1><div class="meta">@${esc(u.pseudo)}</div>
    ${u.bio ? `<p style="margin:8px 0">${esc(u.bio)}</p>` : ''}
    ${u.verifie ? `<span class="pastille" style="background:var(--or-c);color:#8a6a1f">✓ ${t(moi.lang, 'post.verifie')}</span>` : ''}<span class="pastille">📍 ${esc(u.ile)}</span>
    <div style="display:flex;gap:8px;margin-top:12px">
      ${estMoi ? '<a class="btn blanc" style="flex:1" href="/moi">Modifier mon profil</a>' : `<form method="post" action="/u/${esc(u.pseudo)}/suivre" style="flex:1"><button class="btn plein ${suit ? 'blanc' : ''}">${suit ? 'Abonné ✓' : 'Suivre'}</button></form>`}
      ${u.boutique_url ? `<a class="btn vert" style="flex:1" href="${esc(u.boutique_url)}" target="_blank" rel="noopener">🛍️ Boutique</a>` : ''}
    </div><p class="meta" style="margin-top:8px">${abonnes.n} abonné${abonnes.n > 1 ? 's' : ''} · ${posts.results.length} publication${posts.results.length > 1 ? 's' : ''}</p></div>
  ${posts.results.map((p) => carte(p, moi)).join('') || '<p class="muet">Pas encore de publication.</p>'}`;
  return html(page(u.nom, corps, { moi, nav: estMoi ? 'profil' : '', flash: flashDe(url) }), 200, { 'cache-control': 'no-store' });
}

async function suivre(env, moi, pseudo) {
  const u = await env.DB.prepare('SELECT id FROM utilisateurs WHERE pseudo = ?').bind(pseudo).first();
  if (u && u.id !== moi.id) {
    const r = await env.DB.prepare('INSERT OR IGNORE INTO abonnements (suiveur_id, suivi_id) VALUES (?, ?)').bind(moi.id, u.id).run();
    if (!r.meta.changes) await env.DB.prepare('DELETE FROM abonnements WHERE suiveur_id = ? AND suivi_id = ?').bind(moi.id, u.id).run();
  }
  return redirect(`/u/${pseudo}`);
}

async function chercher(env, url, moi) {
  const q = clean(url.searchParams.get('q'), 60);
  let res = [];
  if (q.length >= 2) {
    const like = `%${q.replace(/[%_]/g, '')}%`;
    res = (await env.DB.prepare('SELECT * FROM utilisateurs WHERE suspendu = 0 AND (nom LIKE ? OR pseudo LIKE ?) ORDER BY verifie DESC, nom LIMIT 30').bind(like, like).all()).results;
  }
  const corps = `<div class="carte"><form><label for="q" style="margin-top:0">Chercher un compte ou une boutique</label><input id="q" name="q" value="${esc(q)}" placeholder="Nom ou pseudo" autofocus></form></div>
  ${res.map((u) => `<a class="carte qui" style="text-decoration:none" href="/u/${esc(u.pseudo)}">${avatar(u)}<div><span class="nom">${esc(u.nom)}</span>${badge(u, moi.lang)}<div class="meta">@${esc(u.pseudo)} · ${esc(u.ile)}</div></div></a>`).join('') || (q ? '<p class="muet">Aucun résultat.</p>' : '')}`;
  return html(page('Chercher', corps, { moi, nav: 'chercher' }));
}

function formProfil(moi) {
  return `<div class="carte"><h1 style="margin-top:0">Mon profil</h1>
  <form method="post" action="/moi" enctype="multipart/form-data">
    <label for="nom">Nom affiché</label><input id="nom" name="nom" maxlength="60" value="${esc(moi.nom)}" required>
    <label for="bio">Présentation</label><textarea id="bio" name="bio" maxlength="300">${esc(moi.bio || '')}</textarea>
    <label for="ile">Île</label><select id="ile" name="ile">${ILES.map((i) => `<option ${i === moi.ile ? 'selected' : ''}>${esc(i)}</option>`).join('')}</select>
    <label for="av">Photo de profil</label><input id="av" name="avatar" type="file" accept="image/jpeg,image/png,image/webp">
    <button class="btn plein" style="margin-top:14px">Enregistrer</button></form>
  <p class="small muet">Connecté avec ${moi.source === 'manashop' ? 'ta boutique ManaShop' : moi.source === 'google' ? 'Google' : 'un compte de test'} (${esc(moi.email)}).</p>
  <form method="post" action="/deconnexion"><button class="btn blanc plein">Se déconnecter</button></form></div>
  <div class="carte"><h2 style="font-size:1.05rem;margin-top:0">Supprimer mon compte</h2><p class="small muet">Tes publications, réponses, photos et abonnements sont effacés définitivement.</p>
  <form method="post" action="/moi/supprimer" onsubmit="return confirm('Supprimer définitivement ton compte ManaHub ?')"><button class="btn petit" style="background:#C0392B">Supprimer définitivement</button></form></div>
  ${moi.admin ? '<p class="centre"><a href="/admin">Modération</a></p>' : ''}`;
}

async function majProfil(request, env, moi) {
  const f = await request.formData();
  let avatarUrl = moi.avatar;
  const file = f.get('avatar');
  if (file && typeof file !== 'string' && file.size) {
    const ph = await enregistrerPhotos(env, moi, [file]);
    if (ph.error) return redirect(withMsg('/moi', 'err', ph.error));
    if (moi.avatar?.startsWith('/media/')) await env.MEDIA.delete(moi.avatar.slice(7)).catch(() => {});
    avatarUrl = `/media/${ph.keys[0]}`;
  }
  await env.DB.prepare('UPDATE utilisateurs SET nom = ?, bio = ?, ile = ?, avatar = ? WHERE id = ?')
    .bind(clean(f.get('nom'), 60) || moi.nom, clean(f.get('bio'), 300) || null, ILES.includes(f.get('ile')) ? f.get('ile') : moi.ile, avatarUrl, moi.id).run();
  return redirect(withMsg('/moi', 'ok', 'Profil enregistré.'));
}

async function supprimerCompte(request, env, url, moi) {
  const { results } = await env.DB.prepare('SELECT photos_json FROM posts WHERE auteur_id = ?').bind(moi.id).all();
  await supprimerMedias(env, results);
  if (moi.avatar?.startsWith('/media/')) await env.MEDIA.delete(moi.avatar.slice(7)).catch(() => {});
  await effacerPrive(env, moi.id);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM likes WHERE user_id = ?').bind(moi.id),
    env.DB.prepare('DELETE FROM abonnements WHERE suiveur_id = ? OR suivi_id = ?').bind(moi.id, moi.id),
    env.DB.prepare('DELETE FROM signalements WHERE auteur_id = ?').bind(moi.id),
    env.DB.prepare('DELETE FROM posts WHERE auteur_id = ?').bind(moi.id),
    env.DB.prepare('DELETE FROM utilisateurs WHERE id = ?').bind(moi.id),
  ]);
  return redirect(withMsg('/connexion', 'ok', 'Compte supprimé. Nana !'), { 'set-cookie': setCookie(SESSION, '', 0, secure(url)) });
}

/* ---------- Modération ---------- */

async function admin(request, env, url, moi) {
  if (!moi.admin) return redirect('/');
  if (request.method === 'POST') {
    const f = await request.formData();
    if (f.get('action') === 'info') {
      const texte = clean(f.get('texte'), 280), jours = Math.min(30, Math.max(1, parseInt(f.get('jours'), 10) || 1));
      if (texte) await env.DB.prepare('INSERT INTO infos (id, texte, ile, fin) VALUES (?,?,?,?)').bind(uid(), texte, ILES.includes(f.get('ile')) ? f.get('ile') : null, new Date(Date.now() + jours * JOUR * 1000).toISOString()).run();
      return redirect(withMsg('/admin', 'ok', 'Info officielle publiée.'));
    }
    if (f.get('action') === 'suspendre') {
      await env.DB.prepare('UPDATE utilisateurs SET suspendu = 1 WHERE pseudo = ?').bind(clean(f.get('pseudo'), 30)).run();
      return redirect(withMsg('/admin', 'ok', 'Compte suspendu.'));
    }
  }
  const { results } = await env.DB.prepare(`SELECT p.id, p.texte, p.masque, u.pseudo, COUNT(s.id) n, GROUP_CONCAT(DISTINCT s.motif) motifs
    FROM signalements s JOIN posts p ON p.id = s.post_id JOIN utilisateurs u ON u.id = p.auteur_id WHERE s.traite = 0 GROUP BY p.id ORDER BY n DESC, MAX(s.cree_le) DESC LIMIT 50`).all();
  const corps = `<div class="carte"><h1 style="margin-top:0">Modération</h1><h2 style="font-size:1.05rem">Signalements à traiter (${results.length})</h2>
  ${results.map((r) => `<div style="border-top:1px solid var(--ligne);padding:8px 0"><b>@${esc(r.pseudo)}</b> · ${r.n} signalement${r.n > 1 ? 's' : ''} (${esc(r.motifs)})<br><span class="small">${esc(r.texte.slice(0, 200))}</span><br>
    <a class="small" href="/p/${r.id}">Voir</a> <form method="post" action="/p/${r.id}/masquer" style="display:inline"><button class="btn petit">${r.masque ? 'Rétablir' : 'Masquer'}</button></form>
    <form method="post" action="/admin" style="display:inline"><input type="hidden" name="action" value="suspendre"><input type="hidden" name="pseudo" value="${esc(r.pseudo)}"><button class="btn petit blanc" onclick="return confirm('Suspendre @${esc(r.pseudo)} ?')">Suspendre le compte</button></form></div>`).join('') || '<p class="muet">Rien à traiter.</p>'}</div>
  <div class="carte"><h2 style="font-size:1.05rem;margin-top:0">Publier une info officielle</h2><form method="post" action="/admin"><input type="hidden" name="action" value="info">
    <textarea name="texte" maxlength="280" required placeholder="Ex. : Coupure d'eau à Faa'a demain de 8 h à 12 h (source : mairie)."></textarea>
    <label>Île</label><select name="ile"><option value="">Tout le fenua</option>${ILES.map((i) => `<option>${esc(i)}</option>`).join('')}</select>
    <label>Afficher pendant (jours)</label><input name="jours" type="number" min="1" max="30" value="1"><button class="btn" style="margin-top:8px">Publier l'info</button></form></div>`;
  return html(page('Modération', corps, { moi, flash: flashDe(url) }), 200, { 'cache-control': 'no-store' });
}

/* ---------- Divers ---------- */

async function media(env, key) {
  if (!/^[a-f0-9]{32}\/[a-f0-9]{32}\.(jpg|png|webp)$/.test(key)) return new Response('Not found', { status: 404 });
  const o = await env.MEDIA.get(key);
  if (!o) return new Response('Not found', { status: 404 });
  return new Response(o.body, { headers: { 'content-type': o.httpMetadata?.contentType || 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
}

const manifest = () => new Response(JSON.stringify({ name: 'ManaHub', short_name: 'ManaHub', start_url: '/', display: 'standalone', background_color: '#F7F8FC', theme_color: '#0B1F4D',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }), { headers: { 'content-type': 'application/manifest+json' } });

const charte = () => `<div class="carte"><h1 style="margin-top:0">Charte ManaHub</h1>
<p>ManaHub est le réseau des gens et des entreprises du fenua. Pour qu'il reste un endroit agréable :</p>
<ol><li><b>Respect.</b> Pas d'insulte, de harcèlement, de haine ni de menace.</li>
<li><b>Pas d'arnaque.</b> Pas de fausse vente, de demande d'argent ou de données bancaires.</li>
<li><b>Vrai.</b> Pas de fausse information présentée comme vraie, pas d'usurpation d'identité.</li>
<li><b>Légal.</b> Rien d'illégal ni de choquant, rien qui concerne des mineurs de façon inappropriée.</li>
<li><b>Vie privée.</b> Ne publie pas d'informations privées sur d'autres personnes sans leur accord.</li></ol>
<p>ManaHub est réservé aux personnes de <b>18 ans ou plus</b>. Chaque publication peut être signalée. L'équipe retire les contenus contraires à la charte ou à la loi et peut suspendre un compte.</p>
<p class="small muet">Projet Hinova Digital. Conditions d'utilisation complètes : à venir avant l'ouverture publique.</p></div>`;
