---
title: Join a class or invite students
description: Join a Blazium Games class with a code or link, check approval, preview a roster and manage student invitations.
---

# Join a class or invite students

Students join a class from [Schools](https://blazium.games/schools). A [school invitation for teaching staff](./schools.md#join-a-school) uses a different process.

## Join as a student

1. Open the class link your teacher shared. If you have only a code, open [Schools](https://blazium.games/schools), select **I have a class code** if it is shown, and paste the code into **Class code or link**. With a school link, [apply to the school](./schools.md#apply-with-a-school-link) instead.
2. If signed out, select **Sign in to join** or **Create an account to join**. Verify your email. If you received a roster invitation, use the address your teacher invited. Stay in the same browser tab. If the browser blocks tab storage, paste the code again after signing in.
3. Read the notice about what staff can see. Review the Terms of Service, Privacy Policy and developer terms. The checkboxes ask you to confirm that you are at least 18, accept the terms, confirm you read the privacy policy and enable developer tools for class projects. If you are under 18 or cannot agree, ask your teacher for another way to take part.
4. Select **Join class**. You have to choose this even if you opened an invitation link. To discard a saved code before joining, select **Forget this code** if shown.

Under **Classes you take**, **Awaiting approval** means the teacher needs to review your request. **Joined** means you can open the lesson when your teacher adds it. Check the team shown and expand **Who can see your class work** to review staff access.

If a code is unavailable, ask your teacher to check the current link, expiration and available places. Keep the code private. Leave it out of screenshots and public posts.

## Check your next deadline

Open [Schools](https://blazium.games/schools). Under **Classes you take**, find your active class and open **Your deadlines**. Look for **Next deadline**. The date includes extensions that apply to you and runs through the end of that day in the class time zone. If you and a teammate see different dates, check your own entry before asking your teacher.

**Where to submit** — Keep using your university’s submission system unless your course tells you otherwise. Uploading a build to Blazium Games or saving a calendar does not hand in your work. Follow the submission steps in your course brief and keep your receipt.

Choose **Download calendar (.ics)** and import the file into a private calendar. Entries use **Class deadline** so names stay out of the file. Check **Your deadlines** to see which work is due. If a date changes, remove the old entries and import a fresh copy. The file does not update itself.

For deadlines more than an hour away, the file asks your calendar app to remind you one hour before the deadline. Check that your app allows alerts. With an hour or less left, the file still includes the deadline without a reminder. Once all deadlines have passed, you can still read the list but there is no file to download.

## Choose your team

If your teacher allows it, your class card on [Schools](https://blazium.games/schools) shows **Choose your team**. Select **Join** beside a team with free places, or enter a **New team name** and select **Start a team**. Everyone in the class can see the team name, so do not use your real name. You can change your team until it gets a project. After that, ask your teacher.

## Work on your team project

Your teacher creates the project of your team. You find it on your [dashboard](https://blazium.games/dashboard) under **Shared projects**, and on your class card on [Schools](https://blazium.games/schools). There you can test the browser build, send feedback, read crash and bug reports and edit the private text of the page. You cannot publish the project or change who sees it.

### Upload a test build

You do not need the deploy key of the project, and you should never get one. Your own upload login is enough.

1. [Install chauffeur](./cli/index.md#install). On a school computer, see [install without admin rights](./campus-network.md#install-without-admin-rights).
2. On [Schools](https://blazium.games/schools), choose **Manage upload devices** under your team project. The page shows a login command with the ID of the project. Run it on the computer that has your build.

    ```bash
    chauffeur login --game YOUR_PROJECT_ID --name "Lab laptop"
    ```

3. Chauffeur shows a code. Enter it on the page that opens, check the project and the device, and choose **Dev**. On a shared computer, choose access for one hour.
4. Back in **Manage upload devices**, prepare a test build. Enter a new version such as `0.1.0` and choose the platform. The page then shows the upload command.
5. List the files of your build. Use the same version, platform and channel as on the page.

    ```bash
    chauffeur setfiles --files ./export --os windows --arch x86_64 --channel dev --version 0.1.0
    ```

    This writes `addfiles.yml` with every file of the folder, so you do not have to type the list. Open it and look for files that must stay private, such as notes, keys or the source project.
6. Run the upload command from the page.

    ```bash
    chauffeur addfiles --existing-test-build --game YOUR_PROJECT_ID --asset addfiles.yml --channel dev
    ```

![The page after a test build was prepared, with the file list and the upload command.](/img/classroom/prepared-build.png)

Each file goes through a virus scan before anybody can use it. If the scan rejects a file, chauffeur names it. Remove it, prepare a new version and upload again. If you think the scan is wrong, give the name, the signature and the SHA-256 value to your teacher.

A web build cannot be made by renaming a Windows program. Export your game for the web first. The project owner then [selects the build that people play](./schools.md#let-the-class-play-a-browser-build).

### Read a crash

Open the project under **Shared projects** and look at **Project reports**. If you cannot see them, ask your teacher for the part you need.

1. **Find the build.** Compare the version and the platform with your own build. You may have fixed this crash already.
2. **Find the first useful line.** Read the error message, then the first line of the stack that belongs to your own code. If you only see addresses, the [debug symbols](./crash-reporting.md#symbols) of that build are missing.
3. **Make it happen again.** Look for the shortest way. For example, if the pause menu fails after a restart, open it once before and once after the restart, and write down the difference.
4. **Change one thing and test again.** Upload a new version, repeat the same steps, and note both versions with the result.

Logs, dumps and screenshots can contain names and folder names of your computer. Do not post them in public. [Reading crashes](./crash-reporting.md#reading-crashes) explains every field.

### Hand in

Keep using your university’s submission system unless your teacher tells you otherwise. If your teacher asks you to hand in work on Blazium Games, open [Schools](https://blazium.games/schools) and find the class under **Classes you take**.

1. For a written reflection, open **Written hand-ins**. For a build, open **Build hand-ins**. Check the project and milestone. If your team or project is missing, ask your teacher to check the class list.
2. Enter the required note or choose a desktop test build under **Build to hand in**. If the list is empty, [upload a test build](#upload-a-test-build) on the dev or beta channel. Include a note if the milestone asks for one.
3. Choose **Review hand-in**. Check the project, version and platform if you selected a build. Read any late warning and acknowledge it before you continue.
4. Choose **Confirm hand-in** and keep the receipt. If the page cannot confirm the result, reopen the panel and check the latest hand-in before trying again.

You can hand in a build while its virus scan runs. The receipt keeps the time you confirmed. Your teacher can download the file once it passes. Uploading a newer version leaves the submitted copy unchanged.

If your course asks for a separate report, include the project page, build ID, version, platform, steps to start the game, one known problem and what changed after testing. Leave out keys, passwords and grades.

### Read your results

After your teacher releases the marks, open **Your results** on your class card in [Schools](https://blazium.games/schools). Look for the milestone you handed in.

In this fictional class, both members of Beacon see **Your team** with 10/15 and the same comment about the first sign. One student earned 15/15 for their sketch. Their mark and a private note appear under **Only for you**. Their teammate sees 10/15 and cannot read the private note.

<div className="class-result-examples">

**[Student with a personal mark](/img/classroom/beacon-personal.png)**
![One student sees 15/15 under Only for you and 10/15 for the team.](/img/classroom/beacon-personal.png)

**[Teammate](/img/classroom/beacon-team.png)**
![The teammate sees the shared 10/15 and the feedback about the sign.](/img/classroom/beacon-team.png)

</div>

While the class is active, use **Ask your teacher** below the result to ask a question. Only you and the teachers who marked the work can read it. After the class is archived, you can still read your results and earlier conversations. You cannot send new questions.

### Show your build to somebody outside

A guest link can give someone without an account a copy of your game. Anyone who has the link can use its remaining visits, subject to any password. Only share files your team and school allow you to share. Guests can see your public username and notes.

You need a verified developer account with current terms, a team in an active class and permission from the class lead. If the controls are missing, ask your teacher for an approved way to [keep your work](#keep-your-work). A browser build is for play only.

1. On [Schools](https://blazium.games/schools), open **Share team downloads or manage your guest links** and choose **Load team projects**. Enter a **Link label** without student names.
2. For one file, open the project and tick just that file. Compare its version, platform and **Handed in for** label with your receipt. **Select what was handed in for** adds matches across projects and leaves earlier choices selected.
3. Set **Days until expiry** and **Maximum visits**. For one immediate download, set both to **1**. Choose **Preview access**. Check that only the intended file appears. Use **Edit details** to remove anything extra.
4. Confirm you have permission, then choose **Create guest link**. Choose **Copy guest link** before **Done**. Send it privately. The recipient chooses **Open guest link**, then **Download**. Opening the link uses a visit. Save the file before leaving the page.
5. To end access early, open **View link activity**, choose **Revoke access** for the label and select **Confirm revocation**. This ends open visits. People keep files they already saved.

### Keep your work

Save a copy in the private file store your teacher recommends before the class is archived. An exported game cannot restore the project you edited. Keep the source project, original pictures and sounds, licenses, credits, exported game and test notes together. Check the copy in another folder or on another computer. Open the source and run the game.

When you leave a shared computer, erase the upload login there. If you cannot get back to the computer, choose **Revoke access** in **Manage upload devices**. That works from any browser.

```bash
chauffeur logout --game YOUR_PROJECT_ID
```

## Before your school inbox closes

Under **Classes you take**, expand **Graduating or losing access to your school email?** and select **change it to a personal one**. The [Email page](https://blazium.games/settings/verify) opens.

1. Under **Change your address**, enter your personal address and select **Send both codes**.
2. We send one code to your school address and one to your personal address. Enter both within 10 minutes.

Your account then uses the new address, and you are signed out on every device. Your classes, projects and uploads stay with your account.

Changing your password signs you out on every device and leaves your email address unchanged. Check that you can complete the second sign-in step first. If you have already lost your school inbox, contact support from an address you can use. Never send your password.

## Create a class code

As the class lead, open the class under **Your classes** and expand **Students**. Archived and read-only classes cannot accept changes. If you have no class yet, [create one first](./schools.md#set-up-a-class-for-a-new-term).

1. Under **Class code**, set **Student limit** and **Code expires**. Choose between 1 and 500 places. Invitations and pending requests count toward the limit. The expiry uses your device’s clock and is saved in UTC. A code can last up to 366 days.
2. Choose **Approve each student who joins with the code** if you need to check each request.
3. Select **Create code** and confirm. Choose **Copy code** or **Copy link** before leaving. The code appears only once. Share it through your approved private course channel.

To adjust an existing limit, expiry or approval choice, select **Save code settings**. **Replace code** immediately invalidates earlier codes and links. **Turn off code** stops new joins through that code. Students already enrolled stay in the class.

## Invite from a roster

As the [class lead](./schools.md#set-up-a-class-for-a-new-term), open **Students**. Check the places taken under **Class code**. A new class starts with 30 places. If two invitations are outstanding and nobody else has joined or requested a place, there is room for 28 more students. Review **People** before preparing your file.

Use only the roster information your institution has approved. Give each new student a separate row and a unique email address. Leave out staff and anyone already listed. Under **Invite from a roster**, paste the rows into **Roster CSV** or select **Or choose a CSV file**. The first line must be `name,email` or `name,email,team`. The limit is 500 student rows plus the header and 96 KiB in total.

```csv
name,email,team
Ari Lee,ari@example.org,Blue
Kim Liu,kim@example.org,Green
```

These addresses are fictional. Use them only to understand the format. For 30 new students in an empty class, include the header once and 30 student rows. Keep the same number of columns in every row.

1. Choose **Check roster** to review the preview. Check the names, email addresses and team assignments. You can [change a team later](./schools.md#make-teams-and-team-projects). This step sends no invitations.
2. Correct any flagged rows and check the roster again after every edit.
3. When the addresses and class are correct, check the box confirming that you reviewed the rows. Choose **Send invitations**. Check **People** for the resulting invitations.

### Use a class list from another system

You can also choose a class list from Moodle, Canvas, Blackboard or a student records system. Your browser reads the file. Only names, email addresses and teams are sent to us.

| File | What we read |
| --- | --- |
| Moodle participants list | First name, last name, email address, and the group as the team |
| Canvas gradebook | Only if your students sign in with their email address. Other Canvas gradebooks have no addresses |
| Blackboard gradebook | It has no email addresses. Add a column named `email`, or share the class code |
| OneRoster 1.1 or 1.2, full export | Choose all CSV files together, then the class. We read the students who are in it today |
| Any other CSV file | It needs a column for the email address, and one for the name or two for first and last name |

- A student in more than one group gets no team. Choose the team yourself later.
- If the file has teachers in it and does not say who is a student, remove the teachers from the list before you send it.
- You can use the same list again. Students with an open invitation are left out. If **Check roster** finds people who are already in the class, choose **Leave out** to remove them from the list.
- We never remove a student because a file does not name them. Do that under **People**.

## Review requests and membership

- **Wants to join** means a request needs a decision. Choose **Approve** or **Decline** for the right person. If you decline and later want to admit the student, send them a new personal invitation. A shared class code will not let them reapply.
- **Invited** means an invitation is outstanding. Use **Send reminder** when it becomes available.
- **Active** means the student has joined. To end class access, first agree on any project handover. Then select **Remove** and confirm **Keep work and remove**. They lose access to the class and to the project of their team. Nothing is deleted. Review separate project permissions as well.

The class lead can see student emails. Keep the roster and its preview off shared displays.
