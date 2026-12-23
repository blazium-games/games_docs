---
title: From first upload to final hand-in
description: Agree on team access, upload an approved web export, check private access, read a crash and keep your project.
---

# From first upload to final hand-in

Get the course brief and submission link from your teacher. Use your institution’s approved class system. Ask which account owns the project, which tools are permitted and whether the work must stay private. You can complete a private assessment without making a public store page.

## Join a team

Choose one project owner. To help edit an existing project, sign in with the invited account and check **Dashboard → Admin invites**. Confirm the owner and project name before accepting. Admin access is broad. Ask for a screen share if you only need to watch or test.

If you are creating the project, use your own verified account, check the [account terms](../legal/terms-of-service.md), enable [developer mode](../developer-mode.md) and follow [New Project](../storefront/create-a-project.md#create-a-project). Start in **Draft**. Both **Draft** and **Team only** allow accepted project admins to open the page. [Eligible class staff](./teachers.md#review-a-private-listing) can review a linked listing without getting build access.

## Upload your first web build

This example uses a plain HTML game with `export/web/index.html` as its entry point. For another engine, use that export’s [published web engine, version and variant](../web-player.md). A Windows executable cannot be turned into a browser build by changing its file name.

1. Run the export locally. Confirm that the entry file and assets are in the export folder. Keep source, private notes and keys outside it.
2. Ask the project owner to handle the upload or authorize the person doing it. Follow [Get deploy keys](../deploy.md#1-get-deploy-keys) and [install chauffeur](../cli/index.md#install). Use only your school’s approved way of supplying credentials. Never paste a deploy secret into a chat, hand-in or repository.
3. From the project directory, check the project and prepare a file list.

```bash
chauffeur info
chauffeur setfiles --files ./export/web --os web --arch wasm32 --channel dev --version 0.1.0
```

Stop if the project is wrong. Inspect `addfiles.yml` for unexpected files. Confirm the platform, development channel and version. If a version is already in use, choose a new one and prepare the file list again. For plain HTML only, run the following command when the owner is ready to upload.

```bash
chauffeur addfiles --asset addfiles.yml --web-engine web --web-version 1 --web-variant custom
```

4. In **Builds**, check the scan result and record the build ID. Keep the test build on **dev** until the owner approves a change. Browser play requires a live **stable** build. Ask the owner to review the audience and promote the intended version under **Edit project → Builds → Channels** when ready. An admin may have to repeat an action after owner approval.
5. For a compatible export, configure the [browser player](../web-player.md). Test the first action, restart and a second run. Check which account can open it. A sign-in prompt means that page access and play access differ.

For a desktop project, follow the [desktop upload example](../deploy.md#2a-upload-with-chauffeur) and test on the target operating system. If the lab blocks installation, ask your teacher for the approved upload station.

## Read a crash report

Use a report your team is authorized to view. If you cannot open the project’s reports, ask the owner for a redacted excerpt.

- **Identify the build.** Match its ID, version and platform to your export. An earlier crash may already be fixed.
- **Find the first useful line.** Start with the error message and the nearest stack frame in your own code. If you only see addresses, ask whether matching [debug symbols](../crash-reporting.md#symbols) were uploaded.
- **Try a small reproduction.** For example, if a pause menu fails after a restart, try opening it before and after restarting. Write the difference down.
- **Retest.** Change one thing, make a new version and repeat the same steps. Keep the old and new build IDs with your result.

Keep logs, dumps and screenshots private. They may include names, device paths or messages. See [Reading crashes](../crash-reporting.md#reading-crashes).

## Hand in and keep your work

Submit through the private channel your teacher named. Include the URL, exact build ID, version, target, steps to start, a known limitation and what you changed after testing. Leave out access keys and grades.

Before you lose course access, keep a permitted copy of your source repository, original assets, licenses, credits, export and test notes. Open the copy in a different folder and check it works. An uploaded build cannot restore the original project. Agree with the owner on continued access before leaving a team. Sign out and remove local credentials from shared computers.
