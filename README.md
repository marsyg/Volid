# Volid — In-Browser Cloud IDE & Autonomous AI Coding Environment

**Volid** is a browser-based integrated development environment (IDE) that combines the Monaco editor engine, an in-browser Node.js runtime via WebContainers, real-time database synchronization via Convex, and an autonomous AI coding assistant.

Run local dev servers, execute shell commands, edit code with context-aware AI completions, and instruct an agent to inspect, search, and edit your project files—all without installing Node.js, Docker, or native build tools on your machine.

---

## Architecture Overview

Volid bridges client-side WebAssembly execution with real-time cloud persistence and background AI orchestration:

```mermaid
flowchart TD
    subgraph Client["Browser (Client Environment)"]
        UI["Volid UI (Next.js 16 + React 19)"]
        Monaco["Monaco Editor Engine"]
        Preview["Live Preview Viewport (Desktop/Tablet/Mobile)"]
        WTerm["WTerm Terminal (jsh shell)"]
        WebContainer["WebContainer (Wasm Node.js Sandbox)"]
    end

    subgraph Backend["Cloud Backend Services"]
        Convex["Convex Real-Time Database\n(Projects, Files, Agent History, Memory)"]
        Clerk["Clerk Auth\n(JWT Bridge & User Identity)"]
        Inngest["Inngest Engine\n(Background Agent Queue & Memory Synthesis)"]
        OpenRouter["OpenRouter API\n(LLM Inference: Completions & Agent Turns)"]
    end

    UI --> Monaco
    UI --> Preview
    UI --> WTerm
    WTerm <--> WebContainer
    WebContainer --> Preview
    Monaco -.->|"Sync File Edits"| WebContainer

    UI <-->|"Live Queries & Mutations"| Convex
    UI <-->|"Authentication"| Clerk
    UI -->|"Trigger Agent Run"| Inngest
    Inngest <-->|"Tool Execution (Read/Write/Search)"| Convex
    Inngest <-->|"Model Prompts"| OpenRouter
    Monaco <-->|"Inline Autocompletion"| OpenRouter
```

---

## Core Systems

### 1. Monaco Editor & AI Autocomplete
* **Engine**: Monaco Editor (the editor powering VS Code), customized with a custom dark theme, bracket pair colorization, indentation guides, and word wrapping.
* **Inline Completions**: A custom `InlineCompletionsProvider` monitors cursor positions and debounces requests to OpenRouter. Ghost text appears directly at the cursor, accepted with `Tab`.
* **Multi-Tab Workspace**: Tab bar supporting open files, active tab tracking, pinned tabs, and unsaved edit debouncing.

### 2. In-Browser WebContainer & Integrated Terminal
* **Zero-Install Node.js Runtime**: Leverages `@webcontainer/api` to boot a WebAssembly-powered operating system inside your browser tab.
* **Virtual File System**: Projects from Convex are dynamically mounted into a virtual directory tree (`FileSystemTree`) upon workspace load.
* **Shell Integration**: Powered by `@wterm/react`, spawning interactive `jsh` shells. Run `npm install`, start dev servers, and execute build scripts natively.
* **Live Preview**: Development servers (`server-ready` events) automatically route into the embedded preview viewport, featuring responsive toggles (Desktop, Tablet, Mobile) and address bar reloading.

### 3. Autonomous AI Coding Agent
* **Multi-Turn Runner**: An autonomous coding agent executed via Inngest background functions to prevent browser tab timeouts during long tasks.
* **Tool Calling Suite**:
  * `listFile`: Inspect project folder contents or workspace root.
  * `readFile`: Retrieve the full content of any file.
  * `writeFile`: Update code in existing files.
  * `createFile`: Generate new files inside nested directories.
  * `createDirectory`: Create folder hierarchies.
  * `deleteFile`: Recursively remove files and folders.
  * `searchFile`: Search file names and contents by keyword across the project.
* **Durable Project Memory**: Synthesizes and maintains long-term architectural facts, constraints, and project preferences across sessions via Convex.
* **Conversation Sidebar**: Interactive chat interface with file context attachments, model selection, error streaming, and session resets.

### 4. Real-Time Cloud Persistence (Convex)
* **Debounced Auto-Save**: File modifications in the Monaco editor debounce and persist to Convex within 1500ms while simultaneously writing to the active WebContainer file system.
* **Optimistic Updates**: Project creation, renaming, and file structure changes reflect instantaneously via Convex optimistic mutations.
* **User Scoping**: All projects, files, agent logs, and memories are strictly validated and scoped to the authenticated Clerk user identity.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | Next.js 16 (App Router, Turbopack), React 19 | Server and client application shell |
| **Language** | TypeScript 5 (Strict Mode) | Full-stack end-to-end type safety |
| **Editor** | Monaco Editor (`@monaco-editor/react`) | Code editor engine with language support |
| **Runtime** | WebContainer API (`@webcontainer/api`) | Browser-native Node.js execution sandbox |
| **Terminal** | `@wterm/react`, `@wterm/dom` | Terminal emulator connected to WebContainer shell |
| **Database & Realtime** | Convex | Reactive document database with instant client queries |
| **Authentication** | Clerk (`@clerk/nextjs`) | Authentication and JWT bridge for Convex |
| **AI & LLM** | Vercel AI SDK (`ai`), OpenRouter, Google Gemini | LLM tool calling, completions, and prompt handling |
| **Workflows** | Inngest | Durable background job execution for AI agent runs |
| **Layout & Panes** | Allotment | Resizable split panes for explorer, editor, and terminal |
| **State** | Zustand | Global workspace state (tabs, terminal visibility, preview URL) |
| **Styling** | Tailwind CSS v4, shadcn/ui, Radix UI | Dark theme UI components and styling |

---

## Keyboard Shortcuts

| Shortcut | Context | Action |
|---|---|---|
| <kbd>⌘</kbd> + <kbd>K</kbd> / <kbd>Ctrl</kbd> + <kbd>K</kbd> | Global | Open project switcher / command palette |
| <kbd>Ctrl</kbd> + <kbd>\`</kbd> / <kbd>⌘</kbd> + <kbd>\`</kbd> | Workspace | Toggle integrated terminal open / closed |
| <kbd>⌘</kbd> + <kbd>P</kbd> / <kbd>Ctrl</kbd> + <kbd>P</kbd> | Workspace | Quick open file search dialog |
| <kbd>Tab</kbd> | Code Editor | Accept AI inline ghost-text completion |
| <kbd>J</kbd> | Project Dashboard | Create a new project workspace instantly |
| <kbd>I</kbd> | Project Dashboard | Open project command dialog |
| <kbd>Enter</kbd> | Agent Chat | Send prompt to AI coding agent |
| <kbd>Shift</kbd> + <kbd>Enter</kbd> | Agent Chat | Insert newline in agent prompt textarea |

---

## Getting Started

### Prerequisites

Ensure you have installed:
* [Node.js](https://nodejs.org/) >= 18.18.0
* [pnpm](https://pnpm.io/) >= 9.0.0 (recommended) or npm
* A free [Convex](https://www.convex.dev/) account
* A free [Clerk](https://clerk.com/) account
* An [OpenRouter](https://openrouter.ai/) API key

---

### 1. Clone the Repository

```bash
git clone https://github.com/marsyg/Volid.git
cd Volid
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Convex Deployment URL (from convex dashboard)
NEXT_PUBLIC_CONVEX_URL=https://<your-deployment-name>.convex.cloud

# Clerk Authentication Keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_JWT_ISSUER_DOMAIN=https://<your-clerk-domain>.clerk.accounts.dev

# AI Provider API Keys
OPENROUTER_API_KEY=sk-or-v1-...
GOOGLE_GENERATIVE_AI_API_KEY=AIzaSy...

# Inngest Event & Signing Keys (optional in local dev)
INNGEST_EVENT_KEY=your-inngest-event-key
INNGEST_SIGNING_KEY=your-inngest-signing-key
```

### 4. Deploy the Convex Backend

Start the Convex development backend to generate schema bindings and TypeScript types:

```bash
npx convex dev
```

### 5. Start the Development Server

In a new terminal window:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in a modern Chromium-based browser (Chrome, Edge, or Brave) for WebContainer cross-origin isolation support.

> `INNGEST_DEV=1` is automatically set in `pnpm dev`, allowing Inngest background functions to execute locally without a cloud account.

---

## Project Structure

```txt
volid/
├── convex/                             # Convex backend schema, mutations, and queries
│   ├── _generated/                     # Generated Convex API client & data models
│   ├── agentFiles.ts                   # Tool mutations for file search, read, write, delete
│   ├── agentMemory.ts                  # Chat messages, durable memory synthesis & reset
│   ├── agentRun.ts                     # Agent run execution lifecycle tracking
│   ├── auth.ts                         # Clerk JWT token validation & subject extraction
│   ├── files.ts                        # File tree queries, optimistic mutations, deletions
│   ├── projects.ts                     # Project management queries & mutations
│   └── schema.ts                       # Database schema definitions
│
├── src/
│   ├── app/                            # Next.js App Router
│   │   ├── api/
│   │   │   ├── agent/                  # Endpoint queuing agent runs into Inngest
│   │   │   ├── inline-completion/      # Monaco ghost-text autocomplete endpoint
│   │   │   ├── inngest/                # Inngest webhook function handler
│   │   │   └── openrouter-check/       # API key diagnostic route
│   │   ├── projects/[projectId]/       # Workspace IDE route
│   │   ├── layout.tsx                  # Root layout & page metadata
│   │   └── page.tsx                    # Landing page & project manager dashboard
│   │
│   ├── components/
│   │   ├── terminal/                   # @wterm/react terminal component
│   │   └── ui/                         # Reusable UI primitives (dialog, button, dropdown)
│   │
│   ├── features/
│   │   ├── editor/                     # Monaco editor, tab bar, completion provider, store
│   │   └── projects/                   # File tree, live preview, conversation sidebar
│   │
│   ├── inngest/                        # Inngest background orchestration
│   │   └── functions/
│   │       ├── runAgent.ts             # Agent execution step workflow & memory synthesis
│   │       └── provideInlineCompleletion.ts
│   │
│   └── lib/
│       ├── agent/                      # Tool registry, runner loop, and tool execution
│       ├── buildTree.ts                # Serializes Convex files into WebContainer FileSystemTree
│       └── webcontainer.ts             # WebContainer boot and singleton management
│
└── public/                             # Static SVGs and branding icons
```

---

## Development Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start Next.js development server with Turbopack and Inngest local dev mode |
| `pnpm build` | Create an optimized production build of the Next.js application |
| `pnpm start` | Run the Next.js production server |
| `pnpm lint` | Execute ESLint 9 across all source and component files |
| `npx tsc --noEmit` | Perform TypeScript strict type checking without emitting build artifacts |

---

## Security & Isolation

- **Browser Sandboxing**: WebContainers execute user code entirely within the browser via WebAssembly, isolated from the host machine's file system.
- **Cross-Origin Isolation**: Protected with `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers to permit `SharedArrayBuffer` for WebContainers.
- **Project Authorization**: Every Convex query and mutation verifies that the authenticated Clerk identity matches the project's `ownerId`.

---

## License

This project is licensed under the [MIT License](LICENSE).
