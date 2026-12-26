import React from 'react';
import { Analytics } from '@vercel/analytics/react';
import '@/home.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/Header';
import Journey from '@/components/home/Journey';
import Cravings from '@/components/home/Cravings';
import VendorCall from '@/components/home/VendorCall';
import Closing from '@/components/home/Closing';
import Footer from '@/components/Footer';
import MobileCTABar from '@/components/MobileCTABar';

/*
  A home é um pedido só, do fim de tarde à noite.

  Journey: hero e "como funciona" numa cena contínua, em que a rolagem
  (ou o toque no celular) leva o pedido do mapa até a barraca, enquanto
  o sol se põe. Cravings segue na noite; VendorCall amanhece na
  mostarda; Closing fecha no laranja da marca.

  O header não tem fundo próprio aqui: ele toma a cor da seção que está
  passando embaixo (ver Header, `flush`).
*/
function App() {
  return (
    <>
      <div className="hm">
        <Header flush />
        <main>
          <Journey />
          <Cravings />
          <VendorCall />
          <Closing />
        </main>
        <Footer />
        <MobileCTABar />
      </div>
      <Toaster />
      <Analytics />
    </>
  );
}

export default App;
