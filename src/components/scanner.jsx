import { useState } from 'react';
import { prepareZXingModule, Scanner } from '@yudiel/react-qr-scanner';
import { BarcodeDetector } from 'barcode-detector/ponyfill';
import wasm from 'zxing-wasm/reader/zxing_reader.wasm?url';
import { ImageUp } from 'lucide-react';
import { t } from '../lib/i18n.js';

// Sans cela, le décodeur serait téléchargé depuis un CDN externe.
prepareZXingModule({ overrides: { locateFile: (path, prefix) => (path.endsWith('.wasm') ? wasm : prefix + path) } });

/** Caméra en direct ; photo en secours (caméra refusée, ou page servie en http). */
export function QrScanner({ onRead, paused }) {
  const [problem, setProblem] = useState(() => (navigator.mediaDevices ? '' : t('La caméra en direct exige une adresse https. Prenez le QR en photo.', 'The live camera needs an https address. Take a photo of the QR.')));
  const [camera, setCamera] = useState(!!navigator.mediaDevices);
  const accept = (codes) => {
    const hit = codes.find((c) => c.rawValue.startsWith('FCQR.'));
    if (hit) onRead(hit.rawValue);
    else setProblem(codes.length ? t('Ce QR n’est pas un QR de pointage.', 'This is not an attendance QR.') : t('Aucun QR lisible. Rapprochez-vous et évitez les reflets.', 'No readable QR. Move closer and avoid glare.'));
  };
  async function photo(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { accept(await new BarcodeDetector({ formats: ['qr_code'] }).detect(file)); } catch { accept([]); }
  }
  return (
    <div>
      {camera && (
        <div className="scanbox">
          <Scanner formats={['qr_code']} paused={paused} sound={false} constraints={{ facingMode: 'environment' }} onScan={accept}
            onError={() => { setCamera(false); setProblem(t('Caméra indisponible. Autorisez-la dans le navigateur, ou prenez le QR en photo.', 'Camera unavailable. Allow it in the browser, or take a photo of the QR.')); }} />
        </div>
      )}
      {problem && <p className="notice" role="alert">{problem}</p>}
      <label className="upload-logo wide"><ImageUp /> {t('Prendre le QR en photo', 'Take a photo of the QR')}<input type="file" accept="image/*" capture="environment" disabled={paused} onChange={photo} /></label>
    </div>
  );
}
