// Only the engine and Steamworks types used in the snippets. The Blazium
// declarations come from the public release headers in test_sdk_samples.py.
#pragma once
#include <cstdint>
#include <memory>
#include <string>

using int64 = std::int64_t;
using int32 = std::int32_t;
#define TEXT(x) x
struct FString : std::string {
    using std::string::string;
    const char* operator*() const;
    static FString Printf(const char*, const char*, const char*);
};
struct UObject {};
struct FBlaziumSignInChanged {
    template<class T> void AddDynamic(T*, void (T::*)());
};
struct FSimpleMulticastDelegate {
    void AddLambda(void (*)());
};
struct UGameInstance {
    template<class T> T* GetSubsystem();
};
UGameInstance* GetGameInstance();

enum class ESPMode { ThreadSafe };
template<class T, ESPMode> using TSharedRef = std::shared_ptr<T>;
struct IHttpRequest;
using FHttpRequestPtr = std::shared_ptr<IHttpRequest>;
struct IHttpResponse {
    int GetResponseCode();
    FString GetContentAsString();
};
struct FHttpResponsePtr : std::shared_ptr<IHttpResponse> {
    bool IsValid() const;
};
struct FCompleted {
    void BindLambda(void (*)(FHttpRequestPtr, FHttpResponsePtr, bool));
};
struct IHttpRequest {
    void SetURL(const FString&);
    void SetVerb(const FString&);
    void SetHeader(const FString&, const FString&);
    void SetContentAsString(const FString&);
    FCompleted& OnProcessRequestComplete();
    bool ProcessRequest();
};
struct FHttpModule {
    static FHttpModule& Get();
    TSharedRef<IHttpRequest, ESPMode::ThreadSafe> CreateRequest();
};
void Log(const char*, int, const char*);
#define UE_LOG(category, verbosity, ...) Log(__VA_ARGS__)
struct ISteamUser {
    void GetAuthTicketForWebApi(const char*);
};
ISteamUser* SteamUser();
