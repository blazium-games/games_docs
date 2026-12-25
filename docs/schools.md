---
title: Schools and teaching
description: Join a school on Blazium Games, invite teachers, keep personal classes separate and hand over school classes when leaving.
---

# Schools and teaching

Open [Schools](https://blazium.games/schools) from **Settings** or your dashboard. Your teacher status belongs to your account. Each school separately controls access to its own classes.

Before using a computer lab, share the [campus network guide](./campus-network.md) with IT and test a class project on a student profile.

## Join a school

1. Open **Review teaching access** in the email. Sign in with the invited account. If the invitation went to an email address and you need an account, choose **Create an account** and verify that address.
2. Check the school and the inviter. If you return in a different tab, open **Schools** and choose **Review invitation**. If you do not recognize the school, select **Decide later** and check with the school directly.
3. Review the teacher terms. If asked, read the [developer terms](https://blazium.games/terms-of-service#19-developer-terms) before enabling [developer mode](./developer-mode.md).
4. Select **Accept invitation**. You and the inviter receive a confirmation. A link works once and expires after 14 days. A replacement link invalidates the earlier one.

If an invitation is unavailable, check the account you used and ask an administrator to resend it. For individual teaching access or an ownership transfer, [contact support](mailto:support@blazium.games).

## Manage your profile and classes

**Your public teacher badge** shows that you teach. Leave **No school** selected to keep your affiliation private. To show a school, select its name and save. To remove the badge from your public profile, check **Hide my teacher badge** and select **Save badge**. Your teaching access stays the same.

## Set up a class for a new term

1. Under **Your classes**, enter a **Class name**. Check **Where to keep it** before you select **Create class**. If you choose a school, it keeps the class when you leave. Choose **Personal** to keep the class yourself.
2. Find the class card. Check the school name or **Personal**, then look for **Led by you**. Open **Edit class settings** and find **Term**.
3. Enter the **Module code** and **Engine** if you use them. Set **Starts on** and **Ends on** together, or leave both dates empty. Enter a **Time zone** such as `Europe/London` or `UTC`. This determines when a class deadline ends. Choose **Save class settings** and check the dates and zone on the card.
4. Add lesson material, then select **Save lesson**. Keep student and account details out of the lesson text.
5. If another teacher is helping with a school class, expand **Staff** and choose a colleague under **School staff**. Check **Class role**. **Assistant** starts selected and can read the class. A **Teacher** can also edit the lesson. Select **Add to class** and verify the role beside the name.

For a group of 30, check the available places before you [invite students from a roster](./class-enrollment.md#invite-from-a-roster).

A school administrator who leads a school class can link a game they own using **Link a school project**. Check the game UID carefully. The link stays with the class after handover. Linking a project gives nobody new administrative rights. Check the class sharing rule before inviting project admins.

[Join a class or invite students](./class-enrollment.md) to use a class code, check a roster or review a request.

## Make teams and team projects

The class lead can do this under **Teams** in an active class. Each team gets one private project. Its students can play the browser build, send feedback, read the reports, edit the private listing text and upload test builds.

1. Put students in teams. Under **Students**, select **Choose team** beside a name. This also works for students who joined with a code. To let the site do it, enter a number under **Students in each team** and select **Make teams**. It uses students without a team only. Enter 1 to give every student an own project.
2. Under **Address starts with**, enter a short word such as the module code. Select **Show the list** and check the project names and addresses. A line that says why it can't be created leaves the others alone.
3. Confirm the list and create the projects. They start with the [class settings](#set-up-a-class-for-a-new-term). If something interrupts this, show the list again. It only contains what is still missing.

What to know before you start:

- The school owner owns the projects. In a personal class you own them. The owner needs a verified email address and [developer mode](./developer-mode.md).
- You can create a project once at least one student of the team has joined. A class can have at most as many team projects as students who ever joined it.
- **Change team** ends access to the old project and its upload keys at once. Work that was handed in stays with the old team.
- **Rename** keeps the access of the students. A team that has handed in work or takes part in a showcase keeps its name.
- A team without students keeps its project. Add a student to open it again.
- One student has one team in each class.

The owner can also give an existing private project to a team with **Link to team**. Remove its admins and other members first.

If you change the class settings later, the page asks whether to update the projects that differ. Public, **Link only** and locked projects stay as they are.

## Set a class milestone

Open **Your classes** and find the class you lead. If the class is read-only or archived, you cannot add a milestone.

1. Under **Edit class settings**, check the **Time zone**. Open **Milestones** and enter a **Milestone title** that students will recognize.
2. Set **Due on** to give students the whole day in the class time zone. Leave it blank for an open-ended task. In **Brief**, say where to submit and which receipt to keep.
3. Under **What students must hand in**, choose at least one item. **Build** starts selected. For a reflection with no build, select **Written note** and clear **Build**. The other choices are **Store page** and **Patch notes**.
4. Check **Allow late hand-ins** if the class accepts work after the deadline. Choose **Add milestone**. Check the date, late policy and required items in the saved entry.

To give one student or team more time, [extend their deadline](#extend-a-deadline). Once a student has handed in work, you cannot remove that milestone.

## Review a class milestone

In [Schools](https://blazium.games/schools), find your class under **Your classes**. The class lead and assigned teachers can choose **Show projects**. If the class has milestones, select one under **Milestone** before checking the table.

1. Enter a name in **Project or team**. The counts follow your search. Clear the search to include the whole class.
2. Choose **Needs attention** to find late hand-ins or projects without a linked team. Check which applies before following up. **No hand-in** means there is no receipt for this milestone. The class date may still be ahead, the work may be undated or a student may have a private extension.
3. Check **Hand-in status** and **Sort by**, then choose **Export visible rows to CSV**. Only the rows in the table are exported. To export every project for this milestone, clear the search and choose **All statuses** first. Keep the file in your course’s private storage.

**Recent hand-ins** shows the latest receipt for each project and milestone, newest first. It stays separate from the filters and export. Check the milestone title before comparing a receipt with a table row. Submission times use UTC.

### Download the builds of a class

:::note[Not turned on yet]
You cannot download the builds of a whole class yet, on the website or with `chauffeur`.
:::

On the website, open **Newest builds** on the class card and choose **Download** next to a file. Files still in the virus scan have no button.

`chauffeur class pull` saves the build of every team into its own folder, so you can play and mark them offline. We record which teacher downloads which file, and when. Use `--milestone` for the builds that were handed in. See the [command reference](./cli/reference/class.md#chauffeur-class-pull).

### Ask your AI tool about a class

:::note[Not turned on yet]
AI tools cannot read a class yet.
:::

With your own [MCP connection](./mcp/reference.md#classes), your AI tool can say which teams have handed in and what crashes in a class. It follows the class setting for AI tools and the limit of the school. It gets team names, not the names of students. It cannot change anything in the class.

## Extend a deadline

If you lead a class with a dated milestone, open **Deadline extensions** and choose that milestone. Under **Student or project team**, check who the change affects. Enter the new date in **Extend through**, choose **Review extension**, then check the recipient, date and class time zone before choosing **Confirm extension**.

The later deadline applies. For example, if a team has until 12 May and one member has until 15 May, that student keeps 15 May. Existing receipts stay unchanged. To withdraw an extension, select the same recipient and choose **Review removal**, then **Confirm removal**.

Tell students where to hand in their work and which receipt to keep. Blazium Games does not replace the university’s submission system unless the course explicitly says so. If you grant an extension here, check the university deadline separately.

Students in an active class can check **Your deadlines** for their own dates. Each date includes the entire day in the class time zone. **Download calendar (.ics)** saves upcoming deadlines. After a change, download again and replace outdated entries in a private calendar. Share the [student steps for calendar changes](./class-enrollment.md#check-your-next-deadline) and the [account checklist before graduation](./class-enrollment.md#before-your-school-inbox-closes).

## Reuse a marking guide

In **Rubric templates**, choose **New rubric**. Give it a title and choose **Points** or **Competency levels**. Describe observable work in each level. For example, for the criterion “Can a player find the exit?”, distinguish “needs directions” from “finds the exit unaided”.

Choose **Save private template** for your own use. To share a guide with teachers at the same school, check **Share this template with teachers at this school** and choose **Save and share template**. Leave names and marks out of templates.

To reuse a guide, select it under **Saved templates** in the destination class and choose **Copy privately to this class**. Choose **Edit a copy** to adapt the criteria without changing the source. Saving a template does not assign a grade. Record marks in your institution’s grading system.

## Control Link only sharing

A class lead can change **Require owner approval for Link only** under **Project sharing** in a school class. The box starts checked. Select **Save sharing rule** to apply your choice to future changes on all linked projects. Saving the rule leaves current visibility alone. Anyone who receives a Link only address can pass it on.

With the rule on, changing a project to **Link only** follows the [owner approval rules](./storefront/team-and-keys.md). The owner can make the change on the website. Website admins ask first unless the owner has given them permission to publish. Connected AI tools must ask even if they act for the owner. Clearing the box removes the extra step for Link only. It has no effect on public launches or release dates.

## Check school coverage

The school has a project limit. Open the game's **Plan** page to check the level and end time in UTC. School coverage stays with the linked project when another teacher takes over. It never follows a teacher to a personal game.

If you already pay for the project, the higher level applies. Check the separate subscription before deciding whether to cancel it. School coverage never starts a charge or cancels one for you. Read [school coverage and billing](./plans.md#school-coverage-and-billing) for reminders and what happens at the end.

## Invite and manage teachers

School administrators can see members, roles, join dates, recent teaching activity, class counts and open invitations. If your school was just enabled, refresh **Schools** in your current session.

- Enter email addresses or usernames under **Invite teachers**. Separate entries with commas or new lines. Check any outside-domain warning before inviting a visiting teacher.
- Choose **Send invites**. Each school can send 25 invitations per rolling 24 hours, including resends. Correct an unknown username before resubmitting the list. An email invitation does not disclose whether the recipient has an account.
- Use **Resend** to replace a link or **Cancel** to withdraw an invitation.
- Choose **Make admin** only for a teacher authorized to manage the roster. A school needs an administrator. Ask support to transfer ownership before the owner leaves.

## Hand over classes and leave

Select **Leave this school**, or choose **Remove** beside a member if you administer the school. If the departing teacher leads classes, select an active teacher at the same school to take them over. Check the selection, then confirm.

Access to that school's classes ends immediately. The departing teacher keeps teacher status, personal classes and the original date they became a teacher. Joining a second school gives access to that school independently.

A suspended school is read-only. Invitations and class changes pause until the school resumes. Closure stops school access and cancels pending invitations while preserving existing work. If teaching access is revoked across your account, contact support before trying to join another school.
