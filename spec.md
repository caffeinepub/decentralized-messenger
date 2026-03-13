# Decentralized Messenger

## Current State
New project with no existing code.

## Requested Changes (Diff)

### Add
- Internet Identity (ICP native auth) login page
- User profile with principal display
- Direct messaging between ICP principals stored on-chain
- Message history per conversation
- Real-time polling for new messages
- Contacts list: add by principal, alias names, last-seen timestamps
- Group chats: create, join, manage members
- Node/Network status page showing canister and network stats
- Settings page (profile, preferences)
- Rate limiting on message sends (per-user, backend-enforced)
- Message integrity via canister-level verification
- Basic spam filtering (duplicate message detection, rate thresholds)

### Modify
N/A -- new project

### Remove
N/A -- new project

## Implementation Plan

### Backend (Motoko)
- `User` record: principal, displayName, publicKey, lastSeen, createdAt
- `Contact` record: owner principal, contact principal, alias, addedAt
- `Message` record: id, sender, recipient (or groupId), content, timestamp, hash (integrity)
- `GroupChat` record: id, name, creator, members, createdAt
- APIs:
  - `registerUser(displayName: Text, publicKey: Text)` -- upsert user profile
  - `getMyProfile()` -- return caller's profile
  - `updateLastSeen()` -- heartbeat for online status
  - `addContact(principal, alias)` -- add to contact list
  - `getContacts()` -- list caller's contacts with last-seen status
  - `removeContact(principal)` -- remove contact
  - `sendMessage(to: Principal, content: Text)` -- direct message with rate limiting
  - `getMessages(with: Principal, limit: Nat)` -- fetch DM history
  - `createGroup(name: Text, members: [Principal])` -- create group chat
  - `sendGroupMessage(groupId: Nat, content: Text)` -- post to group
  - `getGroupMessages(groupId: Nat, limit: Nat)` -- fetch group history
  - `getGroups()` -- list groups the caller belongs to
  - `getNetworkStatus()` -- canister stats: message count, user count, uptime
  - Rate limiting: track last message time per user, reject if too fast
  - Spam filter: detect duplicate content within time window

### Frontend (React + Tailwind + TypeScript)
- Dark-themed fintech/messaging design
- Pages: Login, Contacts, Chat, Network Status, Settings
- Sidebar navigation with avatar and principal display
- Chat interface: message bubbles, timestamps, input bar, polling every 3s
- Contacts page: list, add by principal, alias edit, online indicator
- Group chats: creation modal, member list, group chat view
- Network status page: live stats from backend
- Settings: display name edit, public key display, copy principal
