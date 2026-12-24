---
title: Look up one player
sidebar_position: 2.95
description: Find one player of your game, see their sessions, events and purchases, export their analytics as JSON, or delete them.
---

# Look up one player

A player may ask you for their data, ask you to delete it, or need help with a problem. Open your project's **Analytics** page and select **Look up a player**.

The project owner and accepted admins can use the page. Reviewers, contributors, deploy keys and AI agents cannot.

## Find the player

| Look up by | Works for |
|---|---|
| Username | A player who signed in to this game. Owning a copy is not enough. |
| Install ID | The 32-character `install_id` that your game sends with its events. Show it in your game, for example on the settings screen, so a player can read it to you. It covers events sent while signed out. |

Several people can share a computer, so an install ID never shows the events of a signed-in player. Look that player up by username too.

You can only find players of your own game. A name that you cannot look up always gets the same answer, whatever the reason.

The page lists sessions, events and purchases, newest first. Events and sessions go back as far as [your plan](./plans.md) keeps history.

**Every look-up is saved in the audit log** with your account, the game and the time.

## Export

**Export this player** makes a JSON file with the player's events, daily numbers, browser plays, downloads, purchases, and the entries you registered under their account id. The file covers all stored history, not only your plan's window. It holds up to 100,000 events and says `"incomplete": true` if there were more.

The file is ready under **Receipts**, usually within a minute. You and the project owner can download it for 24 hours.

## Delete

Type the name of the game to confirm. If you are an admin, the owner has to approve the deletion first.

| Data | After the deletion |
|---|---|
| Events | Stay as a count with their numbers and yes or no values. The player and any text are removed. A random code replaces the device and the session, so they still count once. |
| Daily player numbers | Stay, under a random code. |
| Performance reports of the last week | Stay, without the player and the session. |
| Other players' events that name the player's account id | Lose the field that names them. |
| Browser plays and downloads | Stay as a count without the player. |
| Entries you registered under the player's account id | Deleted. |
| Purchases, reviews, achievements and saved stats | Not changed. |

Your daily totals stay the same. If a device was also used by a signed-in player on the same day, deleting its install ID can make a chart count that device twice.

If somebody else played on the same computer, the device code stays on the events, because it is theirs too. It no longer leads to the deleted player.

**A deletion cannot be undone**, and it covers only this game. If the player plays again, new events are stored.

The receipt shows when the deletion ran and how many rows it changed. It does not name the player, so you can keep it.

A player who deletes their whole Blazium Games account is removed from the analytics of every game. You don't have to do anything.

## School projects and young players

Player data is not available for class projects. Accounts that still need an adult's confirmation cannot be looked up, exported or deleted here either. The page answers as if the player did not exist.
