# Telegram 1822 — Telegram-Inspired UI Prototype

**Student:** Abdulaziz Ayesh (عبد العزيز عايش)  
**Student ID:** 120231822  
**Assignment:** Recreate 20 Telegram Screens Using React Native and AI

## Project overview

This is a **Telegram-inspired educational UI prototype** developed with **React Native, TypeScript, Expo (SDK 58), and Expo Router**. It demonstrates 20 screens using fictional, locally defined data. The app is **not affiliated with Telegram** and does not connect to Telegram's servers. There is no backend, Firebase, real SMS verification, real push notification service, or real public channel creation.

The primary demonstration target is **Android / Expo Go**.

## Requirements

- Node.js and npm
- VS Code or another code editor
- An Android phone with a compatible Expo Go installation, or an Android emulator
- Computer and phone network access to the development server (for QR-code connection)

## Install and run

In the project's root folder (`telegram-1822`), run:

```bash
npm install
npx tsc --noEmit
npx expo start -c
```

Scan the QR code in **Expo Go**, or open the Android emulator. `-c` clears the Expo/Metro cache if source files have changed. If a device cannot connect over the local network, check firewall and network accessibility, or try Expo's tunnel mode if available.

## Demo sign-in

1. Open the **Welcome** screen and tap **Start Messaging**.
2. On **Phone Number**, choose a country code and enter a **fictional phone number**.
3. Continue to **Verification Code**.
4. Enter the fixed **5-digit demo code: `12345`**.
5. The app navigates to **Inbox**.

An incorrect code displays an error. **No SMS is sent.** The phone number displayed later in Settings is a **fixed sample number**, not necessarily the one typed at sign-in.

## 20-screen navigation guide

| # | Requirement | Screen / source file |
|---|---|---|
| 1 | Welcome | `src/app/index.tsx` |
| 2 | Phone Number | `src/app/number-entry.tsx` |
| 3 | Verification Code | `src/app/code-check.tsx` |
| 4 | Chat List | `src/app/inbox.tsx` |
| 5 | Global Search | `src/app/find.tsx` |
| 6 | Contacts | `src/app/address-book.tsx` |
| 7 | New Message | `src/app/compose.tsx` |
| 8 | Private Chat | `src/app/dialogue/[id].tsx` (contact mode) |
| 9 | Contact Profile | `src/app/person/[id].tsx` |
| 10 | Shared Media | `src/app/shared-content/[id].tsx` |
| 11 | Media Viewer | Full-screen modal inside `src/app/shared-content/[id].tsx` |
| 12 | Group Chat | `src/app/dialogue/[id].tsx` (group mode) |
| 13 | Group Information | `src/app/group-info.tsx` |
| 14 | Select Group Members | `src/app/group-member-picker.tsx` |
| 15 | Group Details / Create | `src/app/group-details.tsx` |
| 16 | Channel Feed | `src/app/channel-feed.tsx` |
| 17 | Channel Information | `src/app/channel-info.tsx` |
| 18 | New Channel | `src/app/channel-draft.tsx` |
| 19 | Settings | `src/app/settings.tsx` |
| 20 | Chat Appearance | `src/app/chat-appearance.tsx` |

## Main features

- Chat list with preview text, time, pinned/muted states, unread badges and navigation.
- Search of fictional local conversations and messages; channel results open the channel feed.
- Alphabetical Contacts list and person profiles.
- Local private and group message sending, message search, and demonstration-only history persistence.
- Group member picker and group creation; sample group sender labels, administrator badge, description, and Shared Media navigation.
- Channel feed with sample text and image posts, timestamps, view counts, reaction buttons, and **fictional subscriber counts**.
- Channel Information with description, display-only **example link** and notification toggle. Any optional local post composer is an extra feature, not a required real publishing service.
- Settings with fixed **sample phone number** and sample username; Chat Appearance with theme, accent and text-size preview.
- Local persistence for selected data and preferences using **AsyncStorage**.

**Media note:** Some demonstration photos use remote image URLs and may not load without internet. Other parts of the UI work with local demo data.

## Code structure

- `src/app/` — Expo Router screens and navigation.
- `src/components/ConversationTile1822.tsx` — reusable chat-list item for personal conversations, groups and channels.
- `src/data/` — fictional contacts/conversations, group/channel helpers, theme settings and sample information.
- `assets/` — app images and visual assets.
- `README.md` — setup and usage instructions.
- `AI_USAGE.md` — an AI-assisted Group Chat screen example and how to show the real conversation and code in the video.

## Reusable component for video

Open `src/components/ConversationTile1822.tsx`. It receives `conversation`, `onOpen`, and `onLongPress` props, renders the avatar, name, preview, time and indicators, and is reused across different chat types. Explain how the inbox passes different conversation objects into the same component.

## AI use and academic integrity

ChatGPT was used to help review and refine UI requirements and code. `AI_USAGE.md` documents an **actual development-conversation example** about creating and improving **Group Chat (Screen 12)**, including the real conversational context, corresponding code and the JSX syntax correction. In the video, show the **real ChatGPT message and output** and explain what was checked or corrected. Do not present a retrospectively written prompt as the original or claim that the student personally typed a request if somebody else did.

## Pre-submission checks

- Manually navigate all 20 screens on an Android device or emulator.
- Check that a wrong verification code is rejected and `12345` works.
- Test private chat, group chat, member selection/creation, channel links and reactions, Settings and Appearance.
- Check sample media loads when connected to the internet.
- Run `npx tsc --noEmit`; fix any source errors.
- Record the 20 screens **in the student's own voice**, including one reusable component and one **real AI prompt and response**.

## Submit

1. **GitHub repository URL** containing source code, assets, `README.md` and `AI_USAGE.md`. Exclude `node_modules`, `.expo`, build caches and any credentials.
2. **YouTube video URL**, with a full narrated demonstration. An **Unlisted** video can be shared via the link.

Verify both links are accessible before submission.
