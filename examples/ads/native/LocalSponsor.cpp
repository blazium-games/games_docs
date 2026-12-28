// A Windows desktop loopback fixture, built separately from the Unreal module.
#include "LocalSponsor.h"
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <windows.h>
#include <objbase.h>
#include <roapi.h>
#include <winhttp.h>
#ifdef GetObject
#undef GetObject
#endif
#include <winrt/Windows.Foundation.h>
#include <winrt/Windows.Foundation.Collections.h>
#include <winrt/Windows.Data.Json.h>
#include <algorithm>
#include <ctime>
#include <cwchar>
#include <cwctype>
#include <iomanip>
#include <memory>
#include <sstream>
#include <string>
#ifdef ADS_LOCAL_CHECK
#include <iostream>
#endif

namespace
{
using namespace winrt::Windows::Data::Json;
using Handle = std::unique_ptr<void, decltype(&WinHttpCloseHandle)>;
struct PassRefused {};

void Require(bool ok)
{
    if (!ok) throw winrt::hresult_error(E_FAIL);
}

JsonObject Read(HINTERNET connection, const wchar_t* path, std::string body = {})
{
    Handle request(WinHttpOpenRequest(connection, body.empty() ? L"GET" : L"POST",
        path, nullptr, WINHTTP_NO_REFERER, WINHTTP_DEFAULT_ACCEPT_TYPES, 0), WinHttpCloseHandle);
    DWORD disabled = WINHTTP_DISABLE_REDIRECTS | WINHTTP_DISABLE_COOKIES | WINHTTP_DISABLE_AUTHENTICATION;
    Require(request && WinHttpSetOption(request.get(), WINHTTP_OPTION_DISABLE_FEATURE,
        &disabled, sizeof(disabled)));
    const auto length = static_cast<DWORD>(body.size());
    // This marker represents a signed-in desktop player on loopback only.
    const wchar_t* headers = std::wcscmp(path, L"/api/v1/public/ads/pass") == 0
        ? L"Content-Type: application/json\r\nAuthorization: Bearer local-preview-account\r\n"
        : L"Content-Type: application/json\r\n";
    Require(WinHttpSendRequest(request.get(), headers, -1L,
        length ? body.data() : nullptr, length, length, 0) && WinHttpReceiveResponse(request.get(), nullptr));
    DWORD status = 0, size = sizeof(status);
    Require(WinHttpQueryHeaders(request.get(), WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
        nullptr, &status, &size, nullptr));
    if (status == 403 && std::wcscmp(path, L"/v1/decide") == 0) throw PassRefused{};
    Require(status == 200);
    std::string json;
    for (;;)
    {
        char chunk[1024];
        DWORD n = 0;
        Require(WinHttpReadData(request.get(), chunk, sizeof(chunk), &n) && json.size() + n <= 16384);
        if (!n) break;
        json.append(chunk, n);
    }
    return JsonObject::Parse(winrt::to_hstring(json));
}

long long Expiry(const JsonObject& reply)
{
    auto value = reply.GetNamedString(L"expires_at");
    Require(value.size() == 20);
    std::tm utc{};
    std::wistringstream input(value.c_str());
    constexpr auto pattern = L"%Y-%m-%dT%H:%M:%SZ";
    Require(bool(input >> std::get_time(&utc, pattern)));
    auto seconds = _mkgmtime64(&utc);
    wchar_t canonical[21]{};
    Require(seconds > std::time(nullptr) && std::wcsftime(canonical, 21, pattern, &utc) == 20 &&
        value == canonical);
    return seconds;
}

void CheckText(const winrt::hstring& in, size_t limit)
{
    Require(in.size() <= limit && std::any_of(in.begin(), in.end(), [](wchar_t c){ return !std::iswspace(c); }));
    Require(std::none_of(in.begin(), in.end(), [](wchar_t c){ return std::iswcntrl(c); }));
}

struct TestPass
{
    winrt::hstring Token;
    long long Until;
};

TestPass RequestPass(HINTERNET connection)
{
    auto pass = Read(connection, L"/api/v1/public/ads/pass", R"({"app":"demo"})");
    Require(pass.GetNamedBoolean(L"allowed") && pass.GetNamedBoolean(L"test"));
    auto token = pass.GetNamedString(L"pass");
    CheckText(token, 1024);
    return {token, Expiry(pass)};
}

template<size_t N>
void CopyText(wchar_t (&out)[N], const winrt::hstring& in)
{
    CheckText(in, N - 1);
    std::copy(in.begin(), in.end(), out);
    out[in.size()] = L'\0';
}
}

extern "C" bool PreviewLocalSponsor(LocalSponsorText* card) noexcept
{
    if (!card) return false;
    *card = {};
    if (FAILED(RoInitialize(RO_INIT_MULTITHREADED))) return false;
    struct Apartment { ~Apartment() { RoUninitialize(); } } apartment;
    try
    {
        Handle session(WinHttpOpen(L"LocalPreview", WINHTTP_ACCESS_TYPE_NO_PROXY,
            nullptr, nullptr, 0), WinHttpCloseHandle);
        Require(session && WinHttpSetTimeouts(session.get(), 2000, 2000, 2000, 2000));
        Handle connection(WinHttpConnect(session.get(), L"127.0.0.1", 8090, 0), WinHttpCloseHandle);
        Require(connection != nullptr);

        auto pass = RequestPass(connection.get());
        auto config = Read(connection.get(), L"/v1/apps/demo/config");
        Require(config.GetNamedBoolean(L"enabled"));
        bool enabled = false;
        for (auto const& entry : config.GetNamedArray(L"placements"))
        {
            auto placement = entry.GetObject();
            if (placement.GetNamedString(L"key") == L"main_menu")
                for (auto const& format : placement.GetNamedArray(L"formats"))
                    if (format.GetString() == L"text") enabled = true;
        }
        Require(enabled && std::time(nullptr) < pass.Until);

        GUID id{};
        wchar_t guid[39]{};
        winrt::check_hresult(CoCreateGuid(&id));
        Require((id.Data3 >> 12) == 4 && StringFromGUID2(id, guid, 39) == 39);
        auto ask = JsonObject::Parse(LR"({"app":"demo","placement":"main_menu","formats":["text"],"platform":"windows","language":"en","no_ads":false})");
        ask.SetNamedValue(L"session", JsonValue::CreateStringValue(winrt::hstring(guid + 1, 36)));
        JsonObject ad{nullptr};
        for (int attempt = 0; attempt < 2; ++attempt)
        {
            // Refresh only after a refusal of the first decision. Keep the same play session.
            if (attempt == 1) pass = RequestPass(connection.get());
            ask.SetNamedValue(L"pass", JsonValue::CreateStringValue(pass.Token));
            try
            {
                ad = Read(connection.get(), L"/v1/decide", winrt::to_string(ask.Stringify()));
                break;
            }
            catch (const PassRefused&) { if (attempt == 1) return false; }
        }
        Require(ad.GetNamedBoolean(L"fill") && ad.GetNamedBoolean(L"test") &&
            ad.GetNamedString(L"label") == L"Sponsored");
        CheckText(ad.GetNamedString(L"delivery"), 1024);
        auto creative = ad.GetNamedObject(L"creative");
        Require(creative.GetNamedString(L"format") == L"text");
        LocalSponsorText result{};
        result.Until = std::min(pass.Until, Expiry(ad));
        CopyText(result.Label, ad.GetNamedString(L"label"));
        CopyText(result.Headline, creative.GetNamedString(L"headline"));
        CopyText(result.Body, creative.GetNamedString(L"body"));
        if (std::time(nullptr) >= result.Until) return false;
        *card = result;
        return true;
    }
    catch (...) { return false; }
}

#ifdef ADS_LOCAL_CHECK
int main()
{
    LocalSponsorText card{};
    if (PreviewLocalSponsor(&card))
        std::wcout << card.Label << L" | " << card.Headline << L" | " << card.Body << L'\n';
    else
        std::wcout << L"NO_AD\n";
}
#endif
