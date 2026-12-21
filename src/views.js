// Gabarits HTML : palette du logo (bleu roi, bleu nuit, or), cartes blanches, mobile d'abord.
import { esc, depuis } from './lib.js';
import { t } from './i18n.js';

const CSS = `:root{--roi:#0B6FB0;--nuit:#052A3C;--or:#E3B23C;--or-c:#FFF8E6;--bg:#FFFFFF;--mut:#4A6170;--ligne:#8FD3FF;--vert:#E3B23C}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#052A3C;font:16px/1.45 Poppins,Inter,system-ui,-apple-system,sans-serif;padding-bottom:72px}
a{color:var(--roi)}h1,h2,.serif{font-family:Poppins,Inter,sans-serif;font-weight:700;color:var(--nuit)}
.top{position:sticky;top:0;z-index:20;background:#fff;border-bottom:1px solid var(--ligne);display:flex;align-items:center;justify-content:space-between;padding:8px 14px}
.marque{display:flex;align-items:center;gap:8px;text-decoration:none;letter-spacing:4px;font-size:15px;color:var(--roi)}.marque b{color:var(--or);font-weight:500}.marque img{width:32px;height:32px;border-radius:50%}
.salut{font-size:13px;background:#EEF2FB;border-radius:99px;padding:6px 12px;color:var(--roi);text-decoration:none}
.page{max-width:620px;margin:0 auto;padding:10px 12px}
.titre{font-size:1.55rem;margin:8px 4px 0;line-height:1.15}.sous{color:var(--mut);font-size:.9rem;margin:2px 4px 10px}
.onglets{display:flex;gap:6px;margin:6px 0 10px;overflow-x:auto}.onglets a{white-space:nowrap;padding:7px 13px;border-radius:99px;font-size:.88rem;font-weight:600;background:#fff;border:1px solid var(--ligne);color:var(--mut);text-decoration:none}.onglets a.on{background:var(--nuit);border-color:var(--nuit);color:#fff}
.info{background:var(--or-c);border-left:4px solid var(--or);border-radius:10px;padding:9px 12px;font-size:.88rem;margin-bottom:10px}
.carte{background:#fff;border-radius:16px;padding:12px;margin-bottom:10px;border:1px solid var(--ligne)}
.qui{display:flex;gap:10px;align-items:center}.av{width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid var(--or);background:#EEF2FB;display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--roi);flex:none;text-decoration:none}
.nom{font-weight:700;color:var(--nuit);text-decoration:none}.badge{font-size:.72rem;background:var(--or-c);color:#8a6a1f;border-radius:99px;padding:2px 8px;margin-left:4px;font-weight:600;white-space:nowrap}
.meta{font-size:.78rem;color:var(--mut)}.texte{margin:8px 0;white-space:pre-wrap;word-wrap:break-word}
.photos{display:grid;gap:4px;grid-template-columns:repeat(2,1fr);margin:6px 0}.photos.n1{grid-template-columns:1fr}.photos img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px}
.actions{display:flex;justify-content:space-between;align-items:center;margin-top:6px}.actions form{margin:0}
.lien{background:none;border:0;color:var(--mut);font:inherit;font-size:.86rem;cursor:pointer;padding:6px;text-decoration:none}.lien.on{color:#C0392B}
.boutique{display:flex;justify-content:space-between;align-items:center;background:var(--bg);border-radius:10px;padding:8px 10px;margin-top:6px;font-size:.85rem}
.btn{display:inline-block;border:0;border-radius:12px;padding:11px 16px;font:inherit;font-weight:700;cursor:pointer;text-decoration:none;text-align:center;background:var(--nuit);color:#fff}
.btn.or{background:var(--or);color:var(--nuit)}.btn.vert{background:var(--or);color:var(--nuit)}.btn.blanc{background:#fff;color:var(--nuit);border:1.5px solid #cfd7e6}.btn.petit{padding:6px 12px;font-size:.85rem;border-radius:9px}.btn.plein{display:block;width:100%}
textarea,input,select{width:100%;font:inherit;border:1px solid #cfd7e6;border-radius:10px;padding:10px;background:#fff}textarea{min-height:86px;resize:vertical}
label{display:block;font-weight:600;font-size:.9rem;margin:10px 0 4px}.coche{display:flex;gap:10px;align-items:flex-start;font-weight:400}.coche input{width:auto;margin-top:4px}
.flash{border-radius:10px;padding:10px 12px;margin-bottom:10px;background:#E8F5E9}.flash.err{background:#FDECEA}
.nav{position:fixed;bottom:0;left:0;right:0;background:#fff;border-top:1px solid var(--ligne);display:flex;justify-content:space-around;padding:6px 0 8px;z-index:20}
.nav a{font-size:.72rem;color:var(--mut);text-decoration:none;text-align:center;min-width:60px}.nav a span{display:block;font-size:1.25rem}.nav a.on{color:var(--roi);font-weight:700}
.couv{height:100px;background:linear-gradient(120deg,var(--nuit),var(--roi));border-radius:16px 16px 0 0;margin:-12px -12px 0}
.pastille{display:inline-block;border-radius:99px;padding:3px 10px;font-size:.78rem;font-weight:600;margin:6px 6px 0 0;background:#EEF2FB;color:var(--roi)}
.muet{color:var(--mut)}.small{font-size:.85rem}.centre{text-align:center}`;

export function page(titre, corps, { moi = null, nav = '', flash = '', lang = null, tour = false } = {}) {
  const L = lang || moi?.lang || 'fr';
  return `<!doctype html><html lang="${L}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titre)} · ManaHub</title><meta name="theme-color" content="#052A3C"><link rel="icon" href="/icon-64.png"><link rel="apple-touch-icon" href="/icon-192.png">
<link rel="manifest" href="/manifest.json"><link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>
<header class="top"><a class="marque" href="/"><img src="/icon-64.png" alt="">MANA<b>HUB</b></a>${moi ? `<a class="salut" href="/compte">${t(L, 'top.salut', { nom: esc(moi.nom.split(' ')[0]) })}</a>` : `<a class="salut" href="/connexion">${t(L, 'top.connexion')}</a>`}</header>
<main class="page">${flash}${corps}</main>
${moi ? `<nav class="nav">${[['/', '◆', t(L, 'nav.fil'), 'fil'], ['/chercher', '🔍', t(L, 'nav.chercher'), 'chercher'], ['/publier', '＋', t(L, 'nav.publier'), 'publier'], [`/u/${esc(moi.pseudo)}`, '👤', t(L, 'nav.profil'), 'profil'], ['/compte', '⚙', t(L, 'nav.compte'), 'compte']].map(([h, i, l, k]) => `<a href="${h}" class="${nav === k ? 'on' : ''}"><span>${i}</span>${l}</a>`).join('')}</nav>` : ''}
${tour ? tutoriel(L) : ''}</body></html>`;
}

// Tutoriel d'accueil : étapes « Suivant / Retour / Passer », affiché après l'inscription ou depuis le compte.
function tutoriel(L) {
  const etapes = [1, 2, 3, 4, 5].map((n) => ({ t: t(L, `tour.${n}.t`), d: t(L, `tour.${n}.d`) }));
  const lab = { s: t(L, 'tour.suivant'), p: t(L, 'tour.precedent'), x: t(L, 'tour.passer'), f: t(L, 'tour.fin') };
  return `<div id="tour" role="dialog" aria-modal="true" aria-labelledby="tour-t" style="position:fixed;inset:0;z-index:50;background:rgba(5,42,60,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px">
<div style="background:#fff;border:3px solid var(--or);border-radius:20px;max-width:440px;width:100%;padding:18px;box-shadow:0 0 0 3px var(--or-c),0 0 0 4px var(--ligne)">
<p id="tour-n" class="small" style="margin:0;color:#8a6a1f;font-weight:700;letter-spacing:.08em"></p><h2 id="tour-t" style="margin:6px 0"></h2><p id="tour-d" style="margin:0 0 14px"></p>
<div style="display:flex;gap:8px;align-items:center"><button id="tour-x" class="lien">${esc(lab.x)}</button><span style="flex:1"></span><button id="tour-p" class="btn blanc petit">${esc(lab.p)}</button><button id="tour-s" class="btn or">${esc(lab.s)}</button></div></div></div>
<script>(function(){var E=${JSON.stringify(etapes).replace(/</g, '\\u003c')},i=0,b=document.getElementById('tour');
function m(){var e=E[i];document.getElementById('tour-n').textContent=(i+1)+' / '+E.length;document.getElementById('tour-t').textContent=e.t;document.getElementById('tour-d').textContent=e.d;
document.getElementById('tour-p').style.visibility=i?'visible':'hidden';document.getElementById('tour-s').textContent=i===E.length-1?${JSON.stringify(lab.f)}:${JSON.stringify(lab.s)};}
function fin(){b.remove();history.replaceState(null,'',location.pathname);}
document.getElementById('tour-s').onclick=function(){if(i<E.length-1){i++;m();}else fin();};
document.getElementById('tour-p').onclick=function(){if(i){i--;m();}};document.getElementById('tour-x').onclick=fin;m();document.getElementById('tour-s').focus();})();</script>`;
}

export const flashDe = (url) => {
  const ok = url.searchParams.get('ok'), err = url.searchParams.get('err');
  return ok ? `<div class="flash" role="status">${esc(ok)}</div>` : err ? `<div class="flash err" role="alert">${esc(err)}</div>` : '';
};

export const avatar = (u) => (u.avatar ? `<img class="av" src="${esc(u.avatar)}" alt="">` : `<span class="av">${esc((u.nom || '?').slice(0, 1).toUpperCase())}</span>`);
export const badge = (u, L) => (u.verifie ? `<span class="badge">✓ ${t(L, 'post.verifie')}</span>` : '');

// Une publication (fil, profil ou page de la publication).
export function carte(p, moi, { detail = false } = {}) {
  const photos = (() => { try { return JSON.parse(p.photos_json || '[]'); } catch { return []; } })();
  const peutSuppr = moi && (moi.id === p.auteur_id || moi.admin);
  return `<article class="carte" id="p-${esc(p.id)}">
  <div class="qui"><a href="/u/${esc(p.pseudo)}" style="text-decoration:none">${avatar(p)}</a><div>
    <a class="nom" href="/u/${esc(p.pseudo)}">${esc(p.nom)}</a>${badge(p, moi?.lang)}
    <div class="meta">📍 ${esc(p.ile)} · ${depuis(p.cree_le, moi?.lang)}</div></div></div>
  <div class="texte">${esc(p.texte)}</div>
  ${photos.length ? `<div class="photos${photos.length === 1 ? ' n1' : ''}">${photos.map((k) => `<img src="/media/${esc(k)}" alt="" loading="lazy">`).join('')}</div>` : ''}
  ${p.boutique_url && !p.parent_id ? `<div class="boutique"><span>🛍️ ${t(moi?.lang, 'post.boutique', { nom: esc(p.nom) })}</span><a class="btn vert petit" href="${esc(p.boutique_url)}" rel="noopener" target="_blank">${t(moi?.lang, 'post.voirBoutique')}</a></div>` : ''}
  <div class="actions">
    ${moi ? `<form method="post" action="/p/${esc(p.id)}/aime"><button class="lien${p.j_aime ? ' on' : ''}" aria-label="J'aime">${p.j_aime ? '♥' : '♡'} ${p.nb_likes}</button></form>` : `<span class="lien">♡ ${p.nb_likes}</span>`}
    <a class="lien" href="/p/${esc(p.id)}">💬 ${p.nb_reponses}</a>
    ${moi ? `<details style="position:relative"><summary class="lien" style="list-style:none">⋯</summary><div class="carte" style="position:absolute;right:0;z-index:5;width:230px">
      <form method="post" action="/p/${esc(p.id)}/signaler"><label class="small" style="margin-top:0">Signaler</label><select name="motif"><option>Arnaque</option><option>Haine ou harcèlement</option><option>Contenu choquant</option><option>Fausse information</option><option>Spam</option><option>Autre</option></select><button class="btn petit" style="margin-top:6px">Envoyer</button></form>
      ${peutSuppr ? `<form method="post" action="/p/${esc(p.id)}/supprimer" onsubmit="return confirm('Supprimer cette publication ?')"><button class="lien" style="color:#C0392B;padding-left:0">Supprimer</button></form>` : ''}</div></details>` : ''}
  </div>${detail ? '' : ''}</article>`;
}
