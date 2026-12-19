#!/usr/bin/env bash
# Ebanist — verificări de disponibilitate (D-247). Numai GET, fără secrete, fără efecte secundare:
# funcțiile se recunosc după răspunsul la o metodă greșită (405 + JSON), nu după o cerere reală.
#   BASE       implicit https://ebanist.com
#   SB_URL     implicit adresa Supabase din app/index.html
#   ATTEMPTS   încercări per verificare (implicit 3, la 15 s distanță)
# Scrie rezumatul în $REPORT (implicit uptime-report.txt); ieșire 1 dacă ceva e căzut.
set -uo pipefail
cd "$(dirname "$0")/.."
BASE="${BASE:-https://ebanist.com}"
SB_URL="${SB_URL:-$(grep -o 'https://[a-z0-9]*\.supabase\.co' app/index.html | head -1)}"
SB_KEY="${SB_KEY:-$(grep -o 'sb_publishable_[A-Za-z0-9_-]*' app/index.html | head -1)}"   # cheia PUBLICĂ din client, nu un secret
ATTEMPTS="${ATTEMPTS:-3}"; PAUSE="${PAUSE:-15}"; REPORT="${REPORT:-uptime-report.txt}"
: > "$REPORT"; FAIL=0; BODY="$(mktemp)"; trap 'rm -f "$BODY"' EXIT

# check <nume> <url> <coduri acceptate, separate prin |> [<text care trebuie să apară în corp>] [<antet extra>]
check() {
  local name="$1" url="$2" ok="$3" must="${4:-}" hdr="${5:-}" i code t line
  for i in $(seq 1 "$ATTEMPTS"); do
    if [ -n "$hdr" ]; then out=$(curl -s -m 15 -H "$hdr" -o "$BODY" -w "%{http_code} %{time_total}" "$url" 2>/dev/null)
    else out=$(curl -s -m 15 -o "$BODY" -w "%{http_code} %{time_total}" "$url" 2>/dev/null); fi
    code="${out% *}"; t="${out#* }"
    if [[ "|$ok|" == *"|$code|"* ]] && { [ -z "$must" ] || grep -q -- "$must" "$BODY"; }; then
      printf 'ok     %-18s %s  %ss\n' "$name" "$code" "$t" | tee -a "$REPORT"; return 0
    fi
    line="$code (așteptat $ok${must:+, cu «$must»})"
    [ "$i" -lt "$ATTEMPTS" ] && sleep "$PAUSE"
  done
  printf 'CĂZUT  %-18s %s\n' "$name" "$line" | tee -a "$REPORT"; FAIL=1
}

check site        "$BASE/"                 200 "Ebanist"
check app         "$BASE/app/"             200 "APP_VER"
check sw          "$BASE/sw.js"            200
check api-pro     "$BASE/api/pro"          405 '"method"'
check api-account "$BASE/api/pro-account"  405 '"method"'
check api-ai      "$BASE/api/ai"           405 '"method"'
check api-funnel  "$BASE/api/funnel"       "403|404"
if [ -n "$SB_URL" ] && [ -n "$SB_KEY" ]; then
  check supabase-auth "$SB_URL/auth/v1/health" 200 "" "apikey: $SB_KEY"
  check supabase-db   "$SB_URL/rest/v1/profiles?select=id&limit=1" 200 "\[" "apikey: $SB_KEY"   # anon primește [] (RLS): API-ul și baza răspund, fără date
else
  echo "CĂZUT  supabase           nu găsesc adresa/cheia publică în app/index.html" | tee -a "$REPORT"; FAIL=1
fi

# certificat TLS: alertă cu 14 zile înainte de expirare
host="${BASE#https://}"; host="${host%%/*}"
end=$(echo | openssl s_client -servername "$host" -connect "$host:443" 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)
if [ -n "$end" ]; then
  days=$(( ( $(date -d "$end" +%s) - $(date +%s) ) / 86400 ))
  if [ "$days" -ge 14 ]; then printf 'ok     %-18s expiră în %s zile\n' tls "$days" | tee -a "$REPORT"
  else printf 'CĂZUT  %-18s expiră în %s zile\n' tls "$days" | tee -a "$REPORT"; FAIL=1; fi
else echo "CĂZUT  tls                nu pot citi certificatul lui $host" | tee -a "$REPORT"; FAIL=1; fi
exit "$FAIL"
