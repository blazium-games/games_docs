---
title: Teach with Unreal Engine
description: Run a course with desktop builds from Unreal Engine. Package a game, upload it as a student, and see who can play and mark it today.
---

# Teach with Unreal Engine

Many Unreal games run only on the desktop. This page follows one build from the student's computer to the person who marks it. Set up the class and the team projects first. That is the same for every engine, see [Schools and teaching](./schools.md).

You need no plugin and no C++ code for this path. A project made only with Blueprint is packaged in the same way.

## Package the game

1. In Unreal Editor, choose **Platforms → Windows**, select **Shipping** or **Development**, then **Package Project**. Choose an empty folder.
2. Unreal creates a folder named `Windows`. It contains the start program, the `Engine` folder and the folder of your project. Keep the folder intact. If two programs have the same name, start the one directly inside `Windows`. Keep the copy under `Binaries/Win64` too.
3. Copy the `Windows` folder to another place and start the game from there, ideally on a computer without Unreal Engine. If Windows asks for Microsoft Visual C++ files, turn on **Include prerequisites installer** in the packaging settings and package again.
4. Check the largest file in the package as well as the size of the zip. In one local Unreal 5.9 art project a single data file took 489.4 MiB of the Launcher’s 512 MiB limit per file. Compressing the zip further leaves the expanded file the same size.

Leave out the source project, saved logs and any keys. Check for symbol files (`.pdb`) before preparing the player download. After uploading, record the build ID so the project owner can [match symbols to the Windows build](#match-symbols-to-a-windows-build).

## Check the upload tool on Windows

Open the output folder you chose in Unreal Editor. It contains the packaged game folder called `Windows`. Extract the [Windows chauffeur ZIP](./cli/index.md#install) into `tools` beside it. You should see `Windows` and `tools` side by side, with `chauffeur.exe` directly inside `tools`.

Open PowerShell in that output folder. Copy each code block as a whole. A backtick at the end of a line continues the command on the next line. These checks do not sign you in.

```powershell
.\tools\chauffeur.exe `
  --version
.\tools\chauffeur.exe `
  login --help
.\tools\chauffeur.exe `
  addfiles --help
```

Check that the login help opens and that the upload help lists `--existing-test-build`. If you see **unknown command** or the option is missing, get a current copy from the install page. Typing just `chauffeur` can start an older copy installed on the lab computer. Use `.\tools\chauffeur.exe` in its place throughout the lesson, including in commands copied from the website.

## Upload it as a student

1. Follow [Upload a test build](./class-enrollment.md#upload-a-test-build) to sign in with your own account and prepare a Windows test build under **Manage upload devices**. Use your personal upload login. Never ask for the project’s deploy key. Match the version, architecture and channel on the page. The example uses `0.1.0`, `x86_64` and `dev`.
2. Stay in the output folder and run this command. It writes `addfiles.yml` in the current folder. It does not upload anything.

   ```powershell
   .\tools\chauffeur.exe `
     setfiles `
     --files ./Windows `
     --os windows `
     --arch x86_64 `
     --channel dev `
     --version 0.1.0
   ```

3. Open `addfiles.yml`. Check that the list includes the start program, `Engine` and your packaged project folder. If you see source files, private notes, logs or symbols, move them out of the package and generate the list again.
4. Replace `YOUR_PROJECT_ID` with the ID from **Manage upload devices**. Upload to the test build you prepared.

   ```powershell
   .\tools\chauffeur.exe `
     addfiles `
     --existing-test-build `
     --game YOUR_PROJECT_ID `
     --asset addfiles.yml `
     --channel dev
   ```

Chauffeur creates one ZIP and keeps the folders. Leave space for that ZIP on the same computer. Large files travel in parts so the tool can retry a failed part. When you finish on a shared computer, sign out of the upload tool using your project ID. Sign out of the browser separately.

```powershell
.\tools\chauffeur.exe `
  logout `
  --game YOUR_PROJECT_ID
```

## Check the scan

The project owner opens **Edit project → Builds**. A build that passed shows **Scan: Clean**. A rejected upload appears under **Rejected uploads (last 30 days)** with the file and the reason, and nobody can download it. The student sees the same reason in chauffeur.

![The list of builds of a project with scan results. A rejected upload is listed below with the file name.](/img/classroom/builds.png)

## Play and mark a desktop build

Check access before the lesson. The available downloads depend on the role, the project and whether the class is still active.

| Person | Project page, feedback and reports | Desktop build |
|---|---|---|
| Owner of the project (for a team project, the owner of the school) | Yes | Can download it and share eligible files when guest links are available |
| Class lead or assigned teacher | Yes | **Newest builds** on the active class card when available |
| Class assistant | Yes | Check the project page for available files. The class card has no **Newest builds** link |
| Invited reviewer | Yes | The newest build, on the page of the project |
| Outside marker with an account | Yes | The newest build, on the page of the project |
| Student of the team | Yes | Keep the original package. There is no direct class download. A permitted team member can share an eligible build by guest link |
| Examiner without an account | No | Needs a guest link |

**Play in browser** needs a web build. A package for Windows does not give you one.

### Download the newest build

A teacher opens **Newest builds** on the class card and chooses **Download** beside the file. To fetch the builds of all teams at once, use [`chauffeur class pull`](./cli/reference/class.md#chauffeur-class-pull).

A reviewer or an outside marker opens the project from **Shared projects** on the dashboard and downloads the build there. The class lead invites an outside marker until a set date. The marker signs in with their own account and accepts the invitation first. They do not see the class list or marks.

- Only a build with **Scan: Clean** can be downloaded.
- The reviewer and outside marker see the clean desktop files from the newest eligible build. An older Windows file may disappear when a newer build contains only a Linux file. Check the platform and version on the project page before inviting the marker. Changing a channel back to an earlier version does not change this selection.
- We record who downloads which build, and when.

Before marking, record the version and build ID. Check them again after a replacement upload. Allow time for a full download even after a small change. In a local Windows test, changing one material meant downloading the entire 421 MB package again.

A [playtest](./schools.md) in class needs a browser build. For a desktop build, students bring their package or use the computer of the other team.

### Give somebody without an account a guest link

A guest link lets people without an account download the selected files. Anyone with the link and any required password can use the remaining visits. The project owner can share eligible files when the option is available. For student links, the class lead must first [enable sharing for the class](./schools.md#allow-a-temporary-team-download). Students can then [check and share a team build](./class-enrollment.md#show-your-build-to-somebody-outside).

To share a desktop build as the project owner, follow these steps.

1. Open **Edit project → Builds → Share or revoke guest downloads**.
2. Under **Create a guest link**, enter a label such as `Marking room 0.1.0` and select the build. Pick a build with **Scan: Clean**. Each file can have up to 2 GiB.
3. Set **Days until expiry** and **Maximum visits**. Add a **Guest password** if the link goes by email, and send the password another way.
4. Choose **Preview access**, check the page and choose **Create guest link**. Copy the link before you leave. The page does not show it again.
5. When marking is over, choose **Revoke access**. Copies that somebody already downloaded stay on their computer.

![The form for a guest link with one Windows build selected, an expiry of 7 days and 5 visits.](/img/classroom/guest-link.png)

Guests can see the public username of the person sharing the link, the files and your notes. Leave names of students out of the label and the notes. Note the version and the build ID in your marking sheet, so that everybody marks the same build.

Prefer signed-in access for teachers, reviewers and outside markers. If the correct version is unavailable, agree on a private transfer with the school before the lesson. [Save the files and marks before archiving](./schools.md#finish-a-course).

## Crash and bug reports

Reports from inside the game need the [Unreal plugin](./engines.md#unreal). Its download contains source code, so the project must be compiled once with the C++ tools for your version of Unreal Engine. In a course that uses only Blueprint, let one person prepare a starter project and test a packaged build of it before the first lesson.

Without the plugin, students can still write what happened under **Feedback for the team** on the page of the project.

## Match symbols to a Windows build

**Students** can hand in the game without a symbol file. Keep any `.pdb` files out of the player download. Give the project owner the build ID and tell them which computer and build configuration you used.

**Project owners** can use matching symbols to read native function names in a report. Start with the program that runs the game. In our Unreal 5.9 Blueprint example, the program at the top of the Windows folder started a second program called `UnrealGame.exe` under **Engine → Binaries → Win64**.

1. Check the computer that packaged the game. Our Development package contained no symbols, but the same folder in the Unreal installation held `UnrealGame.pdb`. The Shipping file failed the match.
2. Check the exact executable and PDB together. Both the [debug identifier and age](https://learn.microsoft.com/en-us/visualstudio/debugger/debug-interface-access/idiadatasource-loadandvalidatedatafrompdb) must match. In Visual Studio, pause the packaged game in the debugger and open [Debug → Windows → Modules](https://learn.microsoft.com/en-us/visualstudio/debugger/how-to-use-the-modules-window). Find the game program and check **Symbol Status** and the symbol file path. If you cannot verify a match, keep the original build and ask whoever packaged it for the matching file.
3. Keep the PDB private. Follow the [symbol upload instructions](./cli/symbols.md) for that build ID. The owner runs chauffeur with the project's deploy key. Chauffeur converts the PDB locally and sends the resulting `.sym` file. Keep the key off student computers.

**When a report has names but no lines**, record the build ID, the last action in the game and the steps to repeat it. In our local Unreal 5.9 Development test, the matching symbols identified four native functions and supplied no source lines. A name such as `UObject::ProcessEvent` alone cannot tell you which Blueprint node ran.

## Before the first lesson

- [ ] Package a small project with the version of Unreal Engine that the lab uses.
- [ ] Start the package on a computer without Unreal Engine.
- [ ] Upload it with a student account from the lab. Write down how long it takes.
- [ ] Download the build with the account of the person who marks, on their own computer.
- [ ] Check that the free space in the lab is enough for the project, the package and the zip.
- [ ] Agree what happens if a scan is still running at the deadline.
