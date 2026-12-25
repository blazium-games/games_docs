---
title: Join a class or invite students
description: Join a Blazium Games class with a code or link, check approval, preview a roster and manage student invitations.
---

# Join a class or invite students

Students join a class from [Schools](https://blazium.games/schools). A [school invitation for teaching staff](./schools.md#join-a-school) uses a different process.

## Join as a student

1. Open **Schools** and find **Join a class**. Paste the code or link your teacher shared into **Class code or link**.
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

## Before your school inbox closes

Under **Classes you take**, expand **Graduating or losing access to your school email?** and select **Check your account email**. If you use a school address, ask [account support](https://blazium.games/support#account-and-payments) about switching to a personal address while you can still receive mail.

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

## Review requests and membership

- **Wants to join** means a request needs a decision. Choose **Approve** or **Decline** for the right person.
- **Invited** means an invitation is outstanding. Use **Send reminder** when it becomes available.
- **Active** means the student has joined. To end class access, first agree on any project handover. Then select **Remove** and confirm **Keep work and remove**. They lose access to the class and to the project of their team. Nothing is deleted. Review separate project permissions as well.

The class lead can see student emails. Keep the roster and its preview off shared displays.
