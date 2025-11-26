export interface TelegramResult {
  id: string;
  name: string;
  description: string;
  link: string;
  type: 'channel' | 'group' | 'bot' | 'unknown';
}

export interface SearchSource {
  title: string;
  uri: string;
}

export interface SearchState {
  isLoading: boolean;
  results: TelegramResult[];
  sources: SearchSource[];
  error: string | null;
  rawError?: string | null;
  hasSearched: boolean;
}

// Telegram Web App Types
declare global {
  interface Window {
    Telegram: {
      WebApp: {
        ready: () => void;
        expand: () => void;
        openTelegramLink: (url: string) => void;
        openLink: (url: string, options?: { try_instant_view?: boolean }) => void;
        initData: string;
        initDataUnsafe: any;
        colorScheme: 'light' | 'dark';
        themeParams: {
          bg_color?: string;
          text_color?: string;
          hint_color?: string;
          link_color?: string;
          button_color?: string;
          button_text_color?: string;
        };
        isExpanded: boolean;
        viewportHeight: number;
      }
    }
  }
}