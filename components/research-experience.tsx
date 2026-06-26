"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import discussionIcon from "@/components/ui/discussion-svgrepo-com.svg";
import reviewIcon from "@/components/ui/gui-review-svgrepo-com.svg";
import xIcon from "@/components/ui/icons8-x-logo.svg";
import logoMark from "@/components/ui/logo.png";
import redditIcon from "@/components/ui/reddit-svgrepo-com.svg";
import webIcon from "@/components/ui/web-page-website-svgrepo-com.svg";
import { ResearchPrompt } from "@/components/research-prompt";
import { ThemeController } from "@/components/theme-controller";
import { PromptInputBox } from "@/components/ui/ai-prompt-box";

type Thread = {
  id: string;
  title: string;
  query: string;
  originalQuery: string;
  previousQuery?: string;
  createdAt: string;
  sources: string[];
  followUps?: FollowUp[];
  starred?: boolean;
  folder?: string;
};

type FollowUp = {
  id: string;
  query: string;
  sources: string[];
};

type AuthMode = "login" | "signup";
type WorkspaceView = "research" | "settings";

type PendingResearch = {
  message: string;
  files?: File[];
};

const proofPoints = [
  "X, Reddit, and web sources",
  "Forums and reviews",
  "Source-backed AI answers"
];

const evidenceItems = [
  {
    source: "X discussion",
    title: "Teams want faster research, but still need visible proof.",
    signal: "42 replies",
    tone: "Demand signal"
  },
  {
    source: "Forum thread",
    title: "Manual source reading is slow, but teams trust raw quotes.",
    signal: "318 reactions",
    tone: "Workflow pain"
  },
  {
    source: "Review cluster",
    title: "Positioning needs exact customer language, not generic summaries.",
    signal: "19 sources",
    tone: "Messaging insight"
  }
];

const plans = [
  {
    name: "Starter",
    detail: "For validating one market or idea.",
    price: "$0",
    cadence: "forever",
    cta: "Start free",
    featured: false,
    features: ["10 research runs", "Public source summaries", "Saved chat history"]
  },
  {
    name: "Pro",
    detail: "For product teams researching every week.",
    price: "$29",
    cadence: "per month",
    cta: "Get Pro",
    featured: true,
    features: ["Unlimited research threads", "X, Reddit, forums, reviews, and web", "Evidence-backed answers"]
  },
  {
    name: "Team",
    detail: "For agencies and teams sharing research.",
    price: "$79",
    cadence: "per month",
    cta: "Talk to sales",
    featured: false,
    features: ["Shared notebooks", "Team source library", "Priority research workflows"]
  }
];

const sourceTypes = ["X", "Reddit", "Forums", "Reviews", "Web"];
const followUps = ["Compare sources", "Find objections", "Extract exact phrases"];
const folders = ["Demand validation", "Competitor research", "Product ideas"];

const initialThreads: Thread[] = [
  {
    id: "history-1",
    title: "AI note-taking demand",
    query: "What are people saying about AI note-taking tools across X, Reddit, forums, and reviews?",
    originalQuery:
      "What are people saying about AI note-taking tools across X, Reddit, forums, and reviews?",
    createdAt: "Earlier today",
    sources: sourceTypes,
    starred: true,
    folder: "Demand validation"
  },
  {
    id: "history-2",
    title: "Market research tools",
    query: "What are the strongest pain points people mention about existing market research tools?",
    originalQuery:
      "What are the strongest pain points people mention about existing market research tools?",
    createdAt: "Yesterday",
    sources: ["Reddit", "Reviews", "Web"],
    folder: "Competitor research"
  },
  {
    id: "history-3",
    title: "Founder buying objections",
    query: "Which objections stop founders from buying customer research software?",
    originalQuery: "Which objections stop founders from buying customer research software?",
    createdAt: "Last week",
    sources: ["X", "Forums", "Web"],
    folder: "Product ideas"
  }
];

function titleFromQuery(query: string) {
  return query
    .replace(/[?.!]+$/g, "")
    .split(" ")
    .slice(0, 5)
    .join(" ");
}

function createThread(query: string, hasAttachment: boolean): Thread {
  return {
    id: `thread-${Date.now()}`,
    title: titleFromQuery(query),
    query,
    originalQuery: query,
    createdAt: "Just now",
    sources: hasAttachment ? [...sourceTypes, "Attachment"] : sourceTypes
  };
}

function getChatRouteId(pathname: string | null) {
  if (!pathname?.startsWith("/chat/")) return null;
  return decodeURIComponent(pathname.replace(/^\/chat\//, "").split("/")[0] || "");
}

function LogoMark({ className = "brand-mark" }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <img src={logoMark.src} alt="" />
    </span>
  );
}

function SourceIconNode({
  className,
  icon,
  label
}: {
  className: string;
  icon: { src: string };
  label: string;
}) {
  return (
    <span className={`coverage-node ${className}`}>
      <img src={icon.src} alt="" />
      <span>{label}</span>
    </span>
  );
}

function Icon({
  name
}: {
  name:
    | "panel"
    | "plus"
    | "search"
    | "library"
    | "edit"
    | "settings"
    | "share"
    | "pin"
    | "star"
    | "folder-add"
    | "trash"
    | "chevron"
    | "chevron-down"
}) {
  const path = {
    panel: "M4 5h16v14H4z M9 5v14",
    plus: "M12 5v14M5 12h14",
    search: "m21 21-4.3-4.3M10.8 18a7.2 7.2 0 1 1 0-14.4 7.2 7.2 0 0 1 0 14.4Z",
    library: "M5 5h5v5H5z M14 5h5v5h-5z M5 14h5v5H5z M14 14h5v5h-5z",
    edit: "M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z",
    share: "M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13",
    pin: "M12 17v5M8 3h8l-1 7 3 3v2H6v-2l3-3-1-7Z",
    star:
      "m12 3.8 2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.7-5 2.7 1-5.6-4.1-4 5.6-.8L12 3.8Z",
    "folder-add":
      "M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5Z M12 11v5M9.5 13.5h5",
    trash: "M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3",
    chevron: "m9 6 6 6-6 6",
    "chevron-down": "m6 9 6 6 6-6",
    settings:
      "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z M19 12h2M3 12h2M12 3v2M12 19v2M17 5.6l1.4-1.4M5.6 18.4 7 17M18.4 18.4 17 17M5.6 5.6 7 7"
  }[name];

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="workspace-icon">
      <path d={path} />
    </svg>
  );
}

export function ResearchExperience() {
  const router = useRouter();
  const pathname = usePathname();
  const [threads, setThreads] = useState(initialThreads);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [pendingResearch, setPendingResearch] = useState<PendingResearch | null>(null);
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>("research");

  useEffect(() => {
    const authenticated = window.localStorage.getItem("eginta-authenticated") === "true";
    setIsAuthenticated(authenticated);
    setSidebarCollapsed(window.matchMedia("(max-width: 720px)").matches);

    if (!authenticated && (pathname?.startsWith("/chat") || pathname === "/settings")) {
      setAuthMode("login");
    }
  }, [pathname]);

  const activeThread = threads.find((thread) => thread.id === activeId) ?? null;
  const isChatRoute = pathname === "/chat" || pathname?.startsWith("/chat/");
  const isSettingsRoute = pathname === "/settings";
  const routeChatId = getChatRouteId(pathname);

  useEffect(() => {
    if (!isAuthenticated) return;

    if (isSettingsRoute) {
      setWorkspaceOpen(true);
      setWorkspaceView("settings");
      setAuthMode(null);
      setActiveId(null);
      return;
    }

    if (!isChatRoute) return;

    setWorkspaceOpen(true);
    setWorkspaceView("research");
    setAuthMode(null);
    setActiveId(routeChatId);
  }, [isAuthenticated, isChatRoute, isSettingsRoute, routeChatId]);

  const filteredThreads = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return threads;
    return threads.filter((thread) =>
      `${thread.title} ${thread.query}`.toLowerCase().includes(term)
    );
  }, [search, threads]);

  const beginResearch = (message: string, files?: File[]) => {
    const nextThread = createThread(message, Boolean(files?.length));
    setThreads((current) => [nextThread, ...current]);
    setActiveId(nextThread.id);
    setWorkspaceOpen(true);
    setWorkspaceView("research");
    router.push(`/chat/${encodeURIComponent(nextThread.id)}`);
  };

  const startResearch = (message: string, files?: File[]) => {
    if (!isAuthenticated) {
      setPendingResearch({ message, files });
      setAuthMode("signup");
      return;
    }

    beginResearch(message, files);
  };

  const completeAuth = () => {
    setIsAuthenticated(true);
    window.localStorage.setItem("eginta-authenticated", "true");
    setAuthMode(null);

    if (pendingResearch) {
      beginResearch(pendingResearch.message, pendingResearch.files);
      setPendingResearch(null);
      return;
    }

    const targetId = routeChatId ?? threads[0]?.id ?? null;
    setActiveId(targetId);
    setWorkspaceOpen(true);
    setWorkspaceView("research");
    router.push(targetId ? `/chat/${encodeURIComponent(targetId)}` : "/chat");
  };

  const openWorkspace = () => {
    if (isAuthenticated) {
      setWorkspaceOpen(true);
      setWorkspaceView("research");
      const targetId = activeId ?? threads[0]?.id ?? null;
      setActiveId(targetId);
      router.push(targetId ? `/chat/${encodeURIComponent(targetId)}` : "/chat");
      return;
    }

    setAuthMode("login");
  };

  const openHome = () => {
    setWorkspaceOpen(false);
    setWorkspaceView("research");
    setActiveId(null);
    setAuthMode(null);
    setPendingResearch(null);
    router.push("/");
  };

  const logout = () => {
    window.localStorage.removeItem("eginta-authenticated");
    setIsAuthenticated(false);
    setWorkspaceOpen(false);
    setWorkspaceView("research");
    setActiveId(null);
    setAuthMode(null);
    setPendingResearch(null);
    router.push("/");
  };

  const clearResearchHistory = () => {
    setThreads([]);
    setActiveId(null);
    setWorkspaceView("settings");
  };

  const updateThread = (thread: Thread) => {
    setThreads((current) => current.map((item) => (item.id === thread.id ? thread : item)));
  };

  const patchThread = (id: string, patch: Partial<Thread>) => {
    setThreads((current) =>
      current.map((thread) => (thread.id === id ? { ...thread, ...patch } : thread))
    );
  };

  const deleteThread = (id: string) => {
    const nextActiveId = threads.find((thread) => thread.id !== id)?.id ?? null;
    setThreads((current) => current.filter((thread) => thread.id !== id));
    if (id === activeId) {
      setActiveId(nextActiveId);
      router.push(nextActiveId ? `/chat/${encodeURIComponent(nextActiveId)}` : "/chat");
    }
  };

  const appendFollowUp = (message: string, files?: File[]) => {
    if (!activeThread) {
      beginResearch(message, files);
      return;
    }
    const nextFollowUp: FollowUp = {
      id: `follow-up-${Date.now()}`,
      query: message,
      sources: files?.length ? [...activeThread.sources, "Attachment"] : activeThread.sources
    };

    setThreads((current) =>
      current.map((thread) =>
        thread.id === activeThread.id
          ? {
              ...thread,
              followUps: [...(thread.followUps ?? []), nextFollowUp]
            }
          : thread
      )
    );
  };

  if (isAuthenticated && (workspaceOpen || activeThread || isSettingsRoute)) {
    return (
      <ResearchWorkspace
        activeThread={activeThread}
        threads={filteredThreads}
        allThreads={threads}
        view={workspaceView}
        search={search}
        sidebarCollapsed={sidebarCollapsed}
        onSearchChange={setSearch}
        onToggleSidebar={() => setSidebarCollapsed((value) => !value)}
        onHome={openHome}
        onOpenSettings={() => {
          setWorkspaceView("settings");
          setWorkspaceOpen(true);
          router.push("/settings");
          if (window.matchMedia("(max-width: 720px)").matches) {
            setSidebarCollapsed(true);
          }
        }}
        onNewChat={() => {
          setWorkspaceView("research");
          setActiveId(null);
          setWorkspaceOpen(true);
          router.push("/chat");
          if (window.matchMedia("(max-width: 720px)").matches) {
            setSidebarCollapsed(true);
          }
        }}
        onSelectThread={(id) => {
          setWorkspaceView("research");
          setActiveId(id);
          router.push(`/chat/${encodeURIComponent(id)}`);
          if (window.matchMedia("(max-width: 720px)").matches) {
            setSidebarCollapsed(true);
          }
        }}
        onUpdateThread={updateThread}
        onPatchThread={patchThread}
        onDeleteThread={deleteThread}
        onClearHistory={clearResearchHistory}
        onLogout={logout}
        onSendFollowUp={appendFollowUp}
      />
    );
  }

  if (authMode) {
    return (
      <AuthExperience
        mode={authMode}
        pendingResearch={pendingResearch}
        onModeChange={setAuthMode}
        onBack={openHome}
        onComplete={completeAuth}
      />
    );
  }

  return (
    <LandingExperience
      isAuthenticated={isAuthenticated}
      onLogin={() => setAuthMode("login")}
      onSignup={() => setAuthMode("signup")}
      onChatNow={openWorkspace}
      onSubmit={startResearch}
    />
  );
}

function LandingExperience({
  isAuthenticated,
  onLogin,
  onSignup,
  onChatNow,
  onSubmit
}: {
  isAuthenticated: boolean;
  onLogin: () => void;
  onSignup: () => void;
  onChatNow: () => void;
  onSubmit: (message: string, files?: File[]) => void;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Eginta home">
          <LogoMark />
          <span className="brand-wordmark">Eginta</span>
        </a>

        <button
          className="landing-mobile-menu"
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        {mobileMenuOpen && (
          <div className="landing-mobile-panel">
            <a href="#why" onClick={() => setMobileMenuOpen(false)}>
              Why Eginta
            </a>
            <a href="#workflow" onClick={() => setMobileMenuOpen(false)}>
              Workflow
            </a>
            <a href="#evidence" onClick={() => setMobileMenuOpen(false)}>
              Evidence
            </a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>
              Pricing
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                isAuthenticated ? onChatNow() : onLogin();
              }}
            >
              {isAuthenticated ? "Chat now" : "Login"}
            </button>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignup();
                }}
              >
                Sign up
              </button>
            )}
          </div>
        )}

        <nav className="nav-links" aria-label="Primary navigation">
          <a href="#why">Why Eginta</a>
          <a href="#workflow">Workflow</a>
          <a href="#evidence">Evidence</a>
          <a href="#pricing">Pricing</a>
        </nav>

        <div className="landing-actions">
          {isAuthenticated ? (
            <button className="primary-nav-action" type="button" onClick={onChatNow}>
              Chat now
            </button>
          ) : (
            <>
              <button className="secondary-nav-action" type="button" onClick={onLogin}>
                Login
              </button>
              <button className="primary-nav-action" type="button" onClick={onSignup}>
                Sign up
              </button>
            </>
          )}
          <ThemeController />
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <h1>Research what your market is actually saying.</h1>
          <p>
            Eginta turns posts, comments, reviews, threads, and web sources into clear
            answers for product research, positioning, and demand validation.
          </p>
        </div>

        <ResearchPrompt onSubmit={onSubmit} />

        <div className="proof-strip" aria-label="Research output includes">
          {proofPoints.map((point) => (
            <span key={point}>{point}</span>
          ))}
        </div>
      </section>

      <section className="insight-gallery" aria-label="Research examples">
        {evidenceItems.map((item, index) => (
          <article key={item.title} className={`insight-card tone-${index + 1}`}>
            <span>{item.source}</span>
            <h3>{item.tone}</h3>
            <p>{item.title}</p>
            <small>{item.signal}</small>
          </article>
        ))}
      </section>

      <section className="why-bento-section" id="why" aria-labelledby="why-bento-title">
        <div className="why-bento-header">
          <span className="section-kicker">Why Eginta</span>
          <h2 id="why-bento-title">Research that keeps every decision close to evidence.</h2>
          <p>
            Eginta does more than summarize. It scans public conversations, ranks the real
            signals, and keeps the source trail visible so your team can move without guessing.
          </p>
        </div>

        <div className="why-bento-grid">
          <article className="why-bento-card why-bento-card-light signal-card">
            <div className="signal-visual" aria-hidden="true">
              <div className="signal-window">
                <div className="signal-window-bar">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="signal-query">
                  <span>AI note-taking tools</span>
                  <strong>Demand scan</strong>
                </div>
                <div className="signal-rows">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
              <div className="signal-chart">
                <span className="signal-axis x" />
                <span className="signal-axis y" />
                <span className="signal-fill" />
                <svg className="signal-line" viewBox="0 0 220 150" aria-hidden="true">
                  <path d="M12 124 C58 104 91 88 120 63 C148 39 178 24 208 14" />
                </svg>
                <span className="signal-point point-one" />
                <span className="signal-point point-two" />
                <span className="signal-badge">+38% intent</span>
              </div>
            </div>
            <div className="why-bento-copy">
              <h3>Confidence before roadmap calls</h3>
              <p>
                Spot repeated pain, buying intent, and objections before you commit product,
                positioning, or launch decisions.
              </p>
            </div>
          </article>

          <article className="why-bento-card why-bento-card-dark coverage-card">
            <div className="coverage-visual" aria-hidden="true">
              <span className="coverage-ring ring-one" />
              <span className="coverage-ring ring-two" />
              <LogoMark className="coverage-center" />
              <SourceIconNode className="node-x" icon={xIcon} label="X" />
              <SourceIconNode className="node-reddit" icon={redditIcon} label="Reddit" />
              <SourceIconNode className="node-forums" icon={discussionIcon} label="Forums" />
              <SourceIconNode className="node-reviews" icon={reviewIcon} label="Reviews" />
              <SourceIconNode className="node-web" icon={webIcon} label="Web" />
            </div>
            <div className="why-bento-copy">
              <h3>One research layer across messy public sources</h3>
              <p>
                Pull patterns from posts, comments, reviews, forums, and web pages without
                bouncing between tools.
              </p>
            </div>
          </article>

          <article className="why-bento-card why-bento-card-dark quote-card">
            <div className="quote-visual" aria-hidden="true">
              <div className="quote-cluster">
                <span className="quote-avatar avatar-one">
                  <strong>Review</strong>
                  <small>Source quote</small>
                </span>
                <span className="quote-avatar avatar-two">
                  <strong>Forum</strong>
                  <small>Live thread</small>
                </span>
                <span className="quote-link" />
              </div>
              <div className="quote-strip strip-one">"Need proof before we trust it"</div>
              <div className="quote-strip strip-two">"Generic summaries are not enough"</div>
              <div className="quote-strip strip-three">"Show the source and exact words"</div>
            </div>
            <div className="why-bento-copy">
              <h3>Raw customer language stays attached</h3>
              <p>
                Every answer can point back to the phrases, channels, and reactions that made
                the signal matter.
              </p>
            </div>
          </article>

          <article className="why-bento-card why-bento-card-light speed-card">
            <div className="speed-visual" aria-hidden="true">
              <div className="source-stack">
                <span>Question framed</span>
                <span>Sources ranked</span>
                <span>Brief ready</span>
              </div>
              <div className="speed-ticket">
                <span>Follow-up</span>
                <strong>Objections found</strong>
                <i />
              </div>
            </div>
            <div className="why-bento-copy">
              <h3>Fast follow-ups without losing context</h3>
              <p>
                Ask for comparisons, objections, exact phrases, or competitor mentions inside
                the same evidence-backed workspace.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="workflow-section" id="workflow">
        <div>
          <span className="section-kicker">Research workflow</span>
          <h2>From prompt to evidence-backed insight.</h2>
        </div>
        <div className="workflow-experience">
          <div className="workflow-animation" aria-hidden="true">
            <div className="workflow-query-card">
              <span />
              <div>
                <small>Prompt</small>
                <strong>What is slowing buyer research?</strong>
              </div>
            </div>

            <svg
              className="workflow-paths"
              viewBox="0 0 520 360"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="workflowPathGradient" x1="0%" x2="100%" y1="0%" y2="100%">
                  <stop offset="0%" stopColor="#19b8f5" />
                  <stop offset="52%" stopColor="#2878ff" />
                  <stop offset="100%" stopColor="#6b63ff" />
                </linearGradient>
              </defs>
              <path
                className="workflow-path-base"
                d="M58 100 C142 18 258 52 274 168 C292 290 402 314 474 236"
              />
              <path
                className="workflow-path-base"
                d="M66 252 C156 328 242 280 270 178 C302 64 398 62 464 126"
              />
              <path
                className="workflow-path-live path-one"
                d="M58 100 C142 18 258 52 274 168 C292 290 402 314 474 236"
              />
              <path
                className="workflow-path-live path-two"
                d="M66 252 C156 328 242 280 270 178 C302 64 398 62 464 126"
              />
            </svg>

            <div className="workflow-source-chip chip-x">
              <img src={xIcon.src} alt="" />
              <div>
                <span>X</span>
                <small>42 posts</small>
              </div>
            </div>
            <div className="workflow-source-chip chip-reddit">
              <img src={redditIcon.src} alt="" />
              <div>
                <span>Reddit</span>
                <small>18 threads</small>
              </div>
            </div>
            <div className="workflow-source-chip chip-review">
              <img src={reviewIcon.src} alt="" />
              <div>
                <span>Reviews</span>
                <small>93 quotes</small>
              </div>
            </div>
            <div className="workflow-source-chip chip-web">
              <img src={webIcon.src} alt="" />
              <div>
                <span>Web</span>
                <small>12 pages</small>
              </div>
            </div>

            <div className="workflow-core">
              <LogoMark className="workflow-core-logo" />
              <span>Evidence brief</span>
              <strong>Insight ready</strong>
            </div>

            <div className="workflow-proof-card proof-one">
              <span>Signal rank</span>
              <strong>High intent</strong>
              <i />
            </div>
            <div className="workflow-proof-card proof-two">
              <span>Source trail</span>
              <strong>7 citations</strong>
              <i />
            </div>
          </div>

          <div className="workflow-steps" aria-label="Research workflow steps">
            <article className="workflow-step-card step-one">
              <span className="workflow-step-index">01</span>
              <div>
                <small>Question scoped</small>
                <h3>Define the question</h3>
                <p>Ask about a market, product, audience, competitor, or trend.</p>
              </div>
            </article>
            <article className="workflow-step-card step-two">
              <span className="workflow-step-index">02</span>
              <div>
                <small>Signals ranked</small>
                <h3>Rank the real signals</h3>
                <p>Posts, threads, reviews, quotes, reactions, and sentiment become a usable brief.</p>
              </div>
            </article>
            <article className="workflow-step-card step-three">
              <span className="workflow-step-index">03</span>
              <div>
                <small>Evidence retained</small>
                <h3>Ask follow-up questions</h3>
                <p>Chat with the dataset and keep every answer tied to visible source evidence.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="evidence-section" id="evidence">
        <div className="evidence-copy">
          <span className="section-kicker">Evidence view</span>
          <h2>Answers stay tied to the sources behind them.</h2>
          <p>
            Every insight carries the source, channel, engagement, and exact audience
            language that made the signal worth reading.
          </p>
        </div>

        <div className="answer-panel" aria-label="Example research answer">
          <div className="answer-toolbar">
            <span>Eginta brief</span>
            <strong>Market demand analysis</strong>
          </div>
          <div className="answer-body">
            <p>
              The strongest signal is not general curiosity. It is frustration with slow
              manual research and weak summaries. Teams want fast scanning, but they still
              need quote-level evidence before trusting the conclusion.
            </p>
            <div className="evidence-list">
              {evidenceItems.map((item) => (
                <article key={item.title}>
                  <div>
                    <span>{item.source}</span>
                    <strong>{item.tone}</strong>
                  </div>
                  <p>{item.title}</p>
                  <small>{item.signal}</small>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pricing-section" id="pricing">
        <div className="pricing-copy">
          <span className="section-kicker">Pricing</span>
          <h2>Plans for research that needs evidence, not guesswork.</h2>
          <p>
            Start with lightweight research runs, then move into saved workspaces,
            notebooks, and team workflows as your research volume grows.
          </p>
        </div>
        <div className="pricing-grid">
          {plans.map((plan) => (
            <article key={plan.name} className={plan.featured ? "featured" : ""}>
              <div className="pricing-card-head">
                <span>{plan.name}</span>
                {plan.featured && <small>Popular</small>}
              </div>
              <p>{plan.detail}</p>
              <div className="price-line">
                <strong>{plan.price}</strong>
                <span>{plan.cadence}</span>
              </div>
              <button type="button" onClick={onSignup}>
                {plan.cta}
              </button>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-cta" aria-label="Start researching">
        <div>
          <span className="section-kicker">Research workspace</span>
          <h2>Ask a question. Keep the answer tied to real sources.</h2>
        </div>
        <button className="primary-nav-action" type="button" onClick={isAuthenticated ? onChatNow : onSignup}>
          {isAuthenticated ? "Open chat" : "Start free"}
        </button>
      </section>

      <footer className="landing-footer">
        <div>
          <a className="brand" href="/" aria-label="Eginta home">
            <LogoMark />
            <span className="brand-wordmark">Eginta</span>
          </a>
          <p>Source-backed research across public conversations, reviews, forums, and the web.</p>
        </div>
        <nav aria-label="Footer navigation">
          <a href="#why">Why Eginta</a>
          <a href="#workflow">Workflow</a>
          <a href="#evidence">Evidence</a>
          <a href="#pricing">Pricing</a>
          <button type="button" onClick={isAuthenticated ? onChatNow : onLogin}>
            {isAuthenticated ? "Chat now" : "Login"}
          </button>
        </nav>
      </footer>
    </main>
  );
}

function AuthExperience({
  mode,
  pendingResearch,
  onModeChange,
  onBack,
  onComplete
}: {
  mode: AuthMode;
  pendingResearch: PendingResearch | null;
  onModeChange: (mode: AuthMode) => void;
  onBack: () => void;
  onComplete: () => void;
}) {
  const isSignup = mode === "signup";

  return (
    <main className="auth-shell">
      <header className="auth-topbar">
        <button className="brand" type="button" onClick={onBack} aria-label="Back to Eginta home">
          <LogoMark />
          <span className="brand-wordmark">Eginta</span>
        </button>

        <nav className="auth-nav" aria-label="Authentication page navigation">
          <button type="button" onClick={onBack}>
            Product
          </button>
          <button type="button" onClick={onBack}>
            Evidence
          </button>
          <button type="button" onClick={onBack}>
            Pricing
          </button>
        </nav>

        <div className="auth-header-actions">
          <button
            className="secondary-nav-action"
            type="button"
            onClick={() => onModeChange(isSignup ? "login" : "signup")}
          >
            {isSignup ? "Login" : "Sign up"}
          </button>
          <ThemeController />
        </div>
      </header>

      <section className="auth-layout">
        <div className="auth-copy">
          <span className="eyebrow">Account required</span>
          <h1>{isSignup ? "Create your research workspace." : "Welcome back to Eginta."}</h1>
          <p>
            {pendingResearch
              ? "Save your prompt, keep the research history, and continue into the AI workspace."
              : "Sign in to open your saved chats, projects, and source-backed research workspace."}
          </p>
          {pendingResearch && (
            <div className="pending-prompt-card">
              <span>Your prompt</span>
              <p>{pendingResearch.message}</p>
            </div>
          )}
        </div>

        <form
          className="auth-card"
          onSubmit={(event) => {
            event.preventDefault();
            onComplete();
          }}
        >
          <div>
            <span>{isSignup ? "Sign up" : "Login"}</span>
            <h2>{isSignup ? "Start researching" : "Continue researching"}</h2>
          </div>

          {isSignup && (
            <label>
              Name
              <input type="text" placeholder="Prajwal Shinde" autoComplete="name" required />
            </label>
          )}
          <label>
            Email
            <input type="email" placeholder="you@company.com" autoComplete="email" required />
          </label>
          <label>
            Password
            <input
              type="password"
              placeholder="Enter password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
            />
          </label>

          <button type="submit">{isSignup ? "Create account" : "Login"}</button>

          <p>
            {isSignup ? "Already have an account?" : "New to Eginta?"}{" "}
            <button type="button" onClick={() => onModeChange(isSignup ? "login" : "signup")}>
              {isSignup ? "Login" : "Sign up"}
            </button>
          </p>
        </form>
      </section>

    </main>
  );
}

function WorkspaceSettings({
  allThreads,
  onClearHistory,
  onLogout
}: {
  allThreads: Thread[];
  onClearHistory: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="workspace-settings" aria-label="Workspace settings">
      <section className="settings-hero">
        <span>Settings</span>
        <h2>Manage your Eginta workspace.</h2>
        <p>Control account access, research defaults, saved history, and workspace preferences.</p>
      </section>

      <div className="settings-grid">
        <article className="settings-card account-card">
          <div className="settings-card-head">
            <div>
              <span>Account</span>
              <h3>Prajwal Shinde</h3>
            </div>
            <strong>PS</strong>
          </div>
          <dl className="settings-list">
            <div>
              <dt>Email</dt>
              <dd>prajwal@company.com</dd>
            </div>
            <div>
              <dt>Plan</dt>
              <dd>Starter workspace</dd>
            </div>
            <div>
              <dt>Saved chats</dt>
              <dd>{allThreads.length}</dd>
            </div>
          </dl>
          <button className="settings-danger-action" type="button" onClick={onLogout}>
            Logout
          </button>
        </article>

        <article className="settings-card">
          <div className="settings-card-head">
            <div>
              <span>Appearance</span>
              <h3>Theme</h3>
            </div>
          </div>
          <p>Use the same light and dark mode controls across landing, auth, and workspace pages.</p>
          <ThemeController />
        </article>

        <article className="settings-card">
          <div className="settings-card-head">
            <div>
              <span>Research defaults</span>
              <h3>Sources</h3>
            </div>
          </div>
          <div className="settings-toggle-list">
            {["X conversations", "Reddit threads", "Forum discussions", "Product reviews"].map((item) => (
              <label key={item}>
                <input type="checkbox" defaultChecked />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </article>

        <article className="settings-card">
          <div className="settings-card-head">
            <div>
              <span>Evidence</span>
              <h3>Answer style</h3>
            </div>
          </div>
          <div className="settings-option-list">
            <label>
              <input type="radio" name="answer-style" defaultChecked />
              <span>Balanced brief with visible citations</span>
            </label>
            <label>
              <input type="radio" name="answer-style" />
              <span>Quote-heavy evidence review</span>
            </label>
          </div>
        </article>

        <article className="settings-card settings-wide-card">
          <div className="settings-card-head">
            <div>
              <span>Data</span>
              <h3>Research history</h3>
            </div>
          </div>
          <p>
            Clear saved in-browser research history when you want a fresh workspace. This does not
            affect future account sync once a backend is connected.
          </p>
          <div className="settings-actions-row">
            <button type="button" onClick={onClearHistory} disabled={allThreads.length === 0}>
              Clear saved chats
            </button>
            <button type="button" onClick={onLogout}>
              Logout
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}

function ResearchWorkspace({
  activeThread,
  threads,
  allThreads,
  view,
  search,
  sidebarCollapsed,
  onSearchChange,
  onToggleSidebar,
  onHome,
  onOpenSettings,
  onNewChat,
  onSelectThread,
  onUpdateThread,
  onPatchThread,
  onDeleteThread,
  onClearHistory,
  onLogout,
  onSendFollowUp
}: {
  activeThread: Thread | null;
  threads: Thread[];
  allThreads: Thread[];
  view: WorkspaceView;
  search: string;
  sidebarCollapsed: boolean;
  onSearchChange: (value: string) => void;
  onToggleSidebar: () => void;
  onHome: () => void;
  onOpenSettings: () => void;
  onNewChat: () => void;
  onSelectThread: (id: string) => void;
  onUpdateThread: (thread: Thread) => void;
  onPatchThread: (id: string, patch: Partial<Thread>) => void;
  onDeleteThread: (id: string) => void;
  onClearHistory: () => void;
  onLogout: () => void;
  onSendFollowUp: (message: string, files?: File[]) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(activeThread?.query ?? "");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState({ left: 0, top: 0 });
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameSurface, setRenameSurface] = useState<"sidebar" | "topbar" | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const isSettingsView = view === "settings";

  useEffect(() => {
    setDraft(activeThread?.query ?? "");
    setIsEditing(false);
  }, [activeThread?.id, activeThread?.query]);

  const beginEdit = () => {
    if (!activeThread) return;
    setDraft(activeThread.query);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setDraft(activeThread?.query ?? "");
    setIsEditing(false);
  };

  const updatePrompt = () => {
    if (!activeThread) return;
    const trimmed = draft.trim();
    if (!trimmed || trimmed === activeThread.query) return;
    onUpdateThread({
      ...activeThread,
      query: trimmed,
      title: titleFromQuery(trimmed),
      previousQuery: activeThread.query
    });
    setIsEditing(false);
  };

  const revertPrompt = () => {
    if (!activeThread) return;
    const target = activeThread.previousQuery || activeThread.originalQuery;
    onUpdateThread({
      ...activeThread,
      query: target,
      title: titleFromQuery(target),
      previousQuery: activeThread.query
    });
    setDraft(target);
    setIsEditing(false);
  };

  const beginRename = (thread: Thread, surface: "sidebar" | "topbar") => {
    setRenamingId(thread.id);
    setRenameSurface(surface);
    setRenameDraft(thread.title);
    setOpenMenuId(null);
  };

  const cancelRename = () => {
    setRenamingId(null);
    setRenameSurface(null);
    setRenameDraft("");
  };

  const saveRename = (thread: Thread) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      onPatchThread(thread.id, { title: trimmed });
    }
    cancelRename();
  };

  const toggleThreadMenu = (
    event: MouseEvent<HTMLButtonElement>,
    menuId: string,
    surface: "sidebar" | "topbar"
  ) => {
    if (openMenuId === menuId) {
      setOpenMenuId(null);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const menuWidth = 198;
    const menuHeight = 236;
    const desiredLeft = surface === "sidebar" ? rect.right - menuWidth + 2 : rect.left;
    const desiredTop = surface === "sidebar" ? rect.bottom + 6 : rect.bottom + 8;
    const left = Math.min(Math.max(12, desiredLeft), window.innerWidth - menuWidth - 12);
    const top = Math.min(desiredTop, window.innerHeight - menuHeight - 12);

    setMenuPosition({ left, top: Math.max(12, top) });
    setOpenMenuId(menuId);
  };

  const renderThreadMenu = (thread: Thread, surface: "sidebar" | "topbar") => {
    const menuId = `${surface}:${thread.id}`;

    return (
      <div className={`history-menu-wrap ${surface === "topbar" ? "workspace-title-menu" : ""}`}>
        <button
          type="button"
          className="history-menu-trigger"
          aria-label={`Open options for ${thread.title}`}
          aria-expanded={openMenuId === menuId}
          onClick={(event) => toggleThreadMenu(event, menuId, surface)}
        >
          <Icon name="chevron-down" />
        </button>
        {openMenuId === menuId && (
          <div
            className="history-menu"
            role="menu"
            style={{ left: `${menuPosition.left}px`, top: `${menuPosition.top}px` }}
          >
            <button type="button" role="menuitem" onClick={() => setOpenMenuId(null)}>
              <Icon name="share" />
              Share conversation
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onPatchThread(thread.id, { starred: !thread.starred });
                setOpenMenuId(null);
              }}
            >
              <Icon name="pin" />
              {thread.starred ? "Unpin" : "Pin"}
            </button>
            <button type="button" role="menuitem" onClick={() => beginRename(thread, surface)}>
              <Icon name="edit" />
              Rename
            </button>
            <div className="history-folder-menu">
              <button type="button" role="menuitem">
                <Icon name="folder-add" />
                Add to notebook
                <Icon name="chevron" />
              </button>
              <div className="history-folder-options">
                {folders.map((folder) => (
                  <button
                    type="button"
                    key={folder}
                    onClick={() => {
                      onPatchThread(thread.id, { folder });
                      setOpenMenuId(null);
                    }}
                  >
                    {folder}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              role="menuitem"
              className="danger"
              onClick={() => {
                onDeleteThread(thread.id);
                setOpenMenuId(null);
              }}
            >
              <Icon name="trash" />
              Delete
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <main className={`workspace-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      {!sidebarCollapsed && (
        <button
          className="workspace-scrim"
          type="button"
          aria-label="Close sidebar"
          onClick={onToggleSidebar}
        />
      )}
      <aside className={`workspace-sidebar ${sidebarCollapsed ? "is-collapsed" : ""}`}>
        <div className="workspace-brand-row">
          <button className="workspace-brand" type="button" onClick={onHome} aria-label="Go to Eginta homepage">
            <LogoMark className="workspace-brand-mark" />
            {!sidebarCollapsed && <strong>Eginta</strong>}
          </button>
          <button className="sidebar-toggle" type="button" onClick={onToggleSidebar} aria-label="Toggle sidebar">
            <Icon name="panel" />
          </button>
        </div>

        <nav className="workspace-nav" aria-label="Workspace navigation">
          <button type="button" onClick={onNewChat}>
            <Icon name="plus" />
            {!sidebarCollapsed && <span>New research</span>}
          </button>
          <label className="workspace-search">
            <Icon name="search" />
            {!sidebarCollapsed && (
              <input
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search history"
              />
            )}
          </label>
          <button type="button">
            <Icon name="library" />
            {!sidebarCollapsed && <span>Source library</span>}
          </button>
        </nav>

        {!sidebarCollapsed && (
          <>
            <div className="workspace-history-label">Recent research</div>
            <div className="workspace-history">
              {threads.map((thread) => (
                <div
                  key={thread.id}
                  className={`workspace-history-item ${thread.id === activeThread?.id ? "active" : ""}`}
                >
                  {renamingId === thread.id && renameSurface === "sidebar" ? (
                    <div className="history-rename">
                      <input
                        value={renameDraft}
                        onChange={(event) => setRenameDraft(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") saveRename(thread);
                          if (event.key === "Escape") cancelRename();
                        }}
                        autoFocus
                        aria-label="Rename chat"
                      />
                      <div>
                        <button type="button" onClick={cancelRename}>
                          Cancel
                        </button>
                        <button type="button" onClick={() => saveRename(thread)}>
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="history-title-button"
                        onClick={() => onSelectThread(thread.id)}
                      >
                        <span>
                          {thread.starred && <Icon name="star" />}
                          {thread.title}
                        </span>
                        <small>
                          {thread.folder ? `${thread.folder} - ${thread.createdAt}` : thread.createdAt}
                        </small>
                      </button>
                      {renderThreadMenu(thread, "sidebar")}
                    </>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        <button
          className={`workspace-user ${isSettingsView ? "active" : ""}`}
          type="button"
          onClick={onOpenSettings}
          aria-label="Open settings"
        >
          <span>PS</span>
          {!sidebarCollapsed && (
            <div>
              <strong>Prajwal Shinde</strong>
              <small>{allThreads.length} saved chats</small>
            </div>
          )}
          <Icon name="settings" />
        </button>
      </aside>

      <section className="workspace-main">
        <header className="workspace-topbar">
          <button
            className="mobile-workspace-menu"
            type="button"
            aria-label="Open sidebar"
            onClick={onToggleSidebar}
          >
            <span />
            <span />
          </button>
          <div className="workspace-title-block">
            <span>{isSettingsView ? "Account settings" : "Research workspace"}</span>
            {isSettingsView ? (
              <div className="workspace-title-row">
                <strong>Settings</strong>
              </div>
            ) : activeThread && renamingId === activeThread.id && renameSurface === "topbar" ? (
              <div className="title-rename">
                <input
                  value={renameDraft}
                  onChange={(event) => setRenameDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") saveRename(activeThread);
                    if (event.key === "Escape") cancelRename();
                  }}
                  autoFocus
                  aria-label="Rename active chat"
                />
                <button type="button" onClick={cancelRename}>
                  Cancel
                </button>
                <button type="button" onClick={() => saveRename(activeThread)}>
                  Save
                </button>
              </div>
            ) : activeThread ? (
              <div className="workspace-title-row">
                <strong>{activeThread.title}</strong>
                {activeThread.starred && <Icon name="star" />}
                {renderThreadMenu(activeThread, "topbar")}
              </div>
            ) : (
              <div className="workspace-title-row">
                <strong>New research</strong>
              </div>
            )}
          </div>
          <div className="workspace-top-actions">
            <ThemeController />
            <button type="button">Upgrade</button>
          </div>
        </header>

        {isSettingsView ? (
          <div className="workspace-chat workspace-settings-scroll">
            <WorkspaceSettings
              allThreads={allThreads}
              onClearHistory={onClearHistory}
              onLogout={onLogout}
            />
          </div>
        ) : (
          <div className="workspace-chat">
            {!activeThread ? (
            <div className="empty-workspace">
              <span>New research</span>
              <h2>What should we research?</h2>
              <PromptInputBox
                placeholder="Ask Eginta what your market is saying across public sources..."
                onSend={(message, files) => onSendFollowUp(message, files)}
              />
            </div>
          ) : (
            <>
          <div className="user-prompt-card">
            {!isEditing ? (
              <>
                <p>{activeThread.query}</p>
                <div className="prompt-card-actions">
                  <button type="button" onClick={beginEdit}>
                    <Icon name="edit" />
                    Edit prompt
                  </button>
                  <button type="button" onClick={revertPrompt}>
                    Revert prompt
                  </button>
                </div>
              </>
            ) : (
              <div className="edit-prompt-panel">
                <textarea value={draft} onChange={(event) => setDraft(event.target.value)} />
                <div>
                  <button type="button" onClick={cancelEdit}>
                    Cancel
                  </button>
                  <button type="button" onClick={revertPrompt}>
                    Revert
                  </button>
                  <button type="button" onClick={updatePrompt} disabled={!draft.trim() || draft === activeThread.query}>
                    Update
                  </button>
                </div>
              </div>
            )}
          </div>

          <article className="assistant-response">
            <div className="assistant-label">Eginta answer</div>
            <p>
              I found early market signal across public conversations. The strongest pattern is
              that teams want faster research, but they do not want generic summaries. They want
              quotes, source links, and a clear explanation of why a signal matters.
            </p>
            <p>
              For this query, the likely research angle is demand validation: people compare tools
              by trust, setup effort, and whether the output can be traced back to real posts,
              reviews, or discussions.
            </p>

            <div className="workspace-source-grid">
              {activeThread.sources.map((source) => (
                <span key={source}>{source}</span>
              ))}
            </div>

            <div className="assistant-sections">
              <section>
                <h3>What to investigate next</h3>
                <ul>
                  <li>Which phrases repeat across X, Reddit, forums, and reviews.</li>
                  <li>Which complaints show purchase intent instead of casual frustration.</li>
                  <li>Which competitors are mentioned as current alternatives.</li>
                </ul>
              </section>
              <section>
                <h3>Suggested follow-ups</h3>
                <div className="workspace-followups">
                  {followUps.map((followUp) => (
                    <button key={followUp} type="button" onClick={() => onSendFollowUp(`${followUp}: ${activeThread.query}`)}>
                      {followUp}
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </article>

          {activeThread.followUps?.map((followUp, index) => (
            <div className="workspace-turn" key={followUp.id}>
              <div className="user-prompt-card is-follow-up">
                <p>{followUp.query}</p>
              </div>

              <article className="assistant-response is-follow-up">
                <div className="assistant-label">Follow-up answer {index + 1}</div>
                <p>
                  This narrows the research to the same evidence set and checks the
                  follow-up against the strongest public signals. I would compare the
                  language across sources first, then separate casual mentions from
                  buying intent.
                </p>
                <div className="workspace-source-grid">
                  {followUp.sources.map((source) => (
                    <span key={source}>{source}</span>
                  ))}
                </div>
              </article>
            </div>
          ))}
            </>
          )}
          </div>
        )}

        {activeThread && !isSettingsView && (
          <div className="workspace-composer">
          <PromptInputBox
            placeholder="Ask a follow-up about this research..."
            onSend={(message, files) => onSendFollowUp(message, files)}
          />
          <p>Eginta can make mistakes. Verify important evidence before acting.</p>
          </div>
        )}
      </section>
    </main>
  );
}
