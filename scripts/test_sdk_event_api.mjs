import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const specPath = join(root, "static", "schemas", "sdk-event-api-v1.json");
const vectorsPath = join(root, "static", "schemas", "sdk-event-contract-vectors-v1.json");
const docPath = join(root, "docs", "analytics", "sdk-event-api.md");

const spec = JSON.parse(readFileSync(specPath, "utf8"));
const vectors = JSON.parse(readFileSync(vectorsPath, "utf8"));
const docText = readFileSync(docPath, "utf8");

const HEX32 = /^[0-9a-f]{32}$/;
const IDENT = /^[a-z][a-z0-9_.-]{0,63}$/;

function objectDepth(value, depth = 0) {
  if (Array.isArray(value)) {
    return value.reduce((best, item) => Math.max(best, objectDepth(item, depth + 1)), depth + 1);
  }
  if (value && typeof value === "object") {
    return Object.values(value).reduce((best, item) => Math.max(best, objectDepth(item, depth + 1)), depth + 1);
  }
  return depth;
}

test("SDK event API schema defines all 20 canonical calls across all language targets", () => {
  const expectedCalls = [
    "track",
    "level_start",
    "level_complete",
    "level_fail",
    "currency_earned",
    "currency_spent",
    "item_acquired",
    "item_used",
    "purchase",
    "ad",
    "error",
    "screen",
    "set_global_fields",
    "set_player_group",
    "start_session",
    "end_session",
    "set_consent",
    "flush",
    "reset_install_id",
    "delete_my_data",
  ];
  assert.deepEqual(
    spec.calls.map(c => c.canonical),
    expectedCalls,
  );
  const expectedBindings = ["gdscript", "csharp", "c_flat", "cpp", "js_ts", "lua_defold", "unreal"];
  for (const call of spec.calls) {
    for (const lang of expectedBindings) {
      assert.ok(typeof call.bindings[lang] === "string" && call.bindings[lang].length > 0, `${call.canonical} missing ${lang} binding`);
    }
    assert.ok(docText.includes("`" + call.canonical + "`"), `docs missing call ${call.canonical}`);
  }
});

test("built-in events and launch events match platform types, names, and required fields", () => {
  const expectedBuiltIns = [
    "level_start",
    "level_complete",
    "level_fail",
    "currency_earned",
    "currency_spent",
    "item_acquired",
    "item_used",
    "match_start",
    "match_end",
    "tutorial_step",
    "ui_action",
    "purchase",
    "ad_event",
    "error_event",
  ];
  assert.deepEqual(Object.keys(spec.built_in_events), expectedBuiltIns);
  assert.deepEqual(Object.keys(spec.launch_events), [
    "session_start",
    "boot_ok",
    "first_input",
    "session_end",
    "quit",
    "crash",
  ]);
  const allowedTypes = new Set(spec.field_types);
  for (const [name, def] of Object.entries(spec.built_in_events)) {
    assert.match(name, IDENT, `invalid built-in event name ${name}`);
    assert.ok(docText.includes("`" + name + "`"), `docs missing built-in event ${name}`);
    for (const group of [def.required, def.optional]) {
      for (const [fieldName, fieldDef] of Object.entries(group)) {
        assert.match(fieldName, IDENT, `${name}: invalid field name ${fieldName}`);
        assert.ok(allowedTypes.has(fieldDef.type), `${name}.${fieldName}: unknown type ${fieldDef.type}`);
      }
    }
  }
  assert.equal(spec.built_in_events.currency_earned.required.amount.exclusive_min, 0);
  assert.equal(spec.built_in_events.currency_spent.required.amount.exclusive_min, 0);
  assert.equal(spec.built_in_events.purchase.required.amount.type, "currency_cents");
  assert.equal(spec.built_in_events.purchase.required.currency.pattern, "^[A-Z]{3}$");
});

test("limits, consent categories, envelope fields, and forbidden identifiers match platform contract", () => {
  assert.equal(spec.limits.max_batch_events, 100);
  assert.equal(spec.limits.sdk_max_request_bytes, 262144);
  assert.equal(spec.limits.service_max_unpacked_body_bytes, 524288);
  assert.equal(spec.limits.max_event_bytes, 4096);
  assert.equal(spec.limits.max_fields_per_event, 32);
  assert.equal(spec.limits.max_object_depth, 2);
  assert.equal(spec.limits.max_queue_bytes, 5242880);
  assert.equal(spec.limits.max_queue_age_days, 7);
  assert.equal(spec.limits.flush_interval_seconds, 30);
  assert.equal(spec.limits.flush_event_threshold, 50);
  assert.equal(spec.limits.session_pause_timeout_seconds, 1800);

  assert.deepEqual(
    spec.consent.categories.map(c => c.name),
    ["crashes", "errors", "performance", "usage"],
  );
  const envelopeNames = new Set(spec.envelope_fields.map(f => f.name));
  for (const required of [
    "event",
    "event_id",
    "session_id",
    "client_time",
    "anonymous",
    "install_id",
    "app_version",
    "build_id",
    "platform",
    "os_version",
    "sdk_name",
    "sdk_version",
    "engine_version",
    "language",
    "config_version",
    "experiment_version",
  ]) {
    assert.ok(envelopeNames.has(required), `envelope missing ${required}`);
    assert.ok(docText.includes("`" + required + "`"), `docs missing envelope field ${required}`);
  }
  assert.ok(spec.forbidden_identifiers.includes("device_serial"));
  assert.ok(spec.forbidden_identifiers.includes("advertising_id"));
});

test("a batch from a wrong clock carries sent_at from the same clock", () => {
  assert.deepEqual(spec.batch_fields.map(f => [f.name, f.required]), [["partial", true], ["sent_at", false]]);
  assert.ok(docText.includes("`sent_at`"), "docs missing the batch field sent_at");
  const { preconditions, expected_request } = vectors.cases.find(c => c.id === "wrong_clock_batch_carries_sent_at");
  const { sent_at, events } = expected_request.body;
  assert.equal(sent_at, preconditions.device_time);
  const shift = preconditions.service_time - sent_at;
  assert.ok(Math.abs(shift) > spec.limits.client_time_max_future_seconds);
  for (const ev of events) {
    assert.ok(ev.client_time > preconditions.service_time + spec.limits.client_time_max_future_seconds, "refused without the correction");
    assert.ok(ev.client_time + shift <= preconditions.service_time, "accepted with it");
  }
});

test("contract test vectors cover all required scenarios and satisfy wire invariants", () => {
  assert.equal(vectors.schema_version, spec.schema_version);
  assert.equal(vectors.spec, spec.id);
  assert.ok(Array.isArray(vectors.cases) && vectors.cases.length >= 14);

  const ids = new Set();
  const categories = new Set();
  for (const tc of vectors.cases) {
    assert.ok(!ids.has(tc.id), `duplicate contract test vector id ${tc.id}`);
    ids.add(tc.id);
    categories.add(tc.category);

    const req = tc.expected_request;
    if (!req) continue;
    assert.equal(req.method, "POST", `${tc.id}: expected POST`);
    assert.equal(req.path, "/api/v1/public/events", `${tc.id}: unexpected path`);
    assert.ok(req.headers["X-App-Id"], `${tc.id}: missing X-App-Id`);
    assert.ok(req.headers["X-Build-Id"], `${tc.id}: missing X-Build-Id`);

    const body = req.body ?? req.unpacked_body;
    if (!body) continue;
    assert.equal(body.partial, true, `${tc.id}: partial must be true`);
    assert.ok(Array.isArray(body.events) && body.events.length >= 1 && body.events.length <= spec.limits.max_batch_events, `${tc.id}: invalid events array`);

    const serializedBatch = Buffer.byteLength(JSON.stringify(body), "utf8");
    assert.ok(serializedBatch <= spec.limits.sdk_max_request_bytes, `${tc.id}: batch exceeds 256 KiB`);

    for (const ev of body.events) {
      assert.match(ev.event_id, HEX32, `${tc.id}: invalid event_id`);
      assert.match(ev.session_id, HEX32, `${tc.id}: invalid session_id`);
      assert.notEqual(ev.event_id, ev.session_id, `${tc.id}: event_id must differ from session_id`);
      if (ev.install_id) {
        assert.match(ev.install_id, HEX32, `${tc.id}: invalid install_id`);
        assert.notEqual(ev.install_id, ev.session_id, `${tc.id}: session_id must differ from install_id`);
        assert.notEqual(ev.install_id, ev.event_id, `${tc.id}: event_id must differ from install_id`);
      }
      assert.equal(typeof ev.anonymous, "boolean", `${tc.id}: anonymous must be boolean`);
      assert.ok(Number.isInteger(ev.client_time), `${tc.id}: client_time must be an integer`);
      assert.ok(Object.keys(ev).length <= spec.limits.max_fields_per_event, `${tc.id}: event has more than 32 fields`);
      assert.ok(objectDepth(ev) <= spec.limits.max_object_depth, `${tc.id}: event nesting depth exceeds 2`);
      assert.ok(Buffer.byteLength(JSON.stringify(ev), "utf8") <= spec.limits.max_event_bytes, `${tc.id}: event fixture exceeds 4 KiB`);
    }
  }

  for (const requiredCategory of ["typed_events", "encoding", "limits", "validation", "delivery", "retry", "consent", "origin", "sessions", "compression"]) {
    assert.ok(categories.has(requiredCategory), `missing contract vector category ${requiredCategory}`);
  }
  assert.ok(ids.has("unicode_other_alphabets_and_quotes"));
  assert.ok(ids.has("decoded_nul_byte_rejected"));
  assert.ok(ids.has("oversized_event_over_4kib_rejected_per_row"));
  assert.ok(ids.has("http_429_respects_retry_after"));
  assert.ok(ids.has("http_500_keeps_queue_and_backs_off"));
  assert.ok(ids.has("http_403_unknown_build_pauses_retries"));
  assert.ok(ids.has("no_consent_writes_nothing_and_sends_nothing"));
  assert.ok(ids.has("declining_consent_clears_queue_and_deletes_install_id"));
});

test("docs page stays public-safe and exposes required SDK anchor sections", () => {
  assert.doesNotMatch(docText, /#\d{3,4}\b/, "public doc must not expose internal ticket numbers");
  assert.doesNotMatch(docText, /\bGameAnalytics\b/i, "public doc must not compare against third-party vendors");
  for (const heading of [
    "### Blazium Engine",
    "### Godot plugin",
    "### Native SDK, Unity, and Unreal",
    "### Web SDK, Phaser, and Defold",
    "## Shared contract tests",
  ]) {
    assert.ok(docText.includes(heading), `docs missing heading ${heading}`);
  }
  for (const marker of ["`editor`", "`debug_build`", "`editor_test`", "`partial: true`", "`Retry-After`", "`Content-Encoding: gzip`"]) {
    assert.ok(docText.includes(marker), `docs missing ${marker}`);
  }
});
