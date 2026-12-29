# TaskFlow

**A workspace-based task and project management platform built for teams.**

TaskFlow brings projects, tasks, team collaboration, and communication into one place. Organize work across multiple workspaces, manage project members, assign tasks, track progress, and communicate with your team through real-time chat.

[Live Demo](https://task-flow-dun-six.vercel.app/) · [GitHub Repository](https://github.com/DXMAN-45/TaskFlow)

---

## Overview

TaskFlow is a full-stack team productivity application built with Next.js. It combines workspace management, project organization, task tracking, invitations, role-based permissions, and realtime communication.

The application supports multiple workspaces per user, allowing teams to organize separate areas of work while maintaining their own memberships and permissions.

## Features

### Workspace Management
- Create and manage multiple workspaces.
- Switch between active workspaces.
- Workspace membership and role management.
- Default workspace creation for new accounts.
- Plan-based workspace and member limits.

### Project Management
- Create and organize projects inside a workspace.
- Set project descriptions, categories, priorities, colors, and deadlines.
- Add workspace members to projects.
- Manage project membership and roles.
- Archive projects.

### Task Management
- Create personal tasks and project tasks.
- Assign tasks to eligible project members.
- Set task priorities, descriptions, and due dates.
- Track task status and progress.
- Automatically identify overdue tasks.
- Apply permission checks to project task operations.

### Team Collaboration
- Invite people to workspaces.
- Accept, decline, and revoke invitations.
- Search workspace users.
- Manage workspace members and roles.
- Manage project members.

### Realtime Global Chat
- Workspace-scoped global chat powered by Ably.
- Realtime message delivery.
- Message history stored in MongoDB.
- Read receipts and seen status.
- Workspace membership verification for chat access.

### Authentication
- Username and password registration and login.
- Google sign-in.
- GitHub sign-in.
- Password hashing with bcrypt.
- Session management using NextAuth.

### Profile Management
- Manage account profile information.
- Upload profile images using Cloudinary.

### Subscription and Payments
- Free and Pro subscription plans.
- Monthly and yearly Pro billing options.
- Razorpay checkout integration.
- Server-side payment verification.
- Subscription activation and expiry handling.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 (App Router) | Full-stack application framework |
| React 19 | User interface |
| JavaScript | Application development |
| Tailwind CSS 4 | Styling |
| MongoDB | Database |
| NextAuth.js | Authentication and sessions |
| Ably Chat | Realtime messaging |
| Ably Pub/Sub | Realtime events and read receipts |
| Cloudinary | Profile image storage |
| Razorpay | Payment processing |
| bcryptjs | Password hashing |
| Motion | UI animations |
| Lucide React | Icons |

## Subscription Plans

TaskFlow currently includes two plans:

| Feature | Free | Pro |
|---|---:|---:|
| Owned workspaces | 4 | Unlimited |
| Members per workspace | 4 | Unlimited |
| Monthly billing | — | ₹149 |
| Yearly billing | — | ₹1,499 |

*Subscription limits and pricing are defined in the application source code.*

## Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- npm
- A [MongoDB](https://www.mongodb.com/) database
- An [Ably](https://ably.com/) account
- A [Cloudinary](https://cloudinary.com/) account
- A [Razorpay](https://razorpay.com/) account if you plan to use paid subscriptions

OAuth credentials are also needed to enable Google and GitHub sign-in.

### 1. Clone the repository

```bash
git clone https://github.com/DXMAN-45/TaskFlow.git
```

### 2. Navigate into the project

```bash
cd TaskFlow
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root.

Add the required environment variables:

```env
# MongoDB
MONGODB_URI=

# NextAuth
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# GitHub OAuth
GITHUB_ID=
GITHUB_SECRET=

# Ably
ABLY_API_KEY=

# Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

**Important:** Use your own credentials. Never commit `.env.local` or expose private API keys in client-side code.

For production, configure the appropriate callback URLs with your OAuth providers and set `NEXTAUTH_URL` to your deployed application URL.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Project Structure

```text
TaskFlow/
│
├── app/
│   ├── api/
│   │   ├── ably/
│   │   ├── auth/
│   │   ├── invitations/
│   │   ├── payments/
│   │   ├── projects/
│   │   ├── tasks/
│   │   ├── teams/
│   │   └── workspaces/
│   │
│   ├── about/
│   ├── chat/
│   ├── component/
│   ├── dashboard/
│   ├── invitations/
│   ├── login/
│   ├── projects/
│   ├── register/
│   ├── setting/
│   ├── tasks/
│   ├── team/
│   └── workspaces/
│
├── lib/
│   ├── ably-server.js
│   ├── auth.js
│   ├── authOptions.js
│   ├── cloudinary.js
│   ├── invitations.js
│   ├── mongodb.js
│   ├── permissions.js
│   ├── razorpay.js
│   └── workspace.js
│
├── public/
├── next.config.mjs
├── package.json
└── README.md
```

## Architecture Notes

- **MongoDB is the primary data store.** Users, workspaces, memberships, projects, tasks, messages, invitations, and payment records are persisted there.
- **Ably handles realtime communication.** Chat messages are stored in MongoDB, while Ably distributes live updates.
- **Server-side authorization matters.** API routes verify authentication, workspace membership, and applicable project permissions before performing protected operations.
- **Payments are verified server-side.** Razorpay payment signatures and payment details are checked before activating a Pro subscription.

## Deployment

TaskFlow is configured as a Next.js application and can be deployed on platforms that support Next.js, including [Vercel](https://vercel.com/).

For deployment:

1. Import the repository into your deployment provider.
2. Configure all required environment variables.
3. Set the correct production `NEXTAUTH_URL`.
4. Configure Google and GitHub OAuth callback URLs.
5. Configure Razorpay and Ably credentials.
6. Deploy the application and verify authentication, workspaces, chat, and payment flows.

## Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a branch for your changes.
3. Make your changes and test them.
4. Open a pull request with a clear description.

## Author

**DXMAN-45**

GitHub: [@DXMAN-45](https://github.com/DXMAN-45)

## License

No license file was identified in the repository at the time this README was prepared. Unless a license is added, the repository should not be assumed to grant general reuse or redistribution rights.
