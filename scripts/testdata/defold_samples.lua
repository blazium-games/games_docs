-- Defold's real binding registry is passed on the command line. Keep a trace
-- so a guard around a misspelled function cannot silently skip a sample.
local calls = {}
local fields = {
    configure_analytics = {app_id="string", build_id="string", require_consent="boolean"},
    level_complete = {level="string", score="number", seconds="number"},
    currency_earned = {currency="string", amount="number", balance="number"},
    report_bug = {message="string", log="string", build_id="string", screenshot_path="string"}
}
blazium = {games={}}
for i=3,#arg do
    local name = arg[i]
    blazium.games[name] = function(...)
        table.insert(calls, name)
        local value = ...
        if name == "bug_report_result" then
            assert(select("#", ...) == 0, name)
        elseif name == "set_consent" then
            assert(select("#", ...) == 1 and value == player_accepted_analytics, name)
        else
            local expected = assert(fields[name], "add a parameter check for " .. name)
            assert(select("#", ...) == 1 and type(value) == "table", name)
            for k,v in pairs(value) do assert(expected[k] == type(v), name .. "." .. k) end
            for k,t in pairs(expected) do assert(type(value[k]) == t, name .. "." .. k) end
        end
    end
end
local sample = assert(loadfile(arg[1]))
local function run(choice, expected)
    calls = {}
    player_accepted_analytics = choice
    sample()
    if arg[2] == "init" then init({}) end
    assert(table.concat(calls, ",") == expected, "unexpected calls: " .. table.concat(calls, ","))
end
if arg[2] == "analytics" then
    run(nil, "configure_analytics")
    run(false, "configure_analytics,set_consent")
    run(true, "configure_analytics,set_consent,level_complete,currency_earned")
elseif arg[2] == "init" then
    run(nil, "")
else
    message, log, build_id, screenshot_path = "text", "log", "build", "shot.png"
    run(nil, arg[2])
end
