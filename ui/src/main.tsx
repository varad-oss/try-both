import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { start } from './bridge';
import './styles/tokens.css';
import './styles/app.css';

// The frame shows at once; the theme follows as soon as Jira gives it.
void start().catch(() => undefined);
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
