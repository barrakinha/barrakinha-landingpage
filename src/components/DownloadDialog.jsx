import React from 'react';
import { X } from 'lucide-react';
import { config } from '@/config';

// Os links continuam funcionando sem JS, no celular e ao abrir em nova aba.
export function showDownload(event) {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!window.matchMedia('(min-width: 768px) and (pointer: fine)').matches) return;
  const dialog = document.getElementById('download-app');
  if (!dialog?.showModal) return;
  event.preventDefault();
  dialog.showModal();
}

export default function DownloadDialog() {
  return (
    <dialog id="download-app" className="download-dialog" aria-labelledby="download-title"
      aria-describedby="download-help" onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}>
      <div className="relative px-8 py-9 text-center">
        <form method="dialog">
          <button type="submit" aria-label="Fechar" className="absolute right-3 top-3 grid size-10 place-items-center rounded-full hover:bg-black/5">
            <X size={21} />
          </button>
        </form>
        <img src="/icon.png" alt="" width="56" height="56" className="mx-auto rounded-2xl" />
        <h2 id="download-title">Baixe a Barrakinha</h2>
        <p id="download-help">Aponte a câmera do seu Android para o QR Code e abra a Google Play.</p>
        <img src="/google-play.svg" alt="QR Code para baixar a Barrakinha no Google Play" width="212" height="212"
          loading="lazy" className="mx-auto my-5 rounded-2xl" />
        <a href={config.playStoreUrl} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center rounded-full bg-night px-6 font-bold text-white hover:bg-[#382820]">
          Abrir no Google Play
        </a>
      </div>
    </dialog>
  );
}
