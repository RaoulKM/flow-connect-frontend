import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Le proxy évite tout réglage CORS en local, y compris depuis un téléphone du réseau.
const proxy = { '/api': process.env.FLOW_BACKEND || 'http://127.0.0.1:8000' };
export default defineConfig({ plugins: [react()], server: { port: 5173, proxy, headers: { 'Referrer-Policy': 'no-referrer-when-downgrade' } } /* Exigé par Google en http://localhost. */, preview: { proxy } });
