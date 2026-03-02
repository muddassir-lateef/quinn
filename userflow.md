# Quinn — User Flow & Screen Architecture

> **Design Philosophy**: Playful professionalism meets progressive disclosure.  
> Inspired by Duolingo's warmth, Linear's clarity, and Notion's flexibility.

**Scope**: Quinn is the **Ideation & Strategy Architect**. It generates a **Project Manifest** (business blueprint) that Dexter (separate product) consumes for execution. Quinn does NOT handle task management, sprints, timelines, or resource allocation.

---

## Table of Contents

1. [Design Principles](#design-principles)
2. [Navigation Architecture](#navigation-architecture)
3. [User Journey Map](#user-journey-map)
4. [Screen Specifications](#screen-specifications)
5. [Component Library](#component-library)
6. [Interaction Patterns](#interaction-patterns)
7. [Responsive Behavior](#responsive-behavior)

---

## Design Principles

### 1. Progressive Disclosure
- Never overwhelm users with all options at once
- Reveal complexity as users demonstrate readiness
- Use accordions, tabs, and step wizards strategically

### 2. Conversational Flow
- Quinn "talks" with users, not at them
- AI interactions feel like chatting with a smart friend
- Use first-person language: "Let me analyze this for you..."

### 3. Celebration of Progress
- Every completed step gets visual/audio feedback
- Section completions provide dopamine hits
- Blueprint completion celebrations with confetti/animations

### 4. Forgiving Design
- Auto-save everything (no lost work anxiety)
- Easy undo/redo for all actions
- Clear escape hatches from any flow

### 5. Speed & Delight
- Instant feedback on all interactions
- Skeleton loaders over spinners
- Micro-animations that don't block interaction

---

## Navigation Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  TOP BAR (Fixed)                                                │
│  ┌──────────┬─────────────────────────────────┬───────────────┐ │
│  │ Quinn ✨  │  [Search] ⌘K                    │ 🔔 👤 [New +] │ │
│  └──────────┴─────────────────────────────────┴───────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐  ┌─────────────────────────────────────────┐   │
│  │  SIDEBAR    │  │  MAIN CONTENT AREA                      │   │
│  │  (Collapsible)  │                                        │   │
│  │             │  │                                         │   │
│  │  🏠 Home    │  │                                         │   │
│  │  📄 Blueprints│ │                                         │   │
│  │  ✨ New Idea│  │                                         │   │
│  │  ─────────  │  │                                         │   │
│  │  🔧 Settings│  │                                         │   │
│  │  ❓ Help    │  │                                         │   │
│  │             │  │                                         │   │
│  │  ─────────  │  │                                         │   │
│  │  Recent:    │  │                                         │   │
│  │  • FoodTech │  │                                         │   │
│  │  • EduApp   │  │                                         │   │
│  │             │  │                                         │   │
│  └─────────────┘  └─────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Navigation Elements

| Element | Location | Purpose |
|---------|----------|---------|
| Logo | Top-left | Click → Home/Dashboard |
| Command Palette | Top-center | ⌘K / Ctrl+K for quick actions |
| Notifications | Top-right | Bell icon with badge count |
| User Avatar | Top-right | Profile dropdown menu |
| New Button | Top-right | Primary CTA → Start new blueprint |
| Sidebar | Left | Collapsible main navigation |
| Breadcrumbs | Content area top | Context awareness in nested views |

---

## User Journey Map

### Journey 1: First-Time User

```
Landing Page → Sign In → Onboarding (3 steps) → Dashboard (Empty) → New Blueprint Wizard
```

### Journey 2: Returning User

```
Sign In → Dashboard → Select Blueprint → Blueprint Detail → Edit/Export
```

### Journey 3: Quick Idea Capture

```
Dashboard → "New Idea" Button → Quick Capture Modal → Save Draft → Continue Later
```

### Journey 4: Full Blueprint Creation

```
New Blueprint → Idea Input → Market Analysis → Brand Generation → Requirements/PRD → GTM Strategy → Review & Export Manifest
```

---

## Screen Specifications

---

### Screen 1: Landing Page (`/`)

**Purpose**: Convert visitors into users. Explain Quinn's value proposition.

**Layout**: Full-width, scroll-based storytelling

```
┌─────────────────────────────────────────────────────────────────┐
│  NAVBAR                                                         │
│  ┌──────────┬───────────────────────────────┬─────────────────┐ │
│  │ Quinn ✨  │  Features  Pricing  About      │ [Sign In]      │ │
│  └──────────┴───────────────────────────────┴─────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  HERO SECTION (100vh)                                           │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                                             ││
│  │  🎭 [Animated 3D Element - Floating geometric shapes]       ││
│  │                                                             ││
│  │      "Turn Your Ideas Into                                  ││
│  │       Business Blueprints"                                  ││
│  │                                                             ││
│  │      Your AI co-pilot for transforming raw concepts         ││
│  │      into validated business strategies.                    ││
│  │                                                             ││
│  │      ┌──────────────────────────────────┐                   ││
│  │      │  🚀  Get Started Free            │                   ││
│  │      └──────────────────────────────────┘                   ││
│  │                                                             ││
│  │      No credit card required • Free forever tier            ││
│  │                                                             ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ↓ Scroll indicator                                             │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FEATURES SECTION                                               │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐            │
│  │🔍Market │  │🎨Brand  │  │📋PRD &  │  │🚀GTM    │            │
│  │Research │  │Identity │  │Features │  │Strategy │            │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘            │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  HOW IT WORKS (Step-by-step visual)                             │
│  1. Describe your idea → 2. AI research → 3. Generate brand     │
│  → 4. Define requirements → 5. Export manifest for Dexter       │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SOCIAL PROOF / TESTIMONIALS                                    │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FINAL CTA + FOOTER                                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Interactions**:
- Hero 3D element responds to mouse movement (parallax)
- Scroll-triggered animations for each section
- Sticky navbar after scrolling past hero

**Buttons**:
| Button | Style | Action |
|--------|-------|--------|
| Sign In | Ghost/outline | → `/auth/signin` |
| Get Started Free | Primary solid | → `/auth/signin` (then onboarding) |
| Learn More | Text link | Scroll to features |

---

### Screen 2: Sign In Page (`/auth/signin`)

**Purpose**: Authenticate users via Google OAuth. Simple, focused, trustworthy.

**Layout**: Split screen (desktop) / Single column (mobile)

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  ┌───────────────────────┬─────────────────────────────────────┐│
│  │                       │                                     ││
│  │  [Three.js animated   │       Welcome to Quinn ✨            ││
│  │   background with     │                                     ││
│  │   floating shapes     │       Sign in to start building     ││
│  │   and particles]      │       your business blueprint.      ││
│  │                       │                                     ││
│  │                       │       ┌─────────────────────────┐   ││
│  │                       │       │  🔷  Continue with Google│   ││
│  │                       │       └─────────────────────────┘   ││
│  │                       │                                     ││
│  │                       │       By continuing, you agree to   ││
│  │                       │       our Terms & Privacy Policy    ││
│  │                       │                                     ││
│  │                       │                                     ││
│  └───────────────────────┴─────────────────────────────────────┘│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**States**:
- **Default**: Fresh page load
- **Loading**: After clicking Google button (spinner overlay)
- **Error**: If OAuth fails (toast notification)

**Buttons**:
| Button | Style | Action |
|--------|-------|--------|
| Continue with Google | Primary + Google icon | Initiates OAuth flow |
| Terms | Text link | Opens modal |
| Privacy Policy | Text link | Opens modal |

---

### Screen 3: Onboarding Flow (`/onboarding`)

**Purpose**: Gather context about user and set expectations. Only shown to new users.

**Layout**: Centered card with step indicator

**Step 1 of 3: Welcome**
```
┌─────────────────────────────────────────────────────────────────┐
│                        Step 1 of 3                              │
│                        ●───○───○                                │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                                             ││
│  │       👋 Hey {firstName}!                                   ││
│  │                                                             ││
│  │       I'm Quinn, your ideation co-pilot.                    ││
│  │       I'll help you turn ideas into business blueprints.    ││
│  │                                                             ││
│  │       What brings you here today?                           ││
│  │                                                             ││
│  │       ┌─────────────────────────────────────────┐           ││
│  │       │ 💡 I have a startup idea                │           ││
│  │       └─────────────────────────────────────────┘           ││
│  │       ┌─────────────────────────────────────────┐           ││
│  │       │ 🔄 I'm pivoting an existing business    │           ││
│  │       └─────────────────────────────────────────┘           ││
│  │       ┌─────────────────────────────────────────┐           ││
│  │       │ 🎯 I'm exploring multiple concepts      │           ││
│  │       └─────────────────────────────────────────┘           ││
│  │       ┌─────────────────────────────────────────┐           ││
│  │       │ 🧪 Just curious / exploring             │           ││
│  │       └─────────────────────────────────────────┘           ││
│  │                                                             ││
│  │                                      [Continue →]           ││
│  │                                                             ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│                        Skip onboarding                          │
└─────────────────────────────────────────────────────────────────┘
```

**Step 2 of 3: Experience Level**
```
┌─────────────────────────────────────────────────────────────────┐
│                        Step 2 of 3                              │
│                        ●───●───○                                │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                                             ││
│  │       What's your entrepreneurial experience?               ││
│  │                                                             ││
│  │       ┌─────────────────────────────────────────┐           ││
│  │       │ 🌱 First-time founder                   │           ││
│  │       └─────────────────────────────────────────┘           ││
│  │       ┌─────────────────────────────────────────┐           ││
│  │       │ 🌿 Built something before               │           ││
│  │       └─────────────────────────────────────────┘           ││
│  │       ┌─────────────────────────────────────────┐           ││
│  │       │ 🌳 Serial entrepreneur                  │           ││
│  │       └─────────────────────────────────────────┘           ││
│  │       ┌─────────────────────────────────────────┐           ││
│  │       │ 🏢 Working in a company/corporate       │           ││
│  │       └─────────────────────────────────────────┘           ││
│  │                                                             ││
│  │       [← Back]                      [Continue →]            ││
│  │                                                             ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Step 3 of 3: Quick Tour Offer**
```
┌─────────────────────────────────────────────────────────────────┐
│                        Step 3 of 3                              │
│                        ●───●───●                                │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                                             ││
│  │       🎉 You're all set!                                    ││
│  │                                                             ││
│  │       Want a quick 30-second tour?                          ││
│  │                                                             ││
│  │       ┌─────────────────────────────────────────┐           ││
│  │       │  ▶️  Yes, show me around                │           ││
│  │       └─────────────────────────────────────────┘           ││
│  │                                                             ││
│  │       ┌─────────────────────────────────────────┐           ││
│  │       │  ⏭️  Skip, I'll explore myself          │           ││
│  │       └─────────────────────────────────────────┘           ││
│  │                                                             ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Interactions**:
- Single-select options with visual feedback on selection
- Smooth transition animation between steps
- Progress bar fills as user advances
- Optional confetti on completion

---

### Screen 4: Dashboard / Home (`/dashboard`)

**Purpose**: Central hub. Show all blueprints, quick actions, and recent activity.

**Layout**: Sidebar + main content grid

```
┌─────────────────────────────────────────────────────────────────┐
│  TOP BAR                                                        │
│  Quinn ✨     [🔍 Search blueprints... ⌘K]        🔔  👤  [+ New]│
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌───────────────────────────────────────────┐│
│  │ SIDEBAR      │  │                                           ││
│  │              │  │  Good morning, Alex! 👋                   ││
│  │ 🏠 Home      │  │                                           ││
│  │ 📄 Blueprints│  │  ┌─────────────────────────────────────┐  ││
│  │ ✨ New Idea  │  │  │  💡 QUICK CAPTURE                    │  ││
│  │ ────────     │  │  │                                     │  ││
│  │ RECENT       │  │  │  "I have an idea for..."            │  ││
│  │ • FoodTech   │  │  │                              [→]    │  ││
│  │ • EduApp     │  │  └─────────────────────────────────────┘  ││
│  │ • FinTools   │  │                                           ││
│  │ ────────     │  │  YOUR BLUEPRINTS (3)        [View All →]  ││
│  │ 🔧 Settings  │  │                                           ││
│  │ ❓ Help      │  │  ┌──────────┐ ┌──────────┐ ┌──────────┐   ││
│  │              │  │  │ FoodTech │ │ EduApp   │ │ FinTools │   ││
│  │ ────────     │  │  │ [Logo]   │ │ [Logo]   │ │ [Logo]   │   ││
│  │ 🌙/☀️ Theme  │  │  │ 🟢 Ready │ │ 🟡 Draft │ │ 🟢 Ready │   ││
│  │              │  │  │ Updated  │ │ Updated  │ │ Updated  │   ││
│  │              │  │  │ 2h ago   │ │ 3d ago   │ │ 1w ago   │   ││
│  │              │  │  └──────────┘ └──────────┘ └──────────┘   ││
│  │              │  │                                           ││
│  │              │  │  CONTINUE WHERE YOU LEFT OFF              ││
│  │              │  │  ┌─────────────────────────────────────┐  ││
│  │              │  │  │ 📍 FoodTech • Brand Identity        │  ││
│  │              │  │  │    You were generating logos...     │  ││
│  │              │  │  │                        [Continue →] │  ││
│  │              │  │  └─────────────────────────────────────┘  ││
│  │              │  │                                           ││
│  └──────────────┘  └───────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

**Blueprint Status**:
- 🟡 **Draft**: Still being worked on, some sections incomplete
- 🟢 **Ready**: All sections complete, ready to export manifest

**Empty State** (no blueprints):
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│          [Playful illustration of Quinn mascot]                 │
│                                                                 │
│          Let's build something amazing! 🚀                      │
│                                                                 │
│          Start your first blueprint and watch                   │
│          Quinn transform your idea into a strategy.             │
│                                                                 │
│          ┌──────────────────────────────┐                       │
│          │  ✨  Create Your First Idea  │                       │
│          └──────────────────────────────┘                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Buttons & Actions**:
| Element | Action |
|---------|--------|
| + New (top bar) | Opens new blueprint wizard |
| Quick Capture input | Focus → expands to modal |
| Blueprint Card | Click → Blueprint detail |
| View All | → `/blueprints` list view |
| Continue button | Resume last active section |
| Sidebar items | Navigate to respective pages |
| ⌘K | Open command palette |
| 🔔 | Open notifications panel |
| 👤 | User dropdown (settings, sign out) |

---

### Screen 5: New Blueprint Wizard (`/blueprints/new`)

**Purpose**: Guided multi-step flow for creating a complete business blueprint.

**Layout**: Full-screen wizard with progress sidebar

```
┌─────────────────────────────────────────────────────────────────┐
│  [← Back to Dashboard]                    Save Draft  |  Exit   │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌───────────────────────────────────────┐│
│  │ WIZARD PROGRESS  │  │                                       ││
│  │                  │  │  STEP 1: IDEA DISCOVERY               ││
│  │ ● Idea Discovery │  │                                       ││
│  │ ○ Market Intel   │  │  Tell me about your idea              ││
│  │ ○ Brand Identity │  │                                       ││
│  │ ○ Requirements   │  │  Quinn will help you refine and       ││
│  │ ○ GTM Strategy   │  │  structure your concept.              ││
│  │ ○ Review & Export│  │                                       ││
│  │                  │  │  ┌─────────────────────────────────┐  ││
│  │ ────────────     │  │  │                                 │  ││
│  │                  │  │  │  Describe your idea in a few    │  ││
│  │ Estimated time:  │  │  │  sentences. What problem does   │  ││
│  │ ~10 minutes      │  │  │  it solve? Who is it for?       │  ││
│  │                  │  │  │                                 │  ││
│  │ 💡 Tip:          │  │  │                                 │  ││
│  │ You can skip     │  │  └─────────────────────────────────┘  ││
│  │ steps and come   │  │                                       ││
│  │ back later!      │  │  [🎤 Use voice input]                 ││
│  │                  │  │                                       ││
│  │                  │  │  ┌─────────────────────────────────┐  ││
│  │                  │  │  │ 💡 Need inspiration? Try these: │  ││
│  │                  │  │  │ • "An app that helps..."        │  ││
│  │                  │  │  │ • "A marketplace for..."        │  ││
│  │                  │  │  │ • "A tool that automates..."    │  ││
│  │                  │  │  └─────────────────────────────────┘  ││
│  │                  │  │                                       ││
│  │                  │  │                  [Continue →]         ││
│  │                  │  │                                       ││
│  └──────────────────┘  └───────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

#### Wizard Steps Detail:

**Step 1: Idea Discovery**
- Free-form text input for idea description
- Voice input option
- AI refinement chat (Quinn asks clarifying questions)
- Output: Structured idea summary with problem/solution/audience

**Step 2: Market Intelligence**
```
┌─────────────────────────────────────────────────────────────────┐
│  STEP 2: MARKET INTELLIGENCE                                    │
│                                                                 │
│  Let me research the landscape for you...                       │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  🔍 Analyzing market...                    ████████░░ 80%   ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  COMPETITORS FOUND (5)                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ Comp A   │ │ Comp B   │ │ Comp C   │ │ +2 more  │           │
│  │ Strengths│ │ Strengths│ │ Strengths│ │          │           │
│  │ Weakneses│ │ Weakneses│ │ Weakneses│ │          │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
│                                                                 │
│  DOMAIN AVAILABILITY                                            │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  ✅ youridea.com      Available    $12/yr    [Reserve]      ││
│  │  ✅ youridea.io       Available    $40/yr    [Reserve]      ││
│  │  ❌ youridea.app      Taken                                 ││
│  │  ✅ getyouridea.com   Available    $12/yr    [Reserve]      ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  MARKET SIZE ESTIMATE                                           │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  TAM: $50B    SAM: $5B    SOM: $500M                        ││
│  │  [Interactive chart visualization]                          ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  SWOT ANALYSIS (AI-generated)                                   │
│  ┌──────────────────┬──────────────────┐                       │
│  │ Strengths        │ Weaknesses       │                       │
│  │ • First mover    │ • No brand yet   │                       │
│  ├──────────────────┼──────────────────┤                       │
│  │ Opportunities    │ Threats          │                       │
│  │ • Growing market │ • Big players    │                       │
│  └──────────────────┴──────────────────┘                       │
│                                                                 │
│  [← Back]                                  [Continue →]         │
└─────────────────────────────────────────────────────────────────┘
```

**Step 3: Brand Identity**
```
┌─────────────────────────────────────────────────────────────────┐
│  STEP 3: BRAND IDENTITY                                         │
│                                                                 │
│  Let's create your brand's visual identity.                     │
│                                                                 │
│  BRAND NAME SUGGESTIONS                                         │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐       │
│  │ Nexora    │ │ Vantage   │ │ Luminary  │ │ + Custom  │       │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘       │
│                                                                 │
│  LOGO GENERATION                                                │
│  Select a style:                                                │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                  │
│  │Modern│ │Playful│ │Luxury│ │Minimal│ │Bold  │                 │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘                  │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  [🎨 Generate Logos]                                        ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  GENERATED LOGOS (pick one or regenerate)                       │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                           │
│  │ [A]  │ │ [B]  │ │ [C]  │ │ [D]  │                           │
│  │ ○    │ │ ●    │ │ ○    │ │ ○    │                           │
│  └──────┘ └──────┘ └──────┘ └──────┘                           │
│                                                                 │
│  COLOR PALETTE (auto-generated, editable)                       │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                  │
│  │██████│ │██████│ │██████│ │██████│ │██████│                  │
│  │Primary│ │Second│ │Accent│ │BG    │ │Text  │                  │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘                  │
│                                                                 │
│  BRAND VOICE                                                    │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Tone: Professional yet approachable                         ││
│  │ Personality: Innovative, Trustworthy, Friendly              ││
│  │ Keywords: Empower, Simplify, Transform                      ││
│  │ [🔄 Regenerate]                                             ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  [← Back]                                  [Continue →]         │
└─────────────────────────────────────────────────────────────────┘
```

**Step 4: Requirements & PRD**
```
┌─────────────────────────────────────────────────────────────────┐
│  STEP 4: REQUIREMENTS & PRD                                     │
│                                                                 │
│  Let's define what needs to be built.                           │
│                                                                 │
│  CORE FEATURES (drag to prioritize)                             │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ ≡ User authentication           │ Must Have   │ Low        ││
│  │ ≡ Dashboard                     │ Must Have   │ Medium     ││
│  │ ≡ Payment processing            │ Should Have │ High       ││
│  │ ≡ Admin panel                   │ Could Have  │ Medium     ││
│  │ ≡ Mobile app                    │ Won't Have  │ High       ││
│  │                                                             ││
│  │ [+ Add custom feature]                                      ││
│  └─────────────────────────────────────────────────────────────┘│
│                Priority         Complexity                      │
│                                                                 │
│  USER STORIES (AI-generated, editable)                          │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ As a [user], I want to [action], so that [benefit]          ││
│  │ ────────────────────────────────────────────────────        ││
│  │ ✓ As a user, I want to sign up, so that I can...           ││
│  │ ✓ As a user, I want to create a profile...                 ││
│  │ ✓ As an admin, I want to view analytics...                 ││
│  │ [+ Add user story]                                          ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  TECHNICAL REQUIREMENTS                                         │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Scalability: [ Handle 10K+ users ]                          ││
│  │ Security:    [ GDPR compliant, SOC2 preferred ]             ││
│  │ Performance: [ <2s page load, 99.9% uptime ]                ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  TECH STACK RECOMMENDATIONS                                     │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Frontend: React/Next.js    Backend: Node.js/Python          ││
│  │ Database: PostgreSQL       Cloud: AWS/Vercel                ││
│  │ [🔄 Get alternative suggestions]                            ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  [← Back]                                  [Continue →]         │
└─────────────────────────────────────────────────────────────────┘
```

**Step 5: Go-to-Market Strategy**
```
┌─────────────────────────────────────────────────────────────────┐
│  STEP 5: GO-TO-MARKET STRATEGY                                  │
│                                                                 │
│  How will you position and acquire users?                       │
│                                                                 │
│  TARGET PERSONAS                                                │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │
│  │ 👩‍💼 Sarah    │ │ 👨‍💻 Mike     │ │ [+ Add]      │            │
│  │ Startup CEO  │ │ Tech Lead    │ │              │            │
│  │ Pain: Time   │ │ Pain: Tools  │ │              │            │
│  │ [Edit]       │ │ [Edit]       │ │              │            │
│  └──────────────┘ └──────────────┘ └──────────────┘            │
│                                                                 │
│  POSITIONING STATEMENT                                          │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ For [target audience] who [need], [Product] is a            ││
│  │ [category] that [key benefit]. Unlike [competitors],        ││
│  │ we [unique differentiator].                                 ││
│  │ [🔄 Regenerate]  [✏️ Edit]                                  ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  RECOMMENDED ACQUISITION CHANNELS                               │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐            │
│  │ 🐦 Twitter   │ │ 💼 LinkedIn  │ │ 📧 Email     │            │
│  │ High match   │ │ Medium match │ │ High match   │            │
│  │ Why: ...     │ │ Why: ...     │ │ Why: ...     │            │
│  └──────────────┘ └──────────────┘ └──────────────┘            │
│                                                                 │
│  PRICING STRATEGY SUGGESTIONS                                   │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ ○ Freemium (Free tier + paid upgrades)                      ││
│  │ ● SaaS Subscription ($X/mo)                                 ││
│  │ ○ Usage-based pricing                                       ││
│  │ ○ One-time purchase                                         ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  SUCCESS METRICS                                                │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ • Monthly Active Users (MAU)                                ││
│  │ • Customer Acquisition Cost (CAC)                           ││
│  │ • Monthly Recurring Revenue (MRR)                           ││
│  │ • Net Promoter Score (NPS)                                  ││
│  │ [+ Add custom metric]                                       ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  [← Back]                                  [Continue →]         │
└─────────────────────────────────────────────────────────────────┘
```

**Step 6: Review & Export Manifest**
```
┌─────────────────────────────────────────────────────────────────┐
│  STEP 6: REVIEW & EXPORT                                        │
│                                                                 │
│  🎉 Your business blueprint is complete!                        │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ BLUEPRINT SUMMARY                                           ││
│  │ ─────────────────────────────────────────────────────────   ││
│  │                                                             ││
│  │ [Logo]  FoodTech                                            ││
│  │         "AI-powered meal planning for busy families"        ││
│  │                                                             ││
│  │ ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐    ││
│  │ │✓ Idea    │ │✓ Market   │ │✓ Brand    │ │✓ PRD      │    ││
│  │ │ Complete │ │ Complete  │ │ Complete  │ │ Complete  │    ││
│  │ └───────────┘ └───────────┘ └───────────┘ └───────────┘    ││
│  │                                                             ││
│  │ Key Stats:                                                  ││
│  │ • Market Size: $5B SAM                                      ││
│  │ • Competitors: 5 identified                                 ││
│  │ • Features: 8 must-have, 4 nice-to-have                     ││
│  │ • Target personas: 2 defined                                ││
│  │                                                             ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  EXPORT OPTIONS                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                                             ││
│  │  ┌────────────────────┐  ┌────────────────────┐            ││
│  │  │ 📄 Download PDF    │  │ 🔗 Share Link      │            ││
│  │  │ Full blueprint     │  │ View-only access   │            ││
│  │  └────────────────────┘  └────────────────────┘            ││
│  │                                                             ││
│  │  ┌────────────────────────────────────────────┐            ││
│  │  │ 📦 EXPORT PROJECT MANIFEST (JSON)          │            ││
│  │  │                                            │            ││
│  │  │ Ready for Dexter to consume and create     │            ││
│  │  │ tickets, sprints, and resource allocation. │            ││
│  │  │                                            │            ││
│  │  │ [⬇️ Download manifest.json]                │            ││
│  │  └────────────────────────────────────────────┘            ││
│  │                                                             ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │           🚀  Save Blueprint & Go to Dashboard            │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  [← Back]                                                       │
└─────────────────────────────────────────────────────────────────┘
```

---

### Screen 6: Blueprint Detail View (`/blueprints/[id]`)

**Purpose**: View and edit a specific blueprint. Export manifest.

**Layout**: Tab-based navigation within blueprint

```
┌─────────────────────────────────────────────────────────────────┐
│  [← Blueprints]    FoodTech                  [📤] [📄] [🗑️]    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ [Overview] [Market] [Brand] [Requirements] [GTM] [Export]   ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                                             ││
│  │  OVERVIEW TAB CONTENT                                       ││
│  │                                                             ││
│  │  ┌──────────────────────────────────────────────────────┐  ││
│  │  │ [Logo]                                               │  ││
│  │  │                                                      │  ││
│  │  │ FoodTech                                             │  ││
│  │  │ "AI-powered meal planning for busy families"         │  ││
│  │  │                                                      │  ││
│  │  │ Status: 🟢 Ready to Export                           │  ││
│  │  │ Last Updated: 2 hours ago                            │  ││
│  │  └──────────────────────────────────────────────────────┘  ││
│  │                                                             ││
│  │  SECTIONS                                                   ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         ││
│  │  │ 💡 IDEA     │  │ 🔍 MARKET   │  │ 🎨 BRAND    │         ││
│  │  │ ✓ Complete  │  │ ✓ Complete  │  │ ✓ Complete  │         ││
│  │  │ [View/Edit] │  │ [View/Edit] │  │ [View/Edit] │         ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘         ││
│  │                                                             ││
│  │  ┌─────────────┐  ┌─────────────┐                          ││
│  │  │ 📋 PRD      │  │ 🚀 GTM      │                          ││
│  │  │ ✓ Complete  │  │ ✓ Complete  │                          ││
│  │  │ [View/Edit] │  │ [View/Edit] │                          ││
│  │  └─────────────┘  └─────────────┘                          ││
│  │                                                             ││
│  │  QUICK ACTIONS                                              ││
│  │  ┌─────────────────────────────────────────────────────┐   ││
│  │  │ [📦 Export Manifest]  [📄 Download PDF]  [🔗 Share] │   ││
│  │  └─────────────────────────────────────────────────────┘   ││
│  │                                                             ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

**Tab Views**:
- **Overview**: Summary, section status, quick actions
- **Market**: Competitor cards, domain status, SWOT, market charts
- **Brand**: Logo, color palette, typography, brand voice
- **Requirements**: Feature list, user stories, tech specs, PRD
- **GTM**: Personas, positioning, channels, pricing, metrics
- **Export**: Manifest preview, download options, share links

**Header Actions**:
| Icon | Action |
|------|--------|
| 📤 | Export manifest JSON |
| 📄 | Download PDF |
| 🗑️ | Delete (with confirmation) |

---

### Screen 7: Blueprints List (`/blueprints`)

**Purpose**: View all blueprints in list or grid format with filtering.

```
┌─────────────────────────────────────────────────────────────────┐
│  All Blueprints                              [+ New]            │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ [🔍 Search]  [Status ▼] [Sort ▼]  [📊 Grid] [≡ List]       ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  Filter: [All] [🟢 Ready] [🟡 Draft]                            │
│                                                                 │
│  GRID VIEW:                                                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ FoodTech │ │ EduApp   │ │ FinTools │ │ + New    │           │
│  │ [Logo]   │ │ [Logo]   │ │ [Logo]   │ │          │           │
│  │ 🟢 Ready │ │ 🟡 Draft │ │ 🟢 Ready │ │          │           │
│  │ Updated  │ │ Updated  │ │ Updated  │ │          │           │
│  │ 2h ago   │ │ 3d ago   │ │ 1w ago   │ │          │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### Screen 8: Settings (`/settings`)

**Purpose**: User preferences and account management.

```
┌─────────────────────────────────────────────────────────────────┐
│  Settings                                                       │
│                                                                 │
│  ┌──────────────┐  ┌───────────────────────────────────────────┐│
│  │ SECTIONS     │  │                                           ││
│  │              │  │  PROFILE                                  ││
│  │ 👤 Profile   │  │                                           ││
│  │ 🎨 Appearance│  │  ┌────┐                                   ││
│  │ 🔔 Notifs    │  │  │ 👤 │  Alex Johnson                     ││
│  │ 🔐 Security  │  │  └────┘  alex@email.com                   ││
│  │              │  │                                           ││
│  │              │  │  [Change photo]                           ││
│  │              │  │                                           ││
│  │              │  │  Display Name                             ││
│  │              │  │  ┌─────────────────────────────┐          ││
│  │              │  │  │ Alex Johnson                │          ││
│  │              │  │  └─────────────────────────────┘          ││
│  │              │  │                                           ││
│  │              │  │  Email (via Google)                       ││
│  │              │  │  alex@email.com                           ││
│  │              │  │                                           ││
│  │              │  │  [Save Changes]                           ││
│  │              │  │                                           ││
│  └──────────────┘  └───────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

**Sections**:
- **Profile**: Name, avatar, email
- **Appearance**: Theme (light/dark/auto), accent color
- **Notifications**: Email preferences, in-app alerts
- **Security**: Sessions, sign out everywhere

---

### Screen 9: Command Palette (`⌘K` / `Ctrl+K`)

**Purpose**: Power user quick access to any action.

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│      ┌─────────────────────────────────────────────────┐        │
│      │ 🔍 Search commands, blueprints, actions...      │        │
│      └─────────────────────────────────────────────────┘        │
│      ┌─────────────────────────────────────────────────┐        │
│      │ QUICK ACTIONS                                   │        │
│      │ ─────────────────────────────────────────────── │        │
│      │ ✨ Create new blueprint                  ⌘N     │        │
│      │ 🏠 Go to dashboard                       ⌘D     │        │
│      │ 🔧 Open settings                         ⌘,     │        │
│      │ ─────────────────────────────────────────────── │        │
│      │ RECENT BLUEPRINTS                               │        │
│      │ ─────────────────────────────────────────────── │        │
│      │ 📄 FoodTech                                     │        │
│      │ 📄 EduApp                                       │        │
│      │ 📄 FinTools                                     │        │
│      └─────────────────────────────────────────────────┘        │
│                                                                 │
│      Press ESC to close                                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Library

### Buttons

| Type | Usage | Example |
|------|-------|---------|
| Primary | Main CTA | `[🚀 Get Started]` |
| Secondary | Alternative action | `[Save Draft]` |
| Ghost | Tertiary/subtle | `[Skip]` |
| Destructive | Delete/cancel | `[🗑️ Delete]` |
| Icon | Compact actions | `[⚙️]` `[📤]` |

### Cards

| Type | Usage |
|------|-------|
| Blueprint Card | Grid display of blueprints |
| Feature Card | Display a capability |
| Stat Card | Numerical data display |
| Section Card | Clickable blueprint section |

### Inputs

| Type | Usage |
|------|-------|
| Text Input | Single line entry |
| Text Area | Multi-line (idea description) |
| Select | Dropdown choices |
| Multi-select | Tags, categories |
| Toggle | On/off settings |
| Slider | Range values |

### Feedback

| Type | Usage |
|------|-------|
| Toast | Temporary notifications |
| Modal | Confirmations, forms |
| Tooltip | Hover help text |
| Progress Bar | Section completion |
| Skeleton | Content loading state |
| Empty State | No data illustration |

---

## Interaction Patterns

### Loading States

1. **Page Load**: Skeleton screens matching layout
2. **Button Load**: Spinner inside button, disabled state
3. **AI Generation**: Animated progress with status text
4. **Data Fetch**: Skeleton cards/lists

### Transitions

1. **Page Transition**: Fade + subtle slide (200ms)
2. **Modal Open**: Scale up from center (150ms)
3. **Sidebar Collapse**: Width animation (200ms)
4. **Card Hover**: Subtle lift shadow (150ms)

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘K` / `Ctrl+K` | Command palette |
| `⌘N` / `Ctrl+N` | New blueprint |
| `⌘D` / `Ctrl+D` | Go to dashboard |
| `⌘,` / `Ctrl+,` | Settings |
| `Esc` | Close modal/palette |
| `?` | Show shortcuts help |

### Gestures (Mobile)

- **Swipe left**: Archive/delete blueprint
- **Pull down**: Refresh dashboard
- **Long press**: Context menu on cards

---

## Responsive Behavior

### Breakpoints

| Name | Width | Layout Changes |
|------|-------|----------------|
| Mobile | < 640px | Single column, bottom nav |
| Tablet | 640-1024px | Collapsible sidebar |
| Desktop | > 1024px | Full sidebar, multi-column |

### Mobile Navigation

```
┌─────────────────────────────────────────────────────────────────┐
│  Quinn ✨                                    [🔔] [👤]          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│                    MAIN CONTENT                                 │
│                    (Full width)                                 │
│                                                                 │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐              │
│  │ 🏠   │  │ 📄   │  │ ✨   │  │ 🔧   │  │ ···  │              │
│  │ Home │  │Blueprints│ │ New  │  │Settings│ │ More │           │
│  └──────┘  └──────┘  └──────┘  └──────┘  └──────┘              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Animation Guidelines

### Three.js 3D Elements

**Where to use:**
- Landing page hero (floating shapes)
- Sign-in page background
- Empty states (playful 3D illustrations)
- Blueprint completion celebrations

**Principles:**
- Performance budget: < 16ms frame time
- Mobile: Reduce complexity or use 2D fallback
- Interaction: Respond to mouse/touch gently
- Don't distract from core content

### Framer Motion Micro-interactions

**Standard animations:**
- Entrance: `fadeIn` + `slideUp` (200ms)
- Exit: `fadeOut` (150ms)
- Hover: `scale(1.02)` (100ms)
- Press: `scale(0.98)` (50ms)
- Success: `bounceIn` with confetti
- Error: `shake` (300ms)

**Stagger patterns:**
- List items: 50ms delay between each
- Grid cards: 30ms delay, row by row
- Dashboard sections: 100ms delay

---

## Error Handling

### Error States

| Scenario | Handling |
|----------|----------|
| Network error | Toast + retry button |
| Auth expired | Redirect to sign-in |
| 404 Not Found | Custom illustrated page |
| 500 Server Error | Friendly error page + support link |
| Validation error | Inline field messages |
| AI generation fail | Retry option + fallback |

### Empty States

Each empty state includes:
1. Playful illustration
2. Explanatory headline
3. Brief description
4. Primary action button

---

## Accessibility Checklist

- [ ] Color contrast WCAG AA (4.5:1 for text)
- [ ] Focus indicators on all interactive elements
- [ ] Keyboard navigation for all flows
- [ ] Screen reader announcements for dynamic content
- [ ] Reduced motion support (`prefers-reduced-motion`)
- [ ] Alt text for all images
- [ ] Proper heading hierarchy
- [ ] Skip to main content link
- [ ] Form labels and error messages
- [ ] Touch targets minimum 44x44px

---

## Quinn → Dexter Handoff

The **Project Manifest** is the bridge between Quinn (ideation) and Dexter (execution).

### Manifest Contains:
- Complete idea/problem/solution definition
- Market research data (competitors, SWOT, market size)
- Brand identity (logo, colors, voice)
- PRD (features, user stories, tech requirements)
- GTM strategy (personas, channels, pricing, metrics)

### Dexter Consumes Manifest For:
- Generate Jira/GitHub tickets from user stories
- Create sprint plans based on feature priorities
- Assign resources based on tech stack requirements
- Track execution against the defined success metrics

---

_Document Version: 2.0 | Last Updated: March 2, 2026_
