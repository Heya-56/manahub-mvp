// Langues de l'interface. Ajouter une langue = ajouter un bloc ici, rien d'autre.
// Choix : cookie mh_l (réglage du compte) > langue du compte > navigateur > français.
export const LANGUES = { fr: 'Français', en: 'English' };
const DEFAUT = 'fr';

const D = {
  fr: {
    'nav.fil': 'Fil', 'nav.chercher': 'Chercher', 'nav.publier': 'Publier', 'nav.profil': 'Profil', 'nav.compte': 'Compte',
    'top.salut': 'Ia ora na, {nom}', 'top.connexion': 'Se connecter',
    'cx.accroche': 'Ce qui se passe au fenua, par ceux qui le font vivre.',
    'cx.rejoindre': 'Rejoindre le fil', 'cx.google': 'Continuer avec Google', 'cx.boutique': 'Continuer avec ma boutique ManaShop', 'cx.charte': 'Lire la charte',
    'cx.vitrine': 'Une boutique ManaShop n’apparaît ici que si elle l’a accepté dans son tableau de bord.',
    'cx.majeur': 'ManaHub est réservé aux personnes de <b>18 ans ou plus</b>.',
    'bv.titre': 'Bienvenue', 'bv.nom': 'Nom affiché', 'bv.pseudo': 'Pseudo', 'bv.ile': 'Ton île ou ton pays',
    'bv.type': 'Je suis', 'type.acheteur': 'Acheteur', 'type.partenaire': 'Partenaire', 'type.commercant': 'Commerçant',
    'bv.majeur': 'J’ai <b>18 ans ou plus</b>.',
    'bv.charte': 'J’accepte la <a href="/charte" target="_blank">charte</a> : respect, pas d’arnaque, pas de haine. Les publications signalées peuvent être retirées.',
    'bv.creer': 'Créer mon compte', 'bv.ok': 'Bienvenue sur ManaHub !',
    'fil.titre': 'Le réseau souverain polynésien', 'fil.sous': 'Talents, savoir-faire et opportunités du fenua.',
    'fil.titre.acheteur': 'Les créateurs du Pacifique', 'fil.sous.acheteur': 'Des boutiques vérifiées. Tu achètes directement chez elles.',
    'fil.info': 'Info officielle', 'fil.moi': 'Pour moi', 'fil.fenua': 'Fenua', 'fil.plus': 'Voir plus',
    'post.boutique': 'Boutique de {nom}', 'post.voirBoutique': 'Voir la boutique', 'post.verifie': 'Patenté vérifié',
    'cpt.titre': 'Mon compte', 'cpt.type': 'Type de compte', 'cpt.langue': 'Langue', 'cpt.enregistrer': 'Enregistrer',
    'cpt.adresses': 'Mes adresses de livraison', 'cpt.adresses.sous': 'Utilisées pour tes commandes et l’expédition (ManaLog).',
    'cpt.geo': 'Géolocalisation', 'cpt.geo.sous': 'Seulement si tu l’acceptes : sert à afficher ta carte. Rien n’est enregistré sans ton accord.',
    'cpt.geo.on': 'Autoriser', 'cpt.geo.off': 'Refuser',
    'cpt.paiement': 'Moyens de paiement', 'cpt.paiement.sous': 'Tes cartes sont gardées par le prestataire de paiement, jamais par ManaHub. Bientôt disponible.',
    'cpt.ok': 'Compte enregistré.', 'cpt.tuto': 'Revoir le tutoriel',
    'tour.suivant': 'Suivant', 'tour.precedent': 'Retour', 'tour.passer': 'Passer', 'tour.fin': 'C’est parti !',
    'tour.1.t': 'Bienvenue sur ManaHub', 'tour.1.d': 'Le réseau social des créateurs et commerçants du Pacifique. Ici, tous les vendeurs sont vérifiés : entreprise déclarée, banque contrôlée.',
    'tour.2.t': 'Le fil', 'tour.2.d': 'Fais défiler les nouveautés des boutiques et des gens du fenua. « Pour moi » montre les comptes que tu suis.',
    'tour.3.t': 'Acheter en confiance', 'tour.3.d': 'Un produit te plaît ? « Voir la boutique » t’emmène directement chez le commerçant. Tu paies chez lui, sans intermédiaire.',
    'tour.4.t': 'Suis, aime, réponds', 'tour.4.d': 'Abonne-toi aux créateurs, aime leurs publications et pose-leur tes questions en réponse.',
    'tour.5.t': 'Ton compte', 'tour.5.d': 'Dans « Compte » : ta langue, tes adresses de livraison et ta géolocalisation, seulement si tu l’acceptes.',
    'adr.titre': 'Mes adresses', 'adr.libelle': 'Nom de l’adresse (ex. Domicile)', 'adr.destinataire': 'Destinataire',
    'adr.ligne1': 'Adresse', 'adr.ligne2': 'Complément (facultatif)', 'adr.cp': 'Code postal', 'adr.ville': 'Ville', 'adr.pays': 'Pays',
    'adr.ajouter': 'Ajouter l’adresse', 'adr.supprimer': 'Supprimer', 'adr.vide': 'Aucune adresse enregistrée.',
    'adr.ok': 'Adresse enregistrée.', 'adr.suppr': 'Adresse supprimée.', 'adr.max': 'Tu peux enregistrer 5 adresses au plus.',
    'adr.incomplete': 'Remplis le destinataire, l’adresse, la ville et le pays.', 'adr.indispo': 'Les adresses arrivent très bientôt.',
  },
  en: {
    'nav.fil': 'Feed', 'nav.chercher': 'Search', 'nav.publier': 'Post', 'nav.profil': 'Profile', 'nav.compte': 'Account',
    'top.salut': 'Ia ora na, {nom}', 'top.connexion': 'Sign in',
    'cx.accroche': 'What’s happening in the islands, by the people who make it live.',
    'cx.rejoindre': 'Join the feed', 'cx.google': 'Continue with Google', 'cx.boutique': 'Continue with my ManaShop store', 'cx.charte': 'Read the rules',
    'cx.vitrine': 'A ManaShop store only appears here if it opted in from its dashboard.',
    'cx.majeur': 'ManaHub is for people <b>18 or older</b>.',
    'bv.titre': 'Welcome', 'bv.nom': 'Display name', 'bv.pseudo': 'Username', 'bv.ile': 'Your island or country',
    'bv.type': 'I am a', 'type.acheteur': 'Buyer', 'type.partenaire': 'Partner', 'type.commercant': 'Merchant',
    'bv.majeur': 'I am <b>18 or older</b>.',
    'bv.charte': 'I accept the <a href="/charte" target="_blank">community rules</a>: respect, no scams, no hate. Reported posts may be removed.',
    'bv.creer': 'Create my account', 'bv.ok': 'Welcome to ManaHub!',
    'fil.titre': 'The sovereign Polynesian network', 'fil.sous': 'Talent, craft and opportunities from the islands.',
    'fil.titre.acheteur': 'Makers of the Pacific', 'fil.sous.acheteur': 'Verified stores. You buy directly from them.',
    'fil.info': 'Official notice', 'fil.moi': 'For you', 'fil.fenua': 'All islands', 'fil.plus': 'Load more',
    'post.boutique': '{nom}’s store', 'post.voirBoutique': 'Visit the store', 'post.verifie': 'Verified business',
    'cpt.titre': 'My account', 'cpt.type': 'Account type', 'cpt.langue': 'Language', 'cpt.enregistrer': 'Save',
    'cpt.adresses': 'My delivery addresses', 'cpt.adresses.sous': 'Used for your orders and shipping (ManaLog).',
    'cpt.geo': 'Location', 'cpt.geo.sous': 'Only if you allow it: used to show your map. Nothing is stored without your consent.',
    'cpt.geo.on': 'Allow', 'cpt.geo.off': 'Decline',
    'cpt.paiement': 'Payment methods', 'cpt.paiement.sous': 'Your cards are kept by the payment provider, never by ManaHub. Coming soon.',
    'cpt.ok': 'Account saved.', 'cpt.tuto': 'Replay the tour',
    'tour.suivant': 'Next', 'tour.precedent': 'Back', 'tour.passer': 'Skip', 'tour.fin': 'Let’s go!',
    'tour.1.t': 'Welcome to ManaHub', 'tour.1.d': 'The social network of Pacific makers and merchants. Every seller here is verified: registered business, checked bank account.',
    'tour.2.t': 'The feed', 'tour.2.d': 'Scroll through what stores and people from the islands share. “For you” shows the accounts you follow.',
    'tour.3.t': 'Buy with confidence', 'tour.3.d': 'Like something? “Visit the store” takes you straight to the merchant. You pay them directly, no middleman.',
    'tour.4.t': 'Follow, like, reply', 'tour.4.d': 'Follow makers, like their posts and ask them questions in the replies.',
    'tour.5.t': 'Your account', 'tour.5.d': 'In “Account”: your language, delivery addresses and location, only if you allow it.',
    'adr.titre': 'My addresses', 'adr.libelle': 'Address name (e.g. Home)', 'adr.destinataire': 'Recipient',
    'adr.ligne1': 'Address', 'adr.ligne2': 'Apartment, suite (optional)', 'adr.cp': 'Postcode', 'adr.ville': 'City', 'adr.pays': 'Country',
    'adr.ajouter': 'Add address', 'adr.supprimer': 'Delete', 'adr.vide': 'No saved address yet.',
    'adr.ok': 'Address saved.', 'adr.suppr': 'Address deleted.', 'adr.max': 'You can save up to 5 addresses.',
    'adr.incomplete': 'Please fill in recipient, address, city and country.', 'adr.indispo': 'Addresses are coming very soon.',
  },
};

export function t(lang, cle, vars = {}) {
  const s = (D[lang] && D[lang][cle]) ?? D[DEFAUT][cle] ?? cle;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

export function langueDe(request, user) {
  const c = (request.headers.get('cookie') || '').match(/(?:^|;\s*)mh_l=([a-z]{2})/);
  if (c && LANGUES[c[1]]) return c[1];
  if (user?.langue && LANGUES[user.langue]) return user.langue;
  const nav = (request.headers.get('accept-language') || '').toLowerCase().split(',').map((x) => x.trim().slice(0, 2));
  return nav.find((l) => LANGUES[l]) || DEFAUT;
}

export const cookieLangue = (lang, secure) => `mh_l=${lang}; Path=/; SameSite=Lax; Max-Age=31536000${secure ? '; Secure' : ''}`;
