import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import {
  askPlantExpert,
  warmUpServer,
  type ChatMessage,
  type ServerStatus,
} from './services/aiService';
import {
  buildSessionTitle,
  loadInitialLang,
  loadInitialTheme,
  loadSessions,
  saveLang,
  saveSessions,
  saveTheme,
  type ChatSession,
  type ThemeMode,
} from './services/chatStorage';
import { UI_COPY, type LangMode } from './i18n';
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  LeafMarkIcon,
  MoonIcon,
  PlusIcon,
  RefreshIcon,
  SendArrowIcon,
  SidebarIcon,
  StopSquareIcon,
  SunIcon,
  TrashIcon,
} from './components/Icons';
import { MessageContent } from './components/MessageContent';
import {
  AgriCrestGraphic,
  ChatLeafIcon,
  CropVectorIcon,
  FieldManualIcon,
  RagLoupeIcon,
} from './components/IntroGraphics';
import './App.css';

const SLOW_HINT_MS = 6000;
const DESKTOP_BREAKPOINT = 860;

function createSessionId(): string {
  return `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadInitialTheme());
  const [lang, setLang] = useState<LangMode>(() => loadInitialLang());
  const [showIntro, setShowIntro] = useState(true);
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadSessions());
  // Open on a fresh welcome canvas; past threads stay one click away in the sidebar.
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= DESKTOP_BREAKPOINT : true
  );
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [input, setInput] = useState('');
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [isSlow, setIsSlow] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerStatus>('checking');

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [fbName, setFbName] = useState('');
  const [fbEmail, setFbEmail] = useState('');
  const [fbCategory, setFbCategory] = useState('');
  const [fbMessage, setFbMessage] = useState('');
  const [fbStatus, setFbStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [fbError, setFbError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const feedbackBtnRef = useRef<HTMLButtonElement>(null);
  const feedbackCloseRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const stickToBottom = useRef(true);

  const t = UI_COPY[lang];
  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;
  const activeMessages = activeSession?.messages ?? [];
  const isBusy = streamingId !== null;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    saveLang(lang);
  }, [lang]);

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    const stopWarmUp = warmUpServer(setServerStatus);
    return stopWarmUp;
  }, []);

  useEffect(() => {
    const onResize = () => {
      const wide = window.innerWidth >= DESKTOP_BREAKPOINT;
      setIsDesktop(wide);
      if (wide) {
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    drawerCloseRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileDrawerOpen(false);
        menuTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  useEffect(() => {
    if (!feedbackOpen) return;
    feedbackCloseRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setFeedbackOpen(false);
        feedbackBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [feedbackOpen]);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottom.current && activeMessages.length > 0) {
      el.scrollTop = el.scrollHeight;
    }
  }, [activeMessages, isSlow]);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 96;
  }

  function autoResizeTextarea() {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = el.scrollHeight;
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = nextHeight > 168 ? 'auto' : 'hidden';
  }

  function closeDrawerIfMobile() {
    if (!isDesktop && mobileDrawerOpen) {
      setMobileDrawerOpen(false);
    }
  }

  function handleToggleSidebar() {
    if (isDesktop) {
      setDesktopSidebarOpen((prev) => !prev);
    } else {
      setMobileDrawerOpen((prev) => !prev);
    }
  }

  function handleStartNewChat() {
    if (isBusy) {
      abortRef.current?.abort();
    }
    setActiveSessionId(null);
    setValidationMsg(null);
    closeDrawerIfMobile();
    requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
      inputRef.current?.focus();
    });
  }

  function handleSelectSession(sessionId: string) {
    if (isBusy) return;
    setActiveSessionId(sessionId);
    setValidationMsg(null);
    stickToBottom.current = true;
    closeDrawerIfMobile();
  }

  function handleDeleteSession(sessionId: string) {
    if (isBusy && sessionId === activeSessionId) {
      abortRef.current?.abort();
    }
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== sessionId);
      if (activeSessionId === sessionId) {
        setActiveSessionId(null);
      }
      return remaining;
    });
  }

  function handlePrefillDraft(draft: string) {
    setInput(draft);
    setValidationMsg(null);
    closeDrawerIfMobile();
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      autoResizeTextarea();
      el.focus();
      el.setSelectionRange(draft.length, draft.length);
    });
  }

  async function runPrompt(
    promptText: string,
    targetSessionId: string,
    priorMessages: ChatMessage[]
  ) {
    const now = Date.now();
    const userMsg: ChatMessage = {
      id: `user-${now}`,
      role: 'user',
      text: promptText,
      createdAt: now,
    };
    const botId = `bot-${now}`;
    const botMsg: ChatMessage = {
      id: botId,
      role: 'bot',
      text: '',
      createdAt: now + 1,
    };

    const nextMessages = [...priorMessages, userMsg, botMsg];

    setSessions((prev) => {
      const exists = prev.some((s) => s.id === targetSessionId);
      if (exists) {
        return prev.map((s) =>
          s.id === targetSessionId
            ? { ...s, updatedAt: now, messages: nextMessages }
            : s
        );
      }
      const created: ChatSession = {
        id: targetSessionId,
        title: buildSessionTitle(promptText),
        updatedAt: now,
        messages: nextMessages,
      };
      return [created, ...prev];
    });

    setActiveSessionId(targetSessionId);
    setStreamingId(botId);
    setIsSlow(false);
    stickToBottom.current = true;

    const controller = new AbortController();
    abortRef.current = controller;
    let receivedAny = false;
    const slowTimer = window.setTimeout(() => {
      if (!receivedAny) setIsSlow(true);
    }, SLOW_HINT_MS);

    try {
      const { source } = await askPlantExpert(promptText, priorMessages, {
        signal: controller.signal,
        onToken: (piece) => {
          if (!receivedAny) {
            receivedAny = true;
            setIsSlow(false);
          }
          setSessions((prev) =>
            prev.map((session) =>
              session.id !== targetSessionId
                ? session
                : {
                    ...session,
                    messages: session.messages.map((m) =>
                      m.id === botId ? { ...m, text: m.text + piece } : m
                    ),
                  }
            )
          );
        },
      });

      setServerStatus(source === 'render' ? 'online' : 'offline');
      setSessions((prev) =>
        prev.map((session) =>
          session.id !== targetSessionId
            ? session
            : {
                ...session,
                messages: session.messages.map((m) =>
                  m.id === botId ? { ...m, source } : m
                ),
              }
        )
      );
    } catch {
      setSessions((prev) =>
        prev.map((session) =>
          session.id !== targetSessionId
            ? session
            : {
                ...session,
                messages: session.messages.map((m) =>
                  m.id === botId && !m.text
                    ? { ...m, text: t.stoppedNote }
                    : m
                ),
              }
        )
      );
    } finally {
      window.clearTimeout(slowTimer);
      abortRef.current = null;
      setStreamingId(null);
      setIsSlow(false);
      inputRef.current?.focus();
    }
  }

  async function handleSend(textOverride?: string) {
    if (isBusy) return;
    const text = (textOverride ?? input).trim();

    if (!text) {
      setValidationMsg(t.emptyValidation);
      inputRef.current?.focus();
      return;
    }

    setValidationMsg(null);
    if (!textOverride) {
      setInput('');
      requestAnimationFrame(autoResizeTextarea);
    }

    const sessionId = activeSessionId ?? createSessionId();
    const history = activeSessionId ? activeMessages.filter((m) => m.text) : [];
    await runPrompt(text, sessionId, history);
  }

  async function handleRetryBotReply(botMsgId: string) {
    if (isBusy || !activeSession) return;
    const idx = activeMessages.findIndex((m) => m.id === botMsgId);
    if (idx < 1) return;

    const userTurn = activeMessages[idx - 1];
    if (userTurn.role !== 'user') return;

    const historyBeforeTurn = activeMessages.slice(0, idx - 1).filter((m) => m.text);
    await runPrompt(userTurn.text, activeSession.id, historyBeforeTurn);
  }

  async function handleCopyReply(msgId: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      window.setTimeout(() => {
        setCopiedId((current) => (current === msgId ? null : current));
      }, 2000);
    } catch {
      // Clipboard API may fail in insecure frames; ignore silently.
    }
  }

  function handleOpenFeedback() {
    setFbCategory(t.feedbackCategories[0]);
    setFbStatus('idle');
    setFbError(null);
    setFeedbackOpen(true);
    closeDrawerIfMobile();
  }

  async function handleSubmitFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (!fbMessage.trim()) {
      setFbError(t.feedbackEmptyError);
      return;
    }
    setFbError(null);
    setFbStatus('sending');

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: '4a5a5409-32fa-423d-b485-c93ca9433e55',
          subject: `[AI-Man Feedback] ${fbCategory || t.feedbackCategories[0]}`,
          from_name: 'AI-Man Plant Assistant',
          name: fbName.trim() || 'Anonymous',
          email: fbEmail.trim() || 'noreply@cropchatbot.netlify.app',
          category: fbCategory || t.feedbackCategories[0],
          message: fbMessage.trim(),
        }),
      });
      const data = (await res.json()) as { success?: boolean };
      if (!res.ok || !data.success) throw new Error(`HTTP ${res.status}`);
      setFbStatus('sent');
      setFbName('');
      setFbEmail('');
      setFbMessage('');
    } catch {
      setFbStatus('error');
      setFbError(t.feedbackError);
    }
  }

  function handleStop() {
    abortRef.current?.abort();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  }

  const sidebarVisible = isDesktop ? desktopSidebarOpen : mobileDrawerOpen;
  const statusLabel =
    serverStatus === 'online'
      ? t.statusReady
      : serverStatus === 'checking'
        ? t.statusChecking
        : t.statusOffline;

  if (showIntro) {
    return (
      <div className="intro-shell">
        <a href="#intro-cta" className="skip-link">
          {t.skipToIntroCta}
        </a>

        <header className="intro-topbar">
          <div className="intro-brand">
            <span className="brand-mark">
              <LeafMarkIcon size={19} />
            </span>
            <span className="brand-title">AI-Man: Agri Chatbot</span>
          </div>

          <div className="topbar-right">
            <div className="intro-status-pill" role="status" aria-live="polite">
              <span
                className={`status-indicator status-${serverStatus}`}
                aria-hidden="true"
              />
              <span className="intro-status-text">{statusLabel}</span>
            </div>

            <button
              type="button"
              className="lang-switch-btn"
              onClick={() => setLang((current) => (current === 'en' ? 'ms' : 'en'))}
              aria-label={t.switchLangAria}
            >
              {t.switchLangLabel}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() =>
                setTheme((current) => (current === 'light' ? 'dark' : 'light'))
              }
              aria-label={theme === 'light' ? t.darkTheme : t.lightTheme}
              aria-pressed={theme === 'dark'}
            >
              {theme === 'light' ? <MoonIcon size={17} /> : <SunIcon size={17} />}
            </button>

            <a
              href="https://www.doa.gov.my/index.php/pages/view/972?mid=48"
              target="_blank"
              rel="noopener noreferrer"
              className="intro-guides-link"
            >
              <span>{t.introPortalLinkLabel}</span>
            </a>
          </div>
        </header>

        <main id="intro-main" className="intro-main">
          <section className="intro-hero">
            <div className="intro-crest-wrap">
              <AgriCrestGraphic size={68} />
            </div>
            <p className="intro-overline">{t.introOverline}</p>
            <h1 className="intro-heading">{t.introTitle}</h1>
            <p className="intro-subtitle">{t.introSubtitle}</p>
          </section>

          <section className="intro-pillars" aria-label="AI and guide architecture">
            <article className="intro-pillar-card">
              <span className="intro-pillar-icon" aria-hidden="true">
                <RagLoupeIcon size={24} />
              </span>
              <div className="intro-pillar-copy">
                <h2 className="intro-pillar-title">{t.introAiLabel}</h2>
                <p className="intro-pillar-text">{t.introAiText}</p>
              </div>
            </article>

            <article className="intro-pillar-card">
              <span className="intro-pillar-icon" aria-hidden="true">
                <FieldManualIcon size={24} />
              </span>
              <div className="intro-pillar-copy">
                <h2 className="intro-pillar-title">{t.introGuidesLabel}</h2>
                <p className="intro-pillar-text">{t.introGuidesText}</p>
              </div>
            </article>
          </section>

          <section
            className="intro-herbarium"
            aria-labelledby="intro-herbarium-heading"
          >
            <div className="intro-herbarium-head">
              <h2 id="intro-herbarium-heading" className="intro-herbarium-title">
                {t.introCropsCardTitle}
              </h2>
              <p className="intro-herbarium-hint">{t.introCropsCardHint}</p>
            </div>

            <nav
              aria-label={t.introCropNavAria}
              className="intro-crops-grid"
            >
              {t.coveredCrops.map((crop) => (
                <button
                  key={crop.name}
                  type="button"
                  className="intro-crop-tile"
                  onClick={() => {
                    setShowIntro(false);
                    handlePrefillDraft(crop.draft);
                  }}
                >
                  <span className="intro-crop-icon-box" aria-hidden="true">
                    <CropVectorIcon cropId={crop.iconId} size={24} />
                  </span>
                  <span className="intro-crop-name">{crop.name}</span>
                </button>
              ))}
            </nav>
          </section>

          <div className="intro-cta-block">
            <button
              id="intro-cta"
              type="button"
              className="intro-cta-btn"
              onClick={() => {
                setShowIntro(false);
                requestAnimationFrame(() => inputRef.current?.focus());
              }}
            >
              <ChatLeafIcon size={20} />
              <span>{t.introCta}</span>
            </button>

            <div className="intro-quick-prompts">
              {t.introQuickPrompts.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="intro-quick-pill"
                  onClick={() => {
                    setShowIntro(false);
                    void handleSend(item.prompt);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </main>

        <footer className="intro-footer">
          <p className="intro-footer-note">{t.introFooterNote}</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="workspace-root">
      <a href="#chat-composer" className="skip-link">
        {t.skipToInput}
      </a>

      {!isDesktop && mobileDrawerOpen && (
        <div
          className="drawer-backdrop"
          aria-hidden="true"
          onClick={() => {
            setMobileDrawerOpen(false);
            menuTriggerRef.current?.focus();
          }}
        />
      )}

      <aside
        id="workspace-sidebar"
        aria-label="Workspace sidebar"
        className={`sidebar ${sidebarVisible ? 'sidebar-open' : 'sidebar-closed'} ${
          !isDesktop ? 'sidebar-drawer' : ''
        }`}
        hidden={!sidebarVisible}
      >
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <span className="brand-mark">
              <LeafMarkIcon size={19} />
            </span>
            <div className="brand-copy">
              <span className="brand-title">AI-Man</span>
              <span className="brand-subtitle">{t.brandSubtitle}</span>
            </div>
          </div>

          {!isDesktop && (
            <button
              ref={drawerCloseRef}
              type="button"
              className="icon-btn"
              onClick={() => {
                setMobileDrawerOpen(false);
                menuTriggerRef.current?.focus();
              }}
              aria-label={t.closeMenuAria}
            >
              <CloseIcon size={18} />
            </button>
          )}
        </div>

        <div className="sidebar-new-wrap">
          <button
            type="button"
            className="new-chat-btn"
            onClick={handleStartNewChat}
          >
            <PlusIcon size={17} />
            <span>{t.newChat}</span>
          </button>
        </div>

        <nav
          className="sidebar-nav"
          aria-label="Conversations and plant topics"
        >
          <section className="nav-group" aria-labelledby="recent-chats-heading">
            <h2 id="recent-chats-heading" className="nav-group-heading">
              {t.recentChatsHeading}
            </h2>
            {sessions.length === 0 ? (
              <p className="empty-history-note">{t.emptyHistoryNote}</p>
            ) : (
              <ul className="session-list">
                {sessions.map((session) => {
                  const isActive = session.id === activeSessionId;
                  return (
                    <li
                      key={session.id}
                      className={`session-item ${isActive ? 'session-active' : ''}`}
                    >
                      <button
                        type="button"
                        className="session-select-btn"
                        onClick={() => handleSelectSession(session.id)}
                        aria-current={isActive ? 'true' : undefined}
                        disabled={isBusy && !isActive}
                        title={session.title}
                      >
                        <span className="session-title">{session.title}</span>
                      </button>
                      <button
                        type="button"
                        className="session-delete-btn"
                        onClick={() => handleDeleteSession(session.id)}
                        aria-label={`${t.deleteChatAriaPrefix}: ${session.title}`}
                        title={t.deleteChatTitle}
                      >
                        <TrashIcon size={15} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="nav-group" aria-labelledby="topics-heading">
            <h2 id="topics-heading" className="nav-group-heading">
              {t.topicsHeading}
            </h2>
            <ul className="topic-list">
              {t.topicDrafts.map((topic) => (
                <li key={topic.label}>
                  <button
                    type="button"
                    className="topic-btn"
                    onClick={() => handlePrefillDraft(topic.draft)}
                  >
                    {topic.label}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </nav>

        <div className="sidebar-footer">
          <div className="server-status-row" role="status" aria-live="polite">
            <span
              className={`status-indicator status-${serverStatus}`}
              aria-hidden="true"
            />
            <span className="status-text">{statusLabel}</span>
          </div>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={() => {
              setShowIntro(true);
              closeDrawerIfMobile();
            }}
          >
            <LeafMarkIcon size={17} />
            <span>{t.aboutAiManBtn}</span>
          </button>

          <button
            ref={feedbackBtnRef}
            type="button"
            className="theme-toggle-btn"
            onClick={handleOpenFeedback}
          >
            <span>{t.feedbackBtn}</span>
          </button>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={() =>
              setTheme((current) => (current === 'light' ? 'dark' : 'light'))
            }
            aria-pressed={theme === 'dark'}
          >
            {theme === 'light' ? <MoonIcon size={17} /> : <SunIcon size={17} />}
            <span>{theme === 'light' ? t.darkTheme : t.lightTheme}</span>
          </button>
        </div>
      </aside>

      <div className="workspace-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              ref={menuTriggerRef}
              type="button"
              className="topbar-toggle-btn"
              onClick={handleToggleSidebar}
              aria-expanded={sidebarVisible}
              aria-controls="workspace-sidebar"
              aria-label={
                isDesktop
                  ? sidebarVisible
                    ? t.hideSidebarAria
                    : t.showSidebarAria
                  : t.openMenuAria
              }
            >
              <SidebarIcon size={18} />
              <span className="topbar-toggle-label">
                {isDesktop ? t.sidebarToggleDesktop : t.sidebarToggleMobile}
              </span>
            </button>

            <div className="topbar-identity">
              <h1 className="topbar-title">AI-Man</h1>
              <span className="topbar-scope">{t.sourceBadge}</span>
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="lang-switch-btn"
              onClick={() => {
                setLang((current) => (current === 'en' ? 'ms' : 'en'));
                setValidationMsg(null);
              }}
              aria-label={t.switchLangAria}
            >
              {t.switchLangLabel}
            </button>

            {!sidebarVisible && (
              <button
                type="button"
                className="topbar-new-btn"
                onClick={handleStartNewChat}
              >
                <PlusIcon size={16} />
                <span>{t.newChat}</span>
              </button>
            )}
          </div>
        </header>

        <main
          id="main-content"
          className="chat-canvas"
          ref={scrollRef}
          onScroll={handleScroll}
        >
          {activeMessages.length === 0 ? (
            <div className="welcome-stage">
              <div className="welcome-header">
                <div className="welcome-title-row">
                  <span className="welcome-emblem">
                    <LeafMarkIcon size={22} />
                  </span>
                  <h2 className="welcome-heading">{t.welcomeHeading}</h2>
                </div>
                <p className="welcome-lead">{t.welcomeLead}</p>
              </div>

              <div className="starter-layout">
                <button
                  type="button"
                  className="starter-card starter-featured"
                  onClick={() => void handleSend(t.featuredStarter.prompt)}
                >
                  {t.featuredStarter.tag && (
                    <span className="starter-tag">{t.featuredStarter.tag}</span>
                  )}
                  <span className="starter-title">{t.featuredStarter.title}</span>
                  <span className="starter-summary">
                    {t.featuredStarter.summary}
                  </span>
                </button>

                <div className="starter-secondary-grid">
                  {t.secondaryStarters.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      className="starter-card"
                      onClick={() => void handleSend(item.prompt)}
                    >
                      <span className="starter-title">{item.title}</span>
                      <span className="starter-summary">{item.summary}</span>
                    </button>
                  ))}
                </div>
              </div>

              <section
                className="covered-crops-section"
                aria-labelledby="covered-crops-heading"
              >
                <h3 id="covered-crops-heading" className="covered-crops-heading">
                  {t.coveredCropsLabel}
                </h3>
                <div className="covered-crops-list">
                  {t.coveredCrops.map((crop) => (
                    <button
                      key={crop.name}
                      type="button"
                      className="crop-chip"
                      onClick={() => handlePrefillDraft(crop.draft)}
                    >
                      <CropVectorIcon cropId={crop.iconId} size={18} />
                      <span>{crop.name}</span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="thread-column" aria-live="polite">
              {activeMessages.map((msg) => {
                const isStreaming = msg.id === streamingId;

                if (msg.role === 'user') {
                  return (
                    <article
                      key={msg.id}
                      className="turn-user"
                      aria-label={t.yourMessageAria}
                    >
                      <div className="user-message-card">
                        <p>{msg.text}</p>
                      </div>
                    </article>
                  );
                }

                return (
                  <article
                    key={msg.id}
                    className="turn-bot"
                    aria-label={t.botResponseAria}
                  >
                    <div className="bot-gutter">
                      <span className="bot-avatar-badge">
                        <LeafMarkIcon size={17} />
                      </span>
                    </div>

                    <div className="bot-content-col">
                      <div className="bot-meta-row">
                        <span className="bot-author">AI-Man</span>
                        {msg.source && (
                          <span className="bot-source-label">
                            {msg.source === 'render'
                              ? t.replySourceLive
                              : t.replySourceOffline}
                          </span>
                        )}
                      </div>

                      {msg.text ? (
                        <MessageContent
                          text={msg.text}
                          isStreaming={isStreaming}
                        />
                      ) : (
                        <div className="loading-status" role="status">
                          <span className="loading-bars" aria-hidden="true">
                            <span />
                            <span />
                            <span />
                          </span>
                          <span className="loading-label">{t.loadingReply}</span>
                        </div>
                      )}

                      {isStreaming && !msg.text && isSlow && (
                        <p className="cold-start-note" role="status">
                          {t.slowSearchNote}
                        </p>
                      )}

                      {!isStreaming && msg.source === 'fallback' && (
                        <div className="offline-banner" role="status">
                          <p>{t.offlineBannerText}</p>
                          <button
                            type="button"
                            className="offline-retry-btn"
                            onClick={() => void handleRetryBotReply(msg.id)}
                          >
                            <RefreshIcon size={15} />
                            <span>{t.retryLiveServer}</span>
                          </button>
                        </div>
                      )}

                      {!isStreaming && msg.text && (
                        <div className="turn-actions">
                          <button
                            type="button"
                            className="action-btn"
                            onClick={() => void handleCopyReply(msg.id, msg.text)}
                            aria-label={
                              copiedId === msg.id ? t.copiedAria : t.copyAria
                            }
                          >
                            {copiedId === msg.id ? (
                              <>
                                <CheckIcon size={15} />
                                <span>{t.copied}</span>
                              </>
                            ) : (
                              <>
                                <CopyIcon size={15} />
                                <span>{t.copy}</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            className="action-btn"
                            onClick={() => void handleRetryBotReply(msg.id)}
                            aria-label={t.retryAria}
                          >
                            <RefreshIcon size={15} />
                            <span>{t.retry}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>

        <footer className="composer-dock">
          <div className="composer-inner">
            <form
              className="composer-card"
              onSubmit={(e) => {
                e.preventDefault();
                void handleSend();
              }}
              noValidate
            >
              <div className="composer-top-row">
                <label htmlFor="chat-composer" className="composer-label">
                  {t.composerLabel}
                </label>
                <span className="composer-shortcut">{t.composerShortcut}</span>
              </div>

              <div className="composer-input-row">
                <textarea
                  id="chat-composer"
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (validationMsg) setValidationMsg(null);
                    autoResizeTextarea();
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={t.composerPlaceholder}
                  aria-describedby={
                    validationMsg ? 'composer-validation' : 'composer-disclaimer'
                  }
                  aria-invalid={validationMsg ? 'true' : undefined}
                />

                {isBusy ? (
                  <button
                    type="button"
                    className="composer-submit-btn composer-stop-btn"
                    onClick={handleStop}
                    aria-label={t.stopAria}
                  >
                    <StopSquareIcon size={16} />
                    <span>{t.stop}</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="composer-submit-btn"
                    aria-label={t.sendAria}
                  >
                    <SendArrowIcon size={18} />
                    <span className="send-btn-text">{t.send}</span>
                  </button>
                )}
              </div>
            </form>

            {validationMsg ? (
              <p
                id="composer-validation"
                className="composer-validation"
                role="alert"
              >
                {validationMsg}
              </p>
            ) : (
              <p id="composer-disclaimer" className="composer-disclaimer">
                {t.disclaimer}
              </p>
            )}
          </div>
        </footer>
      </div>

      {feedbackOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setFeedbackOpen(false);
              feedbackBtnRef.current?.focus();
            }
          }}
        >
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-dialog-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="feedback-dialog-title" className="modal-title">
                  {t.feedbackTitle}
                </h2>
                <p className="modal-subtitle">{t.feedbackSubtitle}</p>
              </div>
              <button
                ref={feedbackCloseRef}
                type="button"
                className="icon-btn"
                onClick={() => {
                  setFeedbackOpen(false);
                  feedbackBtnRef.current?.focus();
                }}
                aria-label={t.feedbackCloseAria}
              >
                <CloseIcon size={18} />
              </button>
            </div>

            {fbStatus === 'sent' ? (
              <div className="feedback-success" role="status">
                <p>{t.feedbackSuccess}</p>
                <button
                  type="button"
                  className="new-chat-btn"
                  onClick={() => {
                    setFeedbackOpen(false);
                    feedbackBtnRef.current?.focus();
                  }}
                >
                  {t.feedbackCloseAria}
                </button>
              </div>
            ) : (
              <form className="feedback-form" onSubmit={(e) => void handleSubmitFeedback(e)} noValidate>
                <div className="form-field">
                  <label htmlFor="fb-category">{t.feedbackCategoryLabel}</label>
                  <select
                    id="fb-category"
                    value={fbCategory}
                    onChange={(e) => setFbCategory(e.target.value)}
                  >
                    {t.feedbackCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row-two">
                  <div className="form-field">
                    <label htmlFor="fb-name">{t.feedbackNameLabel}</label>
                    <input
                      id="fb-name"
                      type="text"
                      value={fbName}
                      onChange={(e) => setFbName(e.target.value)}
                      placeholder={t.feedbackNamePlaceholder}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="fb-email">{t.feedbackEmailLabel}</label>
                    <input
                      id="fb-email"
                      type="email"
                      value={fbEmail}
                      onChange={(e) => setFbEmail(e.target.value)}
                      placeholder={t.feedbackEmailPlaceholder}
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="fb-message">{t.feedbackMessageLabel}</label>
                  <textarea
                    id="fb-message"
                    rows={4}
                    value={fbMessage}
                    onChange={(e) => {
                      setFbMessage(e.target.value);
                      if (fbError) setFbError(null);
                    }}
                    placeholder={t.feedbackMessagePlaceholder}
                    aria-invalid={fbError ? 'true' : undefined}
                  />
                </div>

                {fbError && (
                  <p className="feedback-error" role="alert">
                    {fbError}
                  </p>
                )}

                <button
                  type="submit"
                  className="new-chat-btn"
                  disabled={fbStatus === 'sending'}
                >
                  {fbStatus === 'sending' ? t.feedbackSending : t.feedbackSubmit}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
