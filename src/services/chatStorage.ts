import type { ChatMessage } from './aiService';
import type { LangMode } from '../i18n';

export type ThemeMode = 'light' | 'dark';

export interface ChatSession {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}

const SESSIONS_KEY = 'aiman_plant_sessions_v1';
const THEME_KEY = 'aiman_plant_theme_v1';
const LANG_KEY = 'aiman_plant_lang_v1';

export function buildSessionTitle(firstPrompt: string): string {
  const cleaned = firstPrompt.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 44) return cleaned || 'New plant chat';
  const cut = cleaned.slice(0, 44);
  const lastSpace = cut.lastIndexOf(' ');
  return `${lastSpace > 20 ? cut.slice(0, lastSpace) : cut}...`;
}

export function loadSessions(): ChatSession[] {
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ChatSession =>
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        Array.isArray(item.messages)
    );
  } catch {
    return [];
  }
}

export function saveSessions(sessions: ChatSession[]): void {
  try {
    // Keep only conversations that contain at least one message so empty drafts do not clutter history.
    const nonEmpty = sessions.filter((s) => s.messages.length > 0).slice(0, 40);
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(nonEmpty));
  } catch {
    // Ignore storage quota failures in private browsing modes.
  }
}

export function loadInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Fall back to system preference when storage is blocked.
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage failures.
  }
}

export function loadInitialLang(): LangMode {
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'ms') return saved;
  } catch {
    // Fall back to English when storage is blocked.
  }
  return 'en';
}

export function saveLang(lang: LangMode): void {
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ignore storage failures.
  }
}
