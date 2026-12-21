#!/usr/bin/env bash
# Test de bout en bout en local : BASE=http://localhost:8810 bash test/smoke.sh  (DEV_LOGIN=1 dans l'env test)
BASE=${BASE:-http://localhost:8810}; R=$RANDOM$RANDOM
TMP=$(mktemp -d); OK=0; KO=0
check(){ if eval "$2" >/dev/null 2>&1; then echo "  ✓ $1"; OK=$((OK+1)); else echo "  ✗ $1"; KO=$((KO+1)); fi; }
loc(){ curl -s -o /dev/null -w '%{redirect_url}' "$@"; }
code(){ curl -s -o /dev/null -w '%{http_code}' "$@"; }
H=(-H "Origin: $BASE")
inscrire(){ # $1 jar, $2 email, $3 pseudo, extra query
  curl -s -o /dev/null -c "$1" "$BASE/auth/dev?email=$2&nom=Test%20$3$4"
  curl -s -o /dev/null -b "$1" -c "$1" "${H[@]}" -d "nom=Test $3" -d "pseudo=$3" -d "ile=Tahiti" -d majeur=1 -d charte=1 "$BASE/bienvenue"; }
PNG="$TMP/p.png"; printf '\x89PNG\r\n\x1a\n\0\0\0\rIHDR\0\0\0\x01\0\0\0\x01\x08\x06\0\0\0\x1f\x15\xc4\x89\0\0\0\rIDATx\x9cc\xf8\x0f\0\0\x01\x01\0\x05\x18\xd8N\0\0\0\0IEND\xaeB`\x82' > "$PNG"

echo "1. Connexion"
check "sans session → connexion" '[[ "$(loc $BASE/)" == */connexion ]]'
check "page de connexion : ManaShop + Google + 18 ans" 'curl -s $BASE/connexion | grep -q "ma boutique ManaShop" && curl -s $BASE/connexion | grep -q "18 ans ou plus"'
J1=$TMP/j1; curl -s -o /dev/null -c "$J1" "$BASE/auth/dev?email=a$R@test.pf&nom=Aline"
check "inscription : cases obligatoires" '[[ "$(loc -b $J1 "${H[@]}" -d pseudo=a$R -d ile=Tahiti $BASE/bienvenue)" == *err=* ]]'
check "inscription : pseudo invalide refusé" '[[ "$(loc -b $J1 "${H[@]}" -d pseudo=A -d majeur=1 -d charte=1 $BASE/bienvenue)" == *err=* ]]'
inscrire "$J1" "a$R@test.pf" "a$R"
check "compte créé, fil accessible" '[ "$(code -b $J1 $BASE/)" = 200 ]'
J2=$TMP/j2; inscrire "$J2" "b$R@test.pf" "b$R" "&verifie=1&boutique=https://manashop.app/b/demo"
check "pseudo déjà pris refusé" 'J3=$TMP/j3; curl -s -o /dev/null -c $J3 "$BASE/auth/dev?email=c$R@test.pf"; [[ "$(loc -b $J3 "${H[@]}" -d pseudo=a$R -d majeur=1 -d charte=1 $BASE/bienvenue)" == *err=* ]]'
check "envoi depuis un autre site refusé" '[ "$(code -b $J1 -H "Origin: https://evil.example" -d texte=x $BASE/publier)" = 403 ]'
check "jeton ManaShop falsifié refusé" '[[ "$(loc "$BASE/auth/manashop?t=abc.def")" == *err=* ]]'

TK=$(node test/jeton.mjs dev-sso-local "m$R@test.pf")
check "jeton ManaShop valide → création du compte" '[[ "$(loc "$BASE/auth/manashop?t=$TK")" == */bienvenue ]]'

echo "2. Publier"
curl -s -o /dev/null -b "$J2" "${H[@]}" -F "texte=Nouvelle crème au monoï $R" -F "ile=Tahiti" -F "photos=@$PNG;type=image/png" "$BASE/publier"
check "publication avec photo dans le fil Tahiti" 'curl -s -b $J1 "$BASE/?f=ile" | grep -q "crème au monoï $R"'
check "badge patenté vérifié + lien boutique" 'S=$(curl -s -b $J1 "$BASE/?f=ile"); echo "$S" | grep -q "Patenté vérifié" && echo "$S" | grep -q "manashop.app/b/demo"'
IMG=$(curl -s -b "$J1" "$BASE/?f=ile" | grep -o '/media/[a-f0-9]*/[a-f0-9]*\.png' | head -1)
check "photo servie depuis R2" '[ "$(code $BASE$IMG)" = 200 ]'
check "fichier non image refusé" '[[ "$(loc -b $J2 "${H[@]}" -F texte=x -F "photos=@$PNG;type=text/html" $BASE/publier)" == *err=* ]]'
curl -s -o /dev/null -b "$J1" "${H[@]}" --form-string "texte=<script>alert(1)</script>" -F ile=Moorea "$BASE/publier"
check "XSS neutralisé" 'S=$(curl -s -b $J1 "$BASE/?f=fenua"); echo "$S" | grep -q "&lt;script&gt;" && ! echo "$S" | grep -q "<script>alert"'
check "fil île : le post de Moorea n'apparaît pas à Tahiti" '! curl -s -b $J1 "$BASE/?f=ile" | grep -q "&lt;script&gt;"'
check "fil Pour moi vide avant abonnement" '! curl -s -b $J1 "$BASE/?f=moi" | grep -q "crème au monoï $R"'
curl -s -o /dev/null -b "$J1" "${H[@]}" -X POST "$BASE/u/b$R/suivre"
check "abonnement : le post arrive dans Pour moi" 'curl -s -b $J1 "$BASE/?f=moi" | grep -q "crème au monoï $R"'

echo "3. Réagir"
PID=$(curl -s -b "$J1" "$BASE/?f=ile" | grep -o 'id="p-[a-f0-9]*"' | head -1 | grep -o '[a-f0-9]\{32\}')
curl -s -o /dev/null -b "$J1" "${H[@]}" -X POST "$BASE/p/$PID/aime"
check "j'aime compté" 'curl -s -b $J1 "$BASE/p/$PID" | grep -q "♥ 1"'
curl -s -o /dev/null -b "$J1" "${H[@]}" -X POST "$BASE/p/$PID/aime"
check "j'aime retiré au 2e clic" 'curl -s -b $J1 "$BASE/p/$PID" | grep -q "♡ 0"'
curl -s -o /dev/null -b "$J1" "${H[@]}" -d "texte=Elle sent bon ! $R" "$BASE/p/$PID/repondre"
check "réponse affichée et comptée" 'S=$(curl -s -b $J1 "$BASE/p/$PID"); echo "$S" | grep -q "Elle sent bon ! $R" && echo "$S" | grep -q "💬 1"'
check "un autre ne peut pas supprimer" 'curl -s -o /dev/null -b $J1 "${H[@]}" -X POST $BASE/p/$PID/supprimer; [ "$(code -b $J1 $BASE/p/$PID)" = 200 ]'

echo "4. Signaler et modérer"
curl -s -o /dev/null -b "$J1" "${H[@]}" -d "motif=Arnaque" "$BASE/p/$PID/signaler"
check "modération interdite aux non-admins" '[[ "$(loc -b $J1 $BASE/admin)" == "$BASE/" ]]'
JA=$TMP/ja; inscrire "$JA" "admin@test.pf" "adm$R"
check "signalement visible en modération" 'curl -s -b $JA $BASE/admin | grep -q "Arnaque"'
curl -s -o /dev/null -b "$JA" "${H[@]}" -X POST "$BASE/p/$PID/masquer"
check "post masqué : retiré du fil" '! curl -s -b $J1 "$BASE/?f=ile" | grep -q "crème au monoï $R"'
curl -s -o /dev/null -b "$JA" "${H[@]}" -d action=info -d "texte=Coupure d'eau test $R" -d ile= -d jours=1 "$BASE/admin"
check "info officielle épinglée" 'curl -s -b $J1 "$BASE/" | grep -q "Coupure d&#39;eau test $R"'

echo "5. Compte"
check "recherche par pseudo" 'curl -s -b $J1 "$BASE/chercher?q=b$R" | grep -q "@b$R"'
curl -s -o /dev/null -b "$J1" "${H[@]}" -X POST "$BASE/moi/supprimer"
check "suppression du compte" '[[ "$(loc -b $J1 $BASE/)" == */connexion ]] && [ "$(code -b $J2 $BASE/u/a$R)" = 404 ]'

echo; 
echo "6. Acheteurs, langues, adresses"
JA=$TMP/ja; curl -s -o /dev/null -c "$JA" -H "Accept-Language: en-US" "$BASE/auth/dev?email=x$R@test.com&nom=Emma"
check "inscription en anglais pour un navigateur anglais" 'curl -s -b $JA -H "Accept-Language: en-US" $BASE/bienvenue | grep -q "Create my account"'
curl -s -o /dev/null -b "$JA" -c "$JA" "${H[@]}" -H "Accept-Language: en-US" -d "nom=Emma" -d "pseudo=x$R" -d "ile=Hors Polynésie" -d type_compte=partenaire -d majeur=1 -d charte=1 "$BASE/bienvenue"
check "acheteur hors Polynésie : fil en anglais, onglet Fenua" 'S=$(curl -s -b $JA -H "Accept-Language: en-US" $BASE/); echo "$S" | grep -q "Makers of the Pacific" && echo "$S" | grep -q "All islands"'
check "type partenaire enregistré" 'curl -s -b $JA $BASE/compte | grep -q "value=\"partenaire\" checked"'
curl -s -o /dev/null -b "$JA" -c "$JA" "${H[@]}" -d type_compte=acheteur -d langue=fr -d geoloc=1 "$BASE/compte"
check "réglage langue FR prioritaire sur le navigateur" 'curl -s -b $JA -H "Accept-Language: en-US" $BASE/ | grep -q "Les créateurs du Pacifique"'
check "adresse incomplète refusée" '[[ "$(loc -b $JA "${H[@]}" -d destinataire=Emma $BASE/compte/adresses)" == *err=* ]]'
curl -s -o /dev/null -b "$JA" "${H[@]}" -d libelle=Maison -d destinataire="Emma D" -d ligne1="12 rue des Lilas $R" -d cp=69001 -d ville=Lyon -d pays=France "$BASE/compte/adresses"
check "adresse enregistrée dans la base privée" 'curl -s -b $JA $BASE/compte/adresses | grep -q "12 rue des Lilas $R"'
check "adresses invisibles d'un autre compte" '! curl -s -b $J1 $BASE/compte/adresses | grep -q "rue des Lilas $R"'
AID=$(curl -s -b "$JA" "$BASE/compte/adresses" | grep -o '/compte/adresses/[a-f0-9]\{32\}/supprimer' | head -1)
curl -s -o /dev/null -b "$J1" "${H[@]}" -X POST "$BASE$AID"
check "un autre compte ne peut pas supprimer l'adresse" 'curl -s -b $JA $BASE/compte/adresses | grep -q "rue des Lilas $R"'
curl -s -o /dev/null -b "$JA" "${H[@]}" -X POST "$BASE$AID"
check "suppression de l'adresse" '! curl -s -b $JA $BASE/compte/adresses | grep -q "rue des Lilas $R"'
check "page de connexion en anglais" 'curl -s -H "Accept-Language: en" $BASE/connexion | grep -q "Continue with Google"'
echo "Résultat : $OK réussis, $KO échoués"; rm -rf "$TMP"; [ $KO = 0 ]
