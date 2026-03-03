# Quinn — Development Roadmap

> **Quinn: The Ideation & Strategy Architect**  
> _Your CEO's Co-pilot for transforming raw ideas into business blueprints._

**Scope**: Quinn handles **ideation and strategy ONLY**. Execution, task management, sprints, and resource allocation are handled by **Dexter** (separate product).

**Final Output**: A structured **Project Manifest** (JSON) that Dexter consumes for execution.

---

## Phase 0: Foundation & Project Setup ✅

- [x] Initialize Next.js 14+ project with App Router
- [x] Configure TypeScript with strict mode
- [x] Set up Tailwind CSS with custom design system
- [x] Install and configure Supabase client
- [x] Set up environment variables structure
- [x] Create base layout with responsive viewport
- [x] Configure custom fonts (distinctive, non-generic)
- [x] Set up color palette CSS variables
- [x] Install Framer Motion for animations
- [x] Install Three.js and React Three Fiber (available for future use)

---

## Phase 1: Authentication & User Management ✅

- [x] Configure Supabase Auth with Google OAuth provider
- [x] Create auth callback route handler
- [x] Build sign-in page with clean UI
- [x] Implement persistent session management
- [x] Create auth context/provider for app-wide state
- [x] Build user profile database schema (Supabase)
- [x] Create protected route middleware
- [x] Build user avatar/profile dropdown component
- [x] Add sign-out functionality
- [x] Implement onboarding flow for new users

---

## Phase 2: Core UI Shell & Navigation ✅

- [x] Design and build animated sidebar navigation
- [x] Create dashboard layout with fluid transitions
- [x] Build top navigation bar with user controls
- [x] Implement page transition animations
- [x] Create loading states with branded animations
- [x] Build toast/notification system
- [x] Design empty states with playful illustrations
- [x] Create responsive mobile navigation (bottom nav)
- [x] Add keyboard shortcuts (Cmd+K command palette)
- [x] Build settings page shell

---

## Phase 3: Idea Input & AI Discovery ✅

- [x] Create "New Blueprint" wizard flow (6-step wizard)
- [x] Integrate Gemini 2.5 Flash for idea analysis
- [x] Build two-phase AI architecture (Google Search grounding → JSON schema output)
- [x] Design idea input form with smart suggestions
- [x] Create AI Assistant component for inline suggestions
- [x] Build blueprint history/saved blueprints list (/dashboard/blueprints)
- [x] Implement auto-save (draft on create, debounced save on data change, save on step change)
- [x] Add AI-powered suggestions (names, SWOT, features, value props, audiences)
- [x] Build blueprint search and filter functionality
- [x] Deep market research with real-time Google Search
- [x] Competitor data with funding info display
- [x] AI Value Page Generator (value prop, features, pricing)
- [x] Optional context fields for AI research prompts

---

## Phase 4: Market Intelligence Engine (Current)

- [x] Integrate Google Search API for competitor research (via Gemini grounding)
- [x] Build competitor analysis display with expandable cards
- [x] Domain availability checking API (/api/domains/check)
- [x] Domain check hook (useDomainCheck)
- [x] Build domain suggestions UI component in Brand step
- [x] Build TAM/SAM/SOM calculator UI (in market analysis)
- [x] Add export functionality for research data (JSON export)
- [ ] Create market trends visualization (charts/graphs)
- [ ] Design competitive landscape visual map

---

## Phase 5: Brand & Identity Synthesis

- [x] Build domain availability display in wizard
- [ ] Integrate Gemini for logo concept generation
- [ ] Build logo generation wizard with style options
- [ ] Create logo preview gallery with variations
- [ ] Build color palette generator
- [ ] Design color palette preview component
- [ ] Create brand voice analyzer/generator
- [ ] Build typography recommendations engine
- [ ] Design brand kit preview/export page
- [ ] Create moodboard generator
- [ ] Add SVG logo download/export functionality

---

## Phase 6: Requirements & PRD Generator

- [ ] Build user story generator with AI assistance
- [ ] Create feature prioritization matrix (MoSCoW)
- [ ] Design technical constraints input form
- [ ] Build non-functional requirements wizard
- [ ] Create security considerations generator
- [ ] Design scalability requirements input
- [ ] Build tech stack recommendations engine
- [ ] Create PRD (Product Requirements Document) generator
- [ ] Design feature list with descriptions
- [ ] Build estimation suggestions (complexity, not timelines)

---

## Phase 7: Go-to-Market Strategy Module

- [ ] Build target audience persona generator
- [ ] Create user acquisition channel recommender
- [ ] Design positioning statement generator
- [ ] Build marketing messaging AI assistant
- [ ] Create competitive differentiation summary
- [ ] Design pricing strategy suggestions
- [ ] Build launch strategy recommendations
- [ ] Create key metrics/KPI suggestions
- [ ] Design success criteria definition tool

---

## Phase 8: Project Manifest & Export

- [ ] Define Project Manifest JSON schema
- [ ] Build manifest preview component
- [ ] Create manifest validation system
- [ ] Design blueprint summary view (all sections)
- [ ] Build PDF export for complete blueprint
- [ ] Create JSON export for Dexter handoff
- [ ] Design shareable blueprint links
- [ ] Build blueprint versioning (save iterations)
- [ ] Create blueprint duplication feature
- [ ] Add blueprint archival system

---

## Phase 9: Polish & Production Readiness

- [ ] Comprehensive accessibility audit (WCAG 2.1)
- [ ] Performance optimization (Core Web Vitals)
- [ ] SEO optimization for public pages
- [ ] Error boundary implementation
- [ ] Rate limiting for API routes
- [ ] Add comprehensive loading skeletons
- [ ] Mobile responsiveness final pass
- [ ] Cross-browser testing
- [ ] Create 404 and error pages with personality
- [ ] Build help/docs section
- [ ] Implement analytics tracking
- [ ] Set up monitoring and alerting
- [ ] Production environment configuration
- [ ] Deploy to Vercel/production

---

## Backlog / Nice-to-Have

- [ ] 3D animated background for sign-in page (Three.js)
- [ ] Add tags/categories system for blueprints
- [ ] Blueprint templates for common SaaS types
- [ ] Collaborative editing (real-time)
- [ ] AI chat interface for freeform ideation
- [ ] Integration with external tools (Notion, Figma, etc.)

---

## Project Manifest Schema (Output for Dexter)

```json
{
  "manifestVersion": "1.0",
  "generatedAt": "ISO-8601 timestamp",
  "project": {
    "id": "uuid",
    "name": "string",
    "tagline": "string",
    "description": "string",
    "problemStatement": "string",
    "targetAudience": "string"
  },
  "marketIntelligence": {
    "competitors": [{ "name": "", "url": "", "funding": "", "strengths": [], "weaknesses": [] }],
    "marketSize": { "tam": "", "sam": "", "som": "" },
    "swotAnalysis": { "strengths": [], "weaknesses": [], "opportunities": [], "threats": [] },
    "domainSuggestions": [{ "domain": "", "available": true, "price": "" }]
  },
  "brandIdentity": {
    "name": "string",
    "logoUrl": "string",
    "colorPalette": { "primary": "", "secondary": "", "accent": "", "background": "", "text": "" },
    "typography": { "heading": "", "body": "" },
    "brandVoice": { "tone": "", "personality": [], "keywords": [] }
  },
  "requirements": {
    "userStories": [{ "id": "", "persona": "", "action": "", "benefit": "", "priority": "" }],
    "features": [{ "id": "", "name": "", "description": "", "priority": "", "complexity": "" }],
    "technicalConstraints": [],
    "nonFunctionalRequirements": { "scalability": "", "security": "", "performance": "" },
    "techStackRecommendations": []
  },
  "goToMarket": {
    "positioningStatement": "string",
    "targetPersonas": [{ "name": "", "description": "", "painPoints": [], "goals": [] }],
    "acquisitionChannels": [],
    "pricingStrategy": "string",
    "successMetrics": [],
    "launchStrategy": "string"
  }
}
```

---

## Tech Stack Reference

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16+ (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + CSS Variables |
| Database & Auth | Supabase |
| AI (Text) | Gemini 2.5 Flash (two-phase: grounding + structured output) |
| AI (Images) | Gemini 2.5 Flash Image (planned) |
| Animations | Framer Motion |
| 3D (optional) | Three.js / React Three Fiber |
| Icons | Lucide React |
| Charts | Recharts (planned) |

---

## Quinn vs Dexter Boundary

| Aspect | Quinn (This Repo) | Dexter (Separate Repo) |
|--------|-------------------|------------------------|
| **Purpose** | Ideation & Strategy | Execution & Operations |
| **Output** | Project Manifest JSON | Tickets, Sprints, Reports |
| **Interaction** | Founder/CEO | Dev Team (Human/AI) |
| **Metrics** | Business viability | Velocity & utilization |
| **Features** | Market research, Brand, PRD, GTM strategy | Resource allocation, Jira/GitHub, Burn-down |

---

## Design Principles

1. **Playful but Professional** — Warm, approachable UI with business credibility
2. **Delightful Micro-interactions** — Every click should feel rewarding
3. **Progressive Disclosure** — Don't overwhelm; reveal complexity gradually
4. **Conversational UX** — Quinn assists WITH you, not AT you
5. **AI-First** — Reduce typing, maximize AI assistance

---

_Last Updated: March 2, 2026_
