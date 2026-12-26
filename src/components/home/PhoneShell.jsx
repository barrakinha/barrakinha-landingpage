import React, { forwardRef } from 'react';

/*
  O corpo do celular. Não é imagem nem WebGL: são placas de CSS
  empilhadas em profundidade, então ele tem espessura de verdade quando
  a câmera gira, e a tela dentro dele continua sendo HTML que dá pra
  tocar. O tamanho inteiro sai de `--u`, quantos px vale 1 dp do app.

  `children` fica dentro da tela (cortado pelos cantos); `lifted` fica
  na frente dela, no mesmo sistema de medidas, e pode sair do vidro.
*/
const SLICES = 10;

/* A faixa original das capturas tem só 24 dp. O vidro cresce para cima
   e cobre essa faixa sem deslocar o mapa nem as áreas de toque. */
const StatusBar = () => (
  <div className="ph-status" aria-hidden="true">
    <span>19:24</span>
    <i />
    <svg viewBox="0 0 78 18" fill="currentColor">
      <path d="M1 15v-4h3v4zm5 0V8h3v7zm5 0V5h3v10zm5 0V2h3v13z" />
      <path d="M26 6a15 15 0 0 1 20 0l-2 2.3a12 12 0 0 0-16 0zm3.6 4a9.5 9.5 0 0 1 12.8 0l-2.1 2.2a6.5 6.5 0 0 0-8.6 0zm3.6 4a4 4 0 0 1 5.6 0L36 17z" />
      <rect x="53" y="3" width="21" height="12" rx="3" stroke="currentColor" strokeWidth="1.4" fill="none" opacity=".55" />
      <rect x="54.5" y="4.5" width="17" height="9" rx="1.6" />
      <rect x="76" y="7" width="1.8" height="4" rx=".9" />
    </svg>
  </div>
);

const PhoneShell = forwardRef(({ children, lifted, className = '' }, ref) => (
  <div ref={ref} className={`ph ${className}`}>
    {Array.from({ length: SLICES }, (_, i) => (
      <span key={i} aria-hidden="true" className="ph-slice" style={{ '--z': SLICES - i }} />
    ))}
    <span aria-hidden="true" className="ph-base" />
    <span aria-hidden="true" className="ph-key ph-key-a" />
    <span aria-hidden="true" className="ph-key ph-key-b" />
    <div className="ph-face">
      <div className="ph-screen">{children}</div>
      <StatusBar />
    </div>
    {lifted}
  </div>
));

PhoneShell.displayName = 'PhoneShell';
export default PhoneShell;
