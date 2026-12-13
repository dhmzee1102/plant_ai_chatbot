import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import {
  askPlantExpert,
  warmUpServer,
  type ChatMessage,
  type ServerStatus,
} from './services/aiService';
import {
  buildSessionTitle,
  loadInitialTheme,
  loadSessions,
  saveSessions,
  saveTheme,
  type ChatSession,
  type ThemeMode,
} from './services/chatStorage';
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
import './App.css';

const SLOW_HINT_MS = 6000;
const DESKTOP_BREAKPOINT = 1024;

const FEATURED_STARTER = {
  title: 'Diagnose yellow, curling, or wilting leaves',
  summary:
    'Pinpoint whether leaf stress comes from root moisture, pH lock-out, nutrient deficiency, or insects under the leaves.',
  prompt:
    'My plant leaves are turning yellow and curling slightly. How do I tell if it is watering, nutrient deficiency, or pests?',
};

const SECONDARY_STARTERS = [
  {
    title: 'Jabatan Pertanian vegetable guides',
    summary: 'Check varieties, fertilizer schedules, EC, and pH for chili, tomato, cucumber, and more.',
    prompt:
      'What are the recommended fertilizer, EC, and pH guidelines for chili and tomato according to the Jabatan Pertanian Malaysia Pakej Teknologi Sayur-Sayuran guides?',
  },
  {
    title: 'Treat aphids, thrips & mites',
    summary: 'Identify leaf curl direction and safe late-afternoon spray steps.',
    prompt:
      'How do I identify and treat aphids, thrips, or spider mites on my crop leaves?',
  },
  {
    title: 'Tanya dalam Bahasa Melayu',
    summary: 'Jadual siraman, sukatan baja AB, dan kawalan penyakit tanaman.',
    prompt:
      'Daun pokok cili saya kerinting dan pucuk muda kekuningan. Apakah punca dan langkah rawatan mengikut panduan DOA?',
  },
];

const TOPIC_DRAFTS = [
  {
    label: 'Leaf symptom check',
    draft: 'My plant has yellow or spotted leaves. Plant type and where it started: ',
  },
  {
    label: 'Pests & leaf curl',
    draft: 'I see curling leaves or tiny insects on my plant. Here is what I notice: ',
  },
  {
    label: 'Watering, EC & soil pH',
    draft: 'Help me check my watering, EC, and pH routine for: ',
  },
  {
    label: 'Panduan sayur-sayuran (Jabatan Pertanian)',
    draft: 'Saya ingin semak panduan Jabatan Pertanian Malaysia (baja, jarak tanaman, atau perosak) untuk tanaman: ',
  },
];

function createSessionId(): string {
  return `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadInitialTheme());
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadSessions());
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    const existing = loadSessions();
    return existing.length > 0 ? existing[0].id : null;
  });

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

  const scrollRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const stickToBottom = useRef(true);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;
  const activeMessages = activeSession?.messages ?? [];
  const isBusy = streamingId !== null;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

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

  // Allow Escape to close the mobile/tablet navigation drawer and restore focus.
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

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottom.current) {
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
    el.style.height = `${el.scrollHeight}px`;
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
        setActiveSessionId(remaining.length > 0 ? remaining[0].id : null);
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
                    ? { ...m, text: 'Generation stopped before completion.' }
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
      setValidationMsg(
        'Enter a question about your plant, or pick one of the starter prompts.'
      );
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
      ? 'Jabatan Pertanian AI ready'
      : serverStatus === 'checking'
        ? 'Connecting to Jabatan Pertanian AI'
        : 'Offline plant guide active';

  return (
    <div className="workspace-root">
      <a href="#chat-composer" className="skip-link">
        Skip to message input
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
              <span className="brand-subtitle">Crop &amp; Plant Care</span>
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
              aria-label="Close navigation menu"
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
            <span>New chat</span>
          </button>
        </div>

        <nav
          className="sidebar-nav"
          aria-label="Conversations and plant topics"
        >
          <section className="nav-group" aria-labelledby="recent-chats-heading">
            <h2 id="recent-chats-heading" className="nav-group-heading">
              Recent chats
            </h2>
            {sessions.length === 0 ? (
              <p className="empty-history-note">
                No saved chats yet. Ask a plant question to keep a thread here.
              </p>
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
                      >
                        <span className="session-title">{session.title}</span>
                      </button>
                      <button
                        type="button"
                        className="session-delete-btn"
                        onClick={() => handleDeleteSession(session.id)}
                        aria-label={`Delete chat: ${session.title}`}
                        title="Delete chat"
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
              Prefill by topic
            </h2>
            <ul className="topic-list">
              {TOPIC_DRAFTS.map((topic) => (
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
            onClick={() =>
              setTheme((current) => (current === 'light' ? 'dark' : 'light'))
            }
            aria-pressed={theme === 'dark'}
          >
            {theme === 'light' ? <MoonIcon size={17} /> : <SunIcon size={17} />}
            <span>{theme === 'light' ? 'Dark theme' : 'Light theme'}</span>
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
                    ? 'Hide sidebar'
                    : 'Show sidebar'
                  : 'Open navigation menu'
              }
            >
              <SidebarIcon size={18} />
              <span className="topbar-toggle-label">
                {isDesktop ? (sidebarVisible ? 'Hide panel' : 'Chats') : 'Menu'}
              </span>
            </button>

            <div className="topbar-identity">
              <h1 className="topbar-title">AI-Man</h1>
              <span className="topbar-scope">Jabatan Pertanian Malaysia • Sayur-Sayuran</span>
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="topbar-new-btn"
              onClick={handleStartNewChat}
            >
              <PlusIcon size={16} />
              <span>New chat</span>
            </button>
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
                <span className="welcome-emblem">
                  <LeafMarkIcon size={26} />
                </span>
                <h2 className="welcome-heading">
                  What is happening with your plant today?
                </h2>
                <p className="welcome-lead">
                  Describe leaf symptoms, insect damage, or watering schedules, or
                  look up Jabatan Pertanian Malaysia Pakej Teknologi Sayur-Sayuran
                  guides in English or Bahasa Melayu.
                </p>
              </div>

              <div className="starter-layout">
                <button
                  type="button"
                  className="starter-card starter-featured"
                  onClick={() => void handleSend(FEATURED_STARTER.prompt)}
                >
                  <span className="starter-tag">Symptom diagnosis</span>
                  <span className="starter-title">{FEATURED_STARTER.title}</span>
                  <span className="starter-summary">
                    {FEATURED_STARTER.summary}
                  </span>
                </button>

                <div className="starter-secondary-grid">
                  {SECONDARY_STARTERS.map((item) => (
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
                      aria-label="Your message"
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
                    aria-label="AI-Man response"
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
                              ? 'Jabatan Pertanian Malaysia + Gemini'
                              : 'Offline Plant Guide'}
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
                          <span className="loading-label">
                            Searching Jabatan Pertanian guides and writing reply...
                          </span>
                        </div>
                      )}

                      {isStreaming && !msg.text && isSlow && (
                        <p className="cold-start-note" role="status">
                          Searching across all 16 Jabatan Pertanian Malaysia
                          Sayur-Sayuran guides. Your answer will stream in a
                          moment.
                        </p>
                      )}

                      {!isStreaming && msg.source === 'fallback' && (
                        <div className="offline-banner" role="status">
                          <p>
                            The live Jabatan Pertanian AI service could not be
                            reached, so this answer uses the built-in offline
                            plant guide.
                          </p>
                          <button
                            type="button"
                            className="offline-retry-btn"
                            onClick={() => void handleRetryBotReply(msg.id)}
                          >
                            <RefreshIcon size={15} />
                            <span>Retry live server</span>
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
                              copiedId === msg.id ? 'Copied reply' : 'Copy reply'
                            }
                          >
                            {copiedId === msg.id ? (
                              <>
                                <CheckIcon size={15} />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <CopyIcon size={15} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            className="action-btn"
                            onClick={() => void handleRetryBotReply(msg.id)}
                            aria-label="Regenerate reply"
                          >
                            <RefreshIcon size={15} />
                            <span>Retry</span>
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
                  Ask AI-Man about your plant or crop
                </label>
                <span className="composer-shortcut">
                  Enter to send, Shift+Enter for new line
                </span>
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
                  placeholder="Describe leaf color, pests, plant age (HLT), EC, or soil pH..."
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
                    aria-label="Stop generating reply"
                  >
                    <StopSquareIcon size={16} />
                    <span>Stop</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="composer-submit-btn"
                    aria-label="Send question"
                  >
                    <SendArrowIcon size={18} />
                    <span className="send-btn-text">Send</span>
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
                AI-Man retrieves from Jabatan Pertanian Malaysia Pakej Teknologi
                Sayur-Sayuran guides. Verify chemical doses on product labels
                before spraying.
              </p>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
