import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router';
import { queryClient } from './lib/api.js';
import App from './App.jsx';
import '@fontsource-variable/archivo/wdth.css';
import './styles/base.css';
import './styles/theme.css';
import './styles/app.css';
import './styles/light.css';

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={queryClient}><BrowserRouter><App /></BrowserRouter></QueryClientProvider>,
);
