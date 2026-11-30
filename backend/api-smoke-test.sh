#!/bin/zsh
# End-to-end API smoke test for the Cinema backend.
B=${1:-http://localhost:8081/api}
J='Content-Type: application/json'
pass=0; fail=0
ok() { echo "PASS  $1"; pass=$((pass+1)); }
ko() { echo "FAIL  $1 -> $2"; fail=$((fail+1)); }
code() { curl -s -o /tmp/cin_body.json -w "%{http_code}" "$@"; }
jq_() { python3 -c "import json,sys;d=json.load(open('/tmp/cin_body.json'));print(eval(sys.argv[1]))" "$1"; }

# Public catalog
[[ $(code $B/movies) == 200 ]] && ok "GET /movies ($(jq_ 'len(d["data"])') movies)" || ko "GET /movies" "$(cat /tmp/cin_body.json)"
[[ $(code "$B/movies?search=inside") == 200 && $(jq_ 'len(d["data"])') -ge 1 ]] && ok "search movies by title" || ko "search" ""
[[ $(code $B/movies/now-showing) == 200 ]] && ok "GET /movies/now-showing" || ko "now-showing" ""
[[ $(code $B/movies/upcoming) == 200 ]] && ok "GET /movies/upcoming" || ko "upcoming" ""
[[ $(code $B/cinemas) == 200 ]] && ok "GET /cinemas" || ko "cinemas" ""
[[ $(code $B/snacks) == 200 ]] && SNACK=$(jq_ 'd["data"][0]["id"]') && ok "GET /snacks" || ko "snacks" ""
[[ $(code $B/movies/999999) == 404 ]] && ok "404 for missing movie" || ko "404" ""

# Register / login
EMAIL="test$(date +%s)@mail.com"
[[ $(code -X POST $B/auth/register -H "$J" -d "{\"name\":\"Tester\",\"email\":\"$EMAIL\",\"password\":\"secret123\"}") == 201 ]] \
  && [[ $(jq_ 'd["data"]["user"]["role"]') == USER ]] && ok "register -> 201, role USER" || ko "register" "$(cat /tmp/cin_body.json)"
[[ $(code -X POST $B/auth/register -H "$J" -d "{\"name\":\"T\",\"email\":\"$EMAIL\",\"password\":\"secret123\"}") == 409 ]] && ok "duplicate email -> 409" || ko "dup email" ""
[[ $(code -X POST $B/auth/register -H "$J" -d '{"name":"T","email":"bad","password":"secret123"}') == 400 ]] && ok "invalid email -> 400" || ko "bad email" ""
[[ $(code -X POST $B/auth/login -H "$J" -d "{\"email\":\"$EMAIL\",\"password\":\"wrong\"}") == 401 ]] && ok "wrong password -> 401" || ko "wrong pw" ""
code -X POST $B/auth/login -H "$J" -d "{\"email\":\"$EMAIL\",\"password\":\"secret123\"}" >/dev/null
UT=$(jq_ 'd["data"]["token"]'); [[ -n $UT ]] && ok "login returns token" || ko "login" ""
U=(-H "X-Session-Token: $UT")
[[ $(code $B/users/me "${U[@]}") == 200 ]] && ok "GET /users/me" || ko "me" ""
[[ $(code $B/users/me) == 401 ]] && ok "no token -> 401" || ko "no token" ""
[[ $(code -X PUT $B/users/me "${U[@]}" -H "$J" -d "{\"name\":\"Tester Two\",\"email\":\"$EMAIL\"}") == 200 ]] && ok "PUT /users/me" || ko "update me" ""
[[ $(code $B/admin/dashboard "${U[@]}") == 403 ]] && ok "USER on admin API -> 403" || ko "role check" ""

# Showtime + seats
code $B/showtimes >/dev/null
ST=$(jq_ 'next(s["id"] for s in d["data"] if s["hallType"]=="3D")')
code $B/showtimes/$ST/seats >/dev/null
SEATS=$(jq_ '",".join([str(s["seatId"]) for s in d["data"] if s["available"]][:3])')
S1=${SEATS%%,*}
[[ -n $SEATS ]] && ok "GET /showtimes/$ST/seats (3D hall)" || ko "seats" ""

# Booking: 3 seats in 3D ($7) + 2 snacks; frontend price ignored
[[ $(code -X POST $B/bookings "${U[@]}" -H "$J" -d "{\"showtimeId\":$ST,\"ticketQuantity\":3,\"seatIds\":[$SEATS],\"snacks\":[{\"snackItemId\":$SNACK,\"quantity\":2}],\"paymentMethod\":\"CASH\",\"total\":1}") == 201 ]] \
  && ok "create booking -> 201" || ko "booking" "$(cat /tmp/cin_body.json)"
BK=$(jq_ 'd["data"]["id"]'); TT=$(jq_ 'd["data"]["ticketTotal"]'); PS=$(jq_ 'd["data"]["payment"]["status"]')
[[ $TT == 21.0 || $TT == 21.00 ]] && ok "backend ticket total = 21.00 (3 × \$7)" || ko "ticket total" "$TT"
[[ $PS == PENDING ]] && ok "CASH payment starts PENDING" || ko "payment status" "$PS"
[[ $(code -X POST $B/bookings "${U[@]}" -H "$J" -d "{\"showtimeId\":$ST,\"seatIds\":[$S1],\"paymentMethod\":\"CARD\"}") == 409 ]] && ok "double-booking same seat -> 409" || ko "double booking" "$(cat /tmp/cin_body.json)"
[[ $(code -X POST $B/bookings "${U[@]}" -H "$J" -d "{\"showtimeId\":$ST,\"ticketQuantity\":5,\"seatIds\":[$S1],\"paymentMethod\":\"CARD\"}") == 400 ]] && ok "seat count ≠ ticket qty -> 400" || ko "qty mismatch" ""
[[ $(code $B/bookings/my-bookings "${U[@]}") == 200 && $(jq_ 'len(d["data"])') -ge 1 ]] && ok "GET /bookings/my-bookings" || ko "my bookings" ""

# Payment
PAY=$(code $B/bookings/$BK "${U[@]}" >/dev/null; jq_ 'd["data"]["payment"]["id"]')
[[ $(code -X POST $B/payments "${U[@]}" -H "$J" -d "{\"bookingId\":$BK}") == 200 && $(jq_ 'd["data"]["status"]') == PAID ]] && ok "POST /payments -> PAID" || ko "pay" "$(cat /tmp/cin_body.json)"
[[ $(code -X POST $B/payments "${U[@]}" -H "$J" -d "{\"bookingId\":$BK}") == 409 ]] && ok "duplicate payment -> 409" || ko "dup pay" ""

# Admin
code -X POST $B/auth/login -H "$J" -d '{"email":"admin@cinema.com","password":"Admin123!"}' >/dev/null
AT=$(jq_ 'd["data"]["token"]'); A=(-H "X-Session-Token: $AT")
[[ $(jq_ 'd["data"]["user"]["role"]') == ADMIN ]] && ok "admin login (role ADMIN)" || ko "admin login" ""
[[ $(code $B/admin/dashboard "${A[@]}") == 200 ]] && ok "dashboard: revenue=$(jq_ 'd["data"]["totalRevenue"]') bookings=$(jq_ 'd["data"]["totalBookings"]')" || ko "dashboard" ""
[[ $(code $B/admin/dashboard/revenue "${A[@]}") == 200 ]] && ok "revenue report (daily/monthly/yearly)" || ko "revenue" ""
[[ $(code $B/admin/payments "${A[@]}") == 200 ]] && ok "GET /admin/payments" || ko "payments" ""
MOVIE=$(code $B/movies >/dev/null; jq_ 'd["data"][0]["id"]')
code $B/showtimes/$ST >/dev/null; HALL=$(jq_ 'd["data"]["hallId"]'); SD=$(jq_ 'd["data"]["showDate"]'); STT=$(jq_ 'd["data"]["startTime"]')
[[ $(code -X POST $B/admin/showtimes "${A[@]}" -H "$J" -d "{\"movieId\":$MOVIE,\"hallId\":$HALL,\"showDate\":\"$SD\",\"startTime\":\"$STT\"}") == 409 ]] && ok "overlapping showtime -> 409" || ko "overlap" "$(cat /tmp/cin_body.json)"
[[ $(code -X POST $B/admin/movies "${A[@]}" -H "$J" -d '{"title":"Test Movie","durationMin":-5}') == 400 ]] && ok "negative duration -> 400" || ko "validation" ""
[[ $(code -X POST $B/admin/movies "${A[@]}" -H "$J" -d '{"title":"API Test Movie","durationMin":95,"status":"UPCOMING"}') == 201 ]] && NEWM=$(jq_ 'd["data"]["id"]') && ok "admin create movie -> 201" || ko "create movie" ""
[[ $(code -X DELETE $B/admin/movies/$NEWM "${A[@]}") == 200 ]] && ok "admin delete unused movie" || ko "delete movie" ""

# Cancel -> seats released, payment refunded
[[ $(code -X PATCH $B/bookings/$BK/cancel "${U[@]}") == 200 && $(jq_ 'd["data"]["payment"]["status"]') == REFUNDED ]] && ok "cancel -> payment REFUNDED" || ko "cancel" "$(cat /tmp/cin_body.json)"
code $B/showtimes/$ST/seats >/dev/null
[[ $(jq_ "next(s['available'] for s in d['data'] if s['seatId']==$S1)") == True ]] && ok "cancelled seats released" || ko "release" ""
[[ $(code -X PATCH $B/bookings/$BK/cancel "${U[@]}") == 409 ]] && ok "cancel twice -> 409" || ko "cancel twice" ""
[[ $(code $B/admin/logs "${A[@]}") == 200 && $(jq_ 'len(d["data"])') -ge 1 ]] && ok "admin logs recorded ($(jq_ 'len(d["data"])'))" || ko "logs" ""

# Suspend user -> cannot log in
UID_=$(code $B/users/me "${U[@]}" >/dev/null; jq_ 'd["data"]["id"]')
[[ $(code -X PATCH $B/admin/users/$UID_/status "${A[@]}" -H "$J" -d '{"status":"SUSPENDED"}') == 200 ]] && ok "admin suspend user" || ko "suspend" ""
[[ $(code -X POST $B/auth/login -H "$J" -d "{\"email\":\"$EMAIL\",\"password\":\"secret123\"}") == 403 ]] && ok "suspended login -> 403" || ko "suspended login" ""
[[ $(code -X POST $B/auth/logout "${A[@]}") == 200 ]] && ok "logout" || ko "logout" ""

echo "----"; echo "$pass passed, $fail failed"
