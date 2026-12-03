import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register Google Maps Platform Demo-Key Quota Error Detection before rendering
const dispatchGmpQuotaEvent = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};

(window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
  dispatchGmpQuotaEvent();
};

const originalConsoleError = console.error;
console.error = (...args: unknown[]) => {
  const joined = args.map((a) => String(a ?? '')).join(' ');
  if (
    joined.includes('OverQuotaMapError') ||
    joined.includes('QuotaExceededError')
  ) {
    dispatchGmpQuotaEvent();
  }
  originalConsoleError.apply(console, args);
};

createRoot(document.getElementById('root')!).render(<App />);
