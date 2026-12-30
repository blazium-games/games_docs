// Windows Unity Editor, or a standalone compiler with ADS_LOCAL_CHECK defined.
// This fixture accepts only local test previews. It has no player-build entry point.
#if UNITY_EDITOR_WIN || ADS_LOCAL_CHECK
using System;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Runtime.Serialization;
using System.Runtime.Serialization.Json;
using System.Text;
using System.Threading.Tasks;
#if UNITY_EDITOR_WIN
using UnityEngine;
#endif

public sealed class LocalSponsor
#if UNITY_EDITOR_WIN
    : MonoBehaviour
#endif
{
    [DataContract]
    sealed class Placement
    {
        [DataMember] public string key { get; set; }
        [DataMember] public string[] formats { get; set; }
    }

    [DataContract]
    sealed class TextAd
    {
        [DataMember] public string format { get; set; }
        [DataMember] public string headline { get; set; }
        [DataMember] public string body { get; set; }
    }

    [DataContract]
    sealed class Reply
    {
        [DataMember] public bool allowed { get; set; }
        // Preserve the JSON type so the string "true" cannot enable a preview.
        [DataMember] public object test { get; set; }
        [DataMember] public string pass { get; set; }
        [DataMember] public string expires_at { get; set; }
        [DataMember] public bool enabled { get; set; }
        [DataMember] public Placement[] placements { get; set; }
        [DataMember] public bool fill { get; set; }
        [DataMember] public string delivery { get; set; }
        [DataMember] public string label { get; set; }
        [DataMember] public TextAd creative { get; set; }
    }

    sealed class Card
    {
        public string Label, Headline, Body;
        public DateTimeOffset Until;
    }

    sealed class PassRefused : Exception { }

    static async Task<Reply> Read(HttpClient client, string path, string json = null)
    {
        using (var request = new HttpRequestMessage(json == null ? HttpMethod.Get : HttpMethod.Post, path))
        {
            // This marker represents a signed-in desktop player on loopback only.
            if (path == "api/v1/public/ads/pass")
                request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", "local-preview-account");
            if (json != null)
                request.Content = new StringContent(json, Encoding.UTF8, "application/json");
            using (var response = await client.SendAsync(request).ConfigureAwait(false))
            {
                if (path == "v1/decide" && response.StatusCode == HttpStatusCode.Forbidden)
                    throw new PassRefused();
                if (response.StatusCode != HttpStatusCode.OK)
                    throw new InvalidDataException();
                byte[] bytes = await response.Content.ReadAsByteArrayAsync().ConfigureAwait(false);
                using (var input = new MemoryStream(bytes))
                    return (Reply)new DataContractJsonSerializer(typeof(Reply)).ReadObject(input);
            }
        }
    }

    static DateTimeOffset Expiry(Reply reply)
    {
        return DateTimeOffset.ParseExact(reply.expires_at, "yyyy-MM-dd'T'HH:mm:ss'Z'",
            CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal);
    }

    static bool Plain(string text, int limit)
    {
        return !string.IsNullOrWhiteSpace(text) && text.Length <= limit && !text.Any(char.IsControl);
    }

    static async Task<Reply> RequestPass(HttpClient client)
    {
        var pass = await Read(client, "api/v1/public/ads/pass", "{\"app\":\"demo\"}").ConfigureAwait(false);
        if (!pass.allowed || !object.Equals(pass.test, true) || !Plain(pass.pass, 1024) ||
            Expiry(pass) <= DateTimeOffset.UtcNow) throw new InvalidDataException();
        return pass;
    }

    static string Decision(string session, string token)
    {
        using (var json = new MemoryStream())
        {
            new DataContractJsonSerializer(typeof(string)).WriteObject(json, token);
            return "{\"app\":\"demo\",\"placement\":\"main_menu\",\"formats\":[\"text\"]," +
                "\"platform\":\"windows\",\"language\":\"en\",\"no_ads\":false,\"session\":\"" +
                session + "\",\"pass\":" + Encoding.UTF8.GetString(json.ToArray()) + "}";
        }
    }

    // Each manual preview simulates one new play session. Never save its UUID.
    static async Task<Card> Preview()
    {
        try
        {
            var handler = new HttpClientHandler { AllowAutoRedirect = false, UseCookies = false, UseProxy = false };
            using (var client = new HttpClient(handler))
            {
                client.BaseAddress = new Uri("http://127.0.0.1:8090/");
                client.Timeout = TimeSpan.FromSeconds(2);
                client.MaxResponseContentBufferSize = 16384;
                var pass = await RequestPass(client).ConfigureAwait(false);
                var config = await Read(client, "v1/apps/demo/config").ConfigureAwait(false);
                if (!config.enabled || config.placements == null ||
                    !config.placements.Any(p => p != null && p.key == "main_menu" &&
                        p.formats != null && p.formats.Contains("text")) ||
                    Expiry(pass) <= DateTimeOffset.UtcNow) return null;

                string session = Guid.NewGuid().ToString("D");
                Reply ad = null;
                for (int attempt = 0; attempt < 2; ++attempt)
                {
                    // Only a 403 from the first decision permits another request.
                    if (attempt == 1) pass = await RequestPass(client).ConfigureAwait(false);
                    try
                    {
                        ad = await Read(client, "v1/decide", Decision(session, pass.pass)).ConfigureAwait(false);
                        break;
                    }
                    catch (PassRefused) { if (attempt == 1) return null; }
                }
                if (ad == null || !ad.fill || !object.Equals(ad.test, true) ||
                    !Plain(ad.delivery, 1024) || ad.label != "Sponsored" ||
                    ad.creative == null || ad.creative.format != "text" ||
                    !Plain(ad.creative.headline, 48) || !Plain(ad.creative.body, 100)) return null;
                DateTimeOffset until = Expiry(pass);
                DateTimeOffset expires = Expiry(ad);
                if (expires < until) until = expires;
                if (until <= DateTimeOffset.UtcNow) return null;
                return new Card { Label = ad.label, Headline = ad.creative.headline, Body = ad.creative.body, Until = until };
            }
        }
        catch (Exception) { return null; } // Any missing or unreadable answer leaves the menu alone.
    }

#if UNITY_EDITOR_WIN
    Task<Card> pending;
    Card card;

    void OnDisable() { pending = null; card = null; }

    void OnGUI()
    {
        if (pending != null && pending.IsCompleted)
        {
            card = pending.GetAwaiter().GetResult();
            pending = null;
        }
        if (card != null && DateTimeOffset.UtcNow >= card.Until) card = null;
        if (Screen.width < 360 || Screen.height < 210) return;
        if (card == null)
        {
            if (pending == null && GUI.Button(new Rect(12, 12, 210, 32), "Preview local sponsor"))
                pending = Preview();
            return;
        }
        var plain = new GUIStyle(GUI.skin.label) { richText = false, wordWrap = true };
        GUI.Box(new Rect(12, 12, 336, 184), GUIContent.none);
        GUI.Label(new Rect(24, 24, 190, 28), card.Label, plain);
        GUI.Label(new Rect(24, 62, 312, 42), card.Headline, plain);
        GUI.Label(new Rect(24, 106, 312, 82), card.Body, plain);
        if (GUI.Button(new Rect(244, 20, 92, 32), "Close")) card = null;
    }
#else
    public static void Main()
    {
        var card = Preview().GetAwaiter().GetResult();
        Console.WriteLine(card == null ? "NO_AD" : card.Label + " | " + card.Headline + " | " + card.Body);
    }
#endif
}
#endif
