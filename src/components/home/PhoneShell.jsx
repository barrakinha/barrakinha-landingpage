import React, { forwardRef } from 'react';

/*
  O corpo do celular. Não é imagem nem WebGL: são placas de CSS
  empilhadas em profundidade, então ele tem espessura de verdade quando
  a câmera gira, e a tela dentro dele continua sendo HTML que dá pra
  tocar. O tamanho inteiro sai de `--u`, quantos px vale 1 dp do app.

  `children` fica dentro da tela (cortado pelos cantos); `lifted` fica
  na frente dela, no mesmo sistema de medidas, e pode sair do vidro.
*/
const SLICES = 9;

const PhoneShell = forwardRef(({ children, lifted, className = '' }, ref) => (
  <div ref={ref} className={`ph ${className}`}>
    {Array.from({ length: SLICES }, (_, i) => (
      <span key={i} aria-hidden="true" className="ph-slice" style={{ '--z': SLICES - i }} />
    ))}
    <span aria-hidden="true" className="ph-key ph-key-a" />
    <span aria-hidden="true" className="ph-key ph-key-b" />
    <div className="ph-face">
      <div className="ph-screen">{children}</div>
    </div>
    {lifted}
  </div>
));

PhoneShell.displayName = 'PhoneShell';
export default PhoneShell;
