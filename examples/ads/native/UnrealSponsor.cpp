// Put this file and LocalSponsor.h in your test module's Private directory.
// The Windows transport is linked only for the Win64 Editor target.
#include "CoreMinimal.h"

#if PLATFORM_WINDOWS && WITH_EDITOR
#include "LocalSponsor.h"
#include "Async/Async.h"
#include "Containers/Ticker.h"
#include "Framework/Application/SlateApplication.h"
#include "HAL/IConsoleManager.h"
#include "Widgets/Input/SButton.h"
#include "Widgets/SBoxPanel.h"
#include "Widgets/SWindow.h"
#include "Widgets/Text/STextBlock.h"

namespace LocalSponsorPreview
{
    static bool Pending = false;
    static TWeakPtr<SWindow> Current;

    static void Show(LocalSponsorText Card)
    {
        Pending = false;
        if (!GIsEditor || !FSlateApplication::IsInitialized() ||
            FDateTime::UtcNow().ToUnixTimestamp() >= Card.Until) return;

        TSharedRef<SWindow> Window = SNew(SWindow)
            .Title(FText::FromString(FString(Card.Label)))
            .SizingRule(ESizingRule::Autosized)
            .SupportsMaximize(false)
            .SupportsMinimize(false)
            .HasCloseButton(true);
        Current = Window;
        const TWeakPtr<SWindow> WeakWindow = Window;
        Window->SetContent(
            SNew(SVerticalBox)
            + SVerticalBox::Slot().AutoHeight().Padding(12)
            [
                SNew(STextBlock).Text(FText::FromString(FString(Card.Label)))
            ]
            + SVerticalBox::Slot().AutoHeight().Padding(12, 4)
            [
                SNew(STextBlock).WrapTextAt(360.f).Text(FText::FromString(FString(Card.Headline)))
            ]
            + SVerticalBox::Slot().AutoHeight().Padding(12, 4)
            [
                SNew(STextBlock).WrapTextAt(360.f).Text(FText::FromString(FString(Card.Body)))
            ]
            + SVerticalBox::Slot().AutoHeight().Padding(12)
            [
                SNew(SButton).Text(FText::FromString(TEXT("Close")))
                .OnClicked_Lambda([WeakWindow]()
                {
                    if (auto Open = WeakWindow.Pin()) Open->RequestDestroyWindow();
                    return FReply::Handled();
                })
            ]);
        FSlateApplication::Get().AddWindow(Window);
        FTSTicker::GetCoreTicker().AddTicker(FTickerDelegate::CreateLambda(
            [WeakWindow, Until = Card.Until](float)
            {
                auto Open = WeakWindow.Pin();
                if (!Open) return false;
                if (FDateTime::UtcNow().ToUnixTimestamp() < Until) return true;
                Open->RequestDestroyWindow();
                return false;
            }), 0.25f);
    }

    static FAutoConsoleCommand Preview(
        TEXT("LocalSponsor.Preview"),
        TEXT("Show one test text card from the local mock."),
        FConsoleCommandDelegate::CreateLambda([]()
        {
            if (!GIsEditor || IsRunningCommandlet() || Pending || Current.IsValid()) return;
            Pending = true;
            AsyncTask(ENamedThreads::AnyBackgroundThreadNormalTask, []()
            {
                LocalSponsorText Card{};
                PreviewLocalSponsor(&Card); // On failure Until stays zero.
                AsyncTask(ENamedThreads::GameThread, [Card]() { Show(Card); });
            });
        }));
}
#endif
