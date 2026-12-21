// Mon compte : type (acheteur / partenaire), langue, géolocalisation, adresses privées.
import { esc, uid, nowIso, clean, html, redirect, withMsg } from './lib.js';
import { page, flashDe } from './views.js';
import { t, LANGUES, cookieLangue } from './i18n.js';

const MAX_ADRESSES = 5;
const TYPES_LIBRES = ['acheteur', 'partenaire']; // « commercant » vient seulement d'une boutique ManaShop vérifiée

export async function compte(request, env, url, moi, chemin) {
  const L = moi.lang;
  if (chemin === '/compte') return request.method === 'POST' ? majCompte(request, env, url, moi) : html(page(t(L, 'cpt.titre'), vueCompte(moi), { moi, nav: 'compte', flash: flashDe(url) }), 200, { 'cache-control': 'no-store' });
  if (chemin === '/compte/adresses') return request.method === 'POST' ? ajouterAdresse(request, env, moi) : vueAdresses(env, url, moi);
  const r = chemin.match(/^\/compte\/adresses\/([a-f0-9]{32})\/supprimer$/);
  if (r && request.method === 'POST') return supprimerAdresse(env, moi, r[1]);
  return null;
}

function vueCompte(moi) {
  const L = moi.lang;
  const radio = (k) => `<label class="coche" style="font-weight:600"><input type="radio" name="type_compte" value="${k}" ${moi.type_compte === k ? 'checked' : ''}> ${t(L, `type.${k}`)}</label>`;
  const typeBloc = moi.type_compte === 'commercant'
    ? `<p class="pastille" style="background:var(--or-c);color:#8a6a1f">${t(L, 'type.commercant')}</p>`
    : TYPES_LIBRES.map(radio).join('');
  return `<div class="carte"><h1 style="margin-top:0">${t(L, 'cpt.titre')}</h1>
  <form method="post" action="/compte">
    <label>${t(L, 'cpt.type')}</label>${typeBloc}
    <label for="langue">${t(L, 'cpt.langue')}</label>
    <select id="langue" name="langue">${Object.entries(LANGUES).map(([k, v]) => `<option value="${k}" ${moi.lang === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <label>${t(L, 'cpt.geo')}</label><p class="small muet" style="margin:0 0 6px">${t(L, 'cpt.geo.sous')}</p>
    <label class="coche"><input type="radio" name="geoloc" value="1" ${moi.geoloc_ok_le ? 'checked' : ''}> ${t(L, 'cpt.geo.on')}</label>
    <label class="coche"><input type="radio" name="geoloc" value="0" ${moi.geoloc_ok_le ? '' : 'checked'}> ${t(L, 'cpt.geo.off')}</label>
    <button class="btn plein" style="margin-top:14px">${t(L, 'cpt.enregistrer')}</button></form></div>
  <a class="carte" style="display:block;text-decoration:none" href="/compte/adresses"><span class="nom">${t(L, 'cpt.adresses')}</span><div class="small muet">${t(L, 'cpt.adresses.sous')}</div></a>
  <div class="carte"><span class="nom">${t(L, 'cpt.paiement')}</span><div class="small muet">${t(L, 'cpt.paiement.sous')}</div></div>
  <p class="centre"><a href="/?tour=1">${t(L, 'cpt.tuto')}</a> · <a href="/moi">${t(L, 'nav.profil')}</a></p>`;
}

async function majCompte(request, env, url, moi) {
  const f = await request.formData();
  const type = moi.type_compte === 'commercant' ? 'commercant' : (TYPES_LIBRES.includes(f.get('type_compte')) ? f.get('type_compte') : moi.type_compte);
  const langue = LANGUES[f.get('langue')] ? f.get('langue') : moi.lang;
  const geo = f.get('geoloc') === '1' ? (moi.geoloc_ok_le || nowIso()) : null;
  await env.DB.prepare('UPDATE utilisateurs SET type_compte = ?, langue = ?, geoloc_ok_le = ? WHERE id = ?').bind(type, langue, geo, moi.id).run();
  return redirect(withMsg('/compte', 'ok', t(langue, 'cpt.ok')), { 'set-cookie': cookieLangue(langue, url.protocol === 'https:') });
}

async function vueAdresses(env, url, moi) {
  const L = moi.lang;
  if (!env.PRIVE) return redirect(withMsg('/compte', 'err', t(L, 'adr.indispo')));
  const { results } = await env.PRIVE.prepare('SELECT * FROM adresses WHERE user_id = ? ORDER BY cree_le').bind(moi.id).all();
  const champ = (n, cle, req = true, max = 120) => `<label for="${n}">${t(L, cle)}</label><input id="${n}" name="${n}" maxlength="${max}" ${req ? 'required' : ''}>`;
  const liste = results.map((a) => `<div style="border-top:1px solid var(--ligne);padding:8px 0;display:flex;justify-content:space-between;gap:10px">
    <div><b>${esc(a.libelle)}</b><div class="small">${esc(a.destinataire)}<br>${esc(a.ligne1)}${a.ligne2 ? `, ${esc(a.ligne2)}` : ''}<br>${esc(a.cp || '')} ${esc(a.ville)}, ${esc(a.pays)}</div></div>
    <form method="post" action="/compte/adresses/${esc(a.id)}/supprimer"><button class="lien" style="color:#C0392B">${t(L, 'adr.supprimer')}</button></form></div>`).join('');
  const corps = `<p><a href="/compte">← ${t(L, 'cpt.titre')}</a></p><div class="carte"><h1 style="margin-top:0">${t(L, 'adr.titre')}</h1>
  ${liste || `<p class="muet">${t(L, 'adr.vide')}</p>`}</div>
  ${results.length < MAX_ADRESSES ? `<div class="carte"><form method="post" action="/compte/adresses">
    ${champ('libelle', 'adr.libelle', true, 40)}${champ('destinataire', 'adr.destinataire', true, 80)}${champ('ligne1', 'adr.ligne1')}${champ('ligne2', 'adr.ligne2', false)}
    ${champ('cp', 'adr.cp', false, 20)}${champ('ville', 'adr.ville', true, 80)}${champ('pays', 'adr.pays', true, 60)}
    <button class="btn plein" style="margin-top:14px">${t(L, 'adr.ajouter')}</button></form></div>` : ''}`;
  return html(page(t(L, 'adr.titre'), corps, { moi, nav: 'compte', flash: flashDe(url) }), 200, { 'cache-control': 'no-store' });
}

async function ajouterAdresse(request, env, moi) {
  const L = moi.lang, back = (m) => redirect(withMsg('/compte/adresses', 'err', m));
  if (!env.PRIVE) return back(t(L, 'adr.indispo'));
  const f = await request.formData();
  const v = (k, max) => clean(f.get(k), max);
  const a = { libelle: v('libelle', 40) || 'Adresse', destinataire: v('destinataire', 80), ligne1: v('ligne1', 120), ligne2: v('ligne2', 120) || null, cp: v('cp', 20) || null, ville: v('ville', 80), pays: v('pays', 60) };
  if (!a.destinataire || !a.ligne1 || !a.ville || !a.pays) return back(t(L, 'adr.incomplete'));
  const n = (await env.PRIVE.prepare('SELECT COUNT(*) n FROM adresses WHERE user_id = ?').bind(moi.id).first()).n;
  if (n >= MAX_ADRESSES) return back(t(L, 'adr.max'));
  await env.PRIVE.prepare('INSERT INTO adresses (id, user_id, libelle, destinataire, ligne1, ligne2, cp, ville, pays) VALUES (?,?,?,?,?,?,?,?,?)')
    .bind(uid(), moi.id, a.libelle, a.destinataire, a.ligne1, a.ligne2, a.cp, a.ville, a.pays).run();
  return redirect(withMsg('/compte/adresses', 'ok', t(L, 'adr.ok')));
}

async function supprimerAdresse(env, moi, id) {
  if (env.PRIVE) await env.PRIVE.prepare('DELETE FROM adresses WHERE id = ? AND user_id = ?').bind(id, moi.id).run();
  return redirect(withMsg('/compte/adresses', 'ok', t(moi.lang, 'adr.suppr')));
}

// Suppression du compte : effacer aussi les données privées.
export async function effacerPrive(env, userId) {
  if (env.PRIVE) await env.PRIVE.prepare('DELETE FROM adresses WHERE user_id = ?').bind(userId).run();
}
