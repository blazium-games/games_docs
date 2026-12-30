extends VBoxContainer

const BASE := "http://127.0.0.1:8090"
var http := HTTPRequest.new()
var last_status := 0

func _ready() -> void:
	hide()
	http.timeout = 2.0
	http.max_redirects = 0
	add_child(http)
	var ticket := await test_pass()
	if ticket.is_empty():
		return
	var config := await api("/v1/apps/demo/config")
	if not is_same(config.get("enabled"), true) or not config.get("placements") is Array:
		return
	for slot in config.placements:
		if slot is Dictionary and slot.get("key") == "main_menu":
			if slot.get("formats") is Array and slot.formats.has("text"):
				await preview(ticket)
			return

func test_pass() -> Dictionary:
	var ticket := await api("/api/v1/public/ads/pass", {"app": "demo"})
	if not is_same(ticket.get("allowed"), true) or not is_same(ticket.get("test"), true):
		return {}
	if not text(ticket.get("pass")) or expiry(ticket) <= Time.get_unix_time_from_system():
		return {}
	return ticket

func preview(ticket: Dictionary) -> void:
	var bytes := Crypto.new().generate_random_bytes(16)
	if bytes.size() != 16:
		return
	bytes[6] = (bytes[6] & 15) | 64
	bytes[8] = (bytes[8] & 63) | 128
	var h := bytes.hex_encode()
	var session := "-".join([h.left(8), h.substr(8, 4), h.substr(12, 4), h.substr(16, 4), h.right(12)])
	var request := {
		"app": "demo", "placement": "main_menu", "formats": ["text"],
		"platform": "windows", "language": "en", "session": session,
		"pass": ticket["pass"], "no_ads": false
	}
	var ad := await api("/v1/decide", request)
	if last_status == 403:
		ticket = await test_pass()
		if ticket.is_empty():
			return
		request["pass"] = ticket["pass"]
		ad = await api("/v1/decide", request)
	if not is_same(ad.get("fill"), true) or not is_same(ad.get("test"), true):
		return
	var remaining := minf(expiry(ticket), expiry(ad)) - Time.get_unix_time_from_system()
	if remaining <= 0 or not text(ad.get("delivery")):
		return
	var c: Variant = ad.get("creative")
	if ad.get("label") != "Sponsored" or not c is Dictionary or c.get("format") != "text":
		return
	if not text(c.get("headline")) or not text(c.get("body")):
		return
	var close := Button.new()
	close.text = "Close"
	close.pressed.connect(hide)
	add_child(close)
	for line in [ad.label, c.headline, c.body]:
		var label := Label.new()
		label.text = line
		add_child(label)
	get_tree().create_timer(remaining).timeout.connect(hide)
	show()

func text(value: Variant) -> bool:
	return value is String and not value.strip_edges().is_empty()

func expiry(data: Dictionary) -> int:
	var iso: Variant = data.get("expires_at")
	if not iso is String or iso.length() != 20 or not iso.ends_with("Z"):
		return 0
	var at := Time.get_unix_time_from_datetime_string(iso.left(19))
	return at if Time.get_datetime_string_from_unix_time(at) + "Z" == iso else 0

func api(path: String, body := {}) -> Dictionary:
	last_status = 0
	var method := HTTPClient.METHOD_GET if body.is_empty() else HTTPClient.METHOD_POST
	var payload := "" if body.is_empty() else JSON.stringify(body)
	var headers := PackedStringArray(["Content-Type: application/json"])
	# Only a fictional signed-in user on the local desktop preview.
	if path == "/api/v1/public/ads/pass":
		headers.append("Authorization: Bearer local-preview-account")
	if http.request(BASE + path, headers, method, payload) != OK:
		return {}
	var reply: Array = await http.request_completed
	last_status = reply[1] if reply[0] == HTTPRequest.RESULT_SUCCESS else 0
	if last_status != 200:
		return {}
	var result: Variant = JSON.parse_string(reply[3].get_string_from_utf8())
	return result if result is Dictionary else {}
