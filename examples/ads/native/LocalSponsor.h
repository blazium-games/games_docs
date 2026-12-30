#pragma once

// Only the display text and its UTC deadline cross into the editor.
struct LocalSponsorText
{
    wchar_t Label[10];
    wchar_t Headline[49];
    wchar_t Body[101];
    long long Until;
};

extern "C" bool PreviewLocalSponsor(LocalSponsorText* Card) noexcept;
