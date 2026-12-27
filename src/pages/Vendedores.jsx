import React from 'react';
import { Analytics } from '@vercel/analytics/react';
import '@/home.css';
import '@/vendedores.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/Header';
import VendorDay from '@/components/vendedores/VendorDay';
import VendorFaq from '@/components/vendedores/VendorFaq';
import Keep from '@/components/vendedores/Keep';
import SoldOut from '@/components/vendedores/SoldOut';
import VendorShareLink from '@/components/VendorShareLink';
import Closing from '@/components/home/Closing';
import Footer from '@/components/Footer';
import MobileCTABar from '@/components/MobileCTABar';

/*
  /vendedores, a página de quem tem barraca: a mesma noite da home,
  vista do balcão.

  VendorDay: abrir a barraca acende a barraca, e um pedido vai do
  "aceitar" ao "entregue". Keep: a notinha de quanto custa.
  SoldOut: o cardápio, com o "Acabou" funcionando. VendorShareLink: o
  link da barraca no WhatsApp. Closing: o convite.
*/
const Vendedores = () => (
  <>
    <div className="hm">
      <Header flush />
      <main>
        <VendorDay />
        <Keep />
        <SoldOut />
        <VendorShareLink />
        <VendorFaq />
        <Closing vendor />
      </main>
      <Footer />
      <MobileCTABar />
    </div>
    <Toaster />
    <Analytics />
  </>
);

export default Vendedores;
