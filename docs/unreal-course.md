---
title: Teach with Unreal Engine
description: Run a course with desktop builds from Unreal Engine. Package a game, upload it as a student, and see who can play and mark it today.
---

# Teach with Unreal Engine

Many Unreal games run only on the desktop. This page follows one build from the student's computer to the person who marks it. Set up the class and the team projects first. That is the same for every engine, see [Schools and teaching](./schools.md).

You need no plugin and no C++ code for this path. A project made only with Blueprint is packaged in the same way.

## Package the game

1. In Unreal Editor, choose **Platforms → Windows**, select **Shipping** or **Development**, then **Package Project**. Choose an empty folder.
2. Unreal creates a folder named `Windows`. It contains the start program, the `Engine` folder and the folder of your project. Keep all of it together.
3. Copy the `Windows` folder to another place and start the game from there, ideally on a computer without Unreal Engine. If Windows asks for Microsoft Visual C++ files, turn on **Include prerequisites installer** in the packaging settings and package again.
4. Check the size. A small template project can already have several hundred megabytes.

Leave out the source project, saved logs and any keys. For a game made with **Development**, the folder can contain symbol files (`.pdb`). Remove them from the upload if players do not need them.

## Upload it as a student

The student uses a personal upload login, never the deploy key of the project. Follow [Upload a test build](./class-enrollment.md#upload-a-test-build), and give chauffeur the whole package folder:

```bash
chauffeur setfiles --files ./Windows --os windows --arch x86_64 --channel dev --version 0.1.0
chauffeur addfiles --existing-test-build --game YOUR_PROJECT_ID --asset addfiles.yml --channel dev
```

Chauffeur puts the files into one zip and keeps the folders. A large file goes up in parts, and a part that fails is sent again. Check the free space first: the zip needs room on the same computer.

## Check the scan

The project owner opens **Edit project → Builds**. A build that passed shows **Scan: Clean**. A rejected upload appears under **Rejected uploads (last 30 days)** with the file and the reason, and nobody can download it. The student sees the same reason in chauffeur.

![The list of builds of a project with scan results. A rejected upload is listed below with the file name.](/img/classroom/builds.png)

## Play and mark a desktop build

This is what each person can do **today**:

| Person | Project page, feedback and reports | Desktop build |
|---|---|---|
| Owner of the project (for a team project, the owner of the school) | Yes | Can download it, and can make a guest link |
| Teacher or assistant of the class, invited reviewer | Yes | No own download yet. Needs a guest link |
| Student of the team | Yes | Has the package they uploaded. No download on the website |
| Examiner without an account | No | Needs a guest link |

**Play in browser** needs a web build. A package for Windows does not give you one.

### Give a marker a guest link

A guest link lets one person download chosen files without an account and without seeing your other builds. Only the owner of the project can make it.

1. Open **Edit project → Builds → Share or revoke guest downloads**.
2. Under **Create a guest link**, enter a label such as `Marking room 0.1.0` and select the build. Pick a build with **Scan: Clean**. Each file can have up to 2 GiB.
3. Set **Days until expiry** and **Maximum visits**. Add a **Guest password** if the link goes by email, and send the password another way.
4. Choose **Preview access**, check the page and choose **Create guest link**. Copy the link before you leave. The page does not show it again.
5. When marking is over, choose **Revoke access**. Copies that somebody already downloaded stay on their computer.

![The form for a guest link with one Windows build selected, an expiry of 7 days and 5 visits.](/img/classroom/guest-link.png)

Guests can see the public user name of the owner, the files and your notes. Leave names of students out of the label and the notes. Note the version and the build ID in your marking sheet, so that everybody marks the same build.

If the owner of the school does not teach the class, agree early who makes the links. For a large group, collecting the packages through the submission system of your school can be quicker.

## Crash and bug reports

Reports from inside the game need the [Unreal plugin](./engines.md#unreal). Its download contains source code, so the project must be compiled once with the C++ tools for your version of Unreal Engine. In a course that uses only Blueprint, let one person prepare a starter project and test a packaged build of it before the first lesson.

Without the plugin, students can still write what happened under **Feedback for the team** on the page of the project.

## Before the first lesson

- [ ] Package a small project with the version of Unreal Engine that the lab uses.
- [ ] Start the package on a computer without Unreal Engine.
- [ ] Upload it with a student account from the lab. Write down how long it takes.
- [ ] Make a guest link and open it on the computer of the person who marks.
- [ ] Check that the free space in the lab is enough for the project, the package and the zip.
- [ ] Agree what happens if a scan is still running at the deadline.
