import React from 'react';
import { ORDERS_OPEN } from '@/config';

/* O selo "Em breve" do que depende de pedir pelo app. Some sozinho
   quando os pedidos abrem (ORDERS_OPEN em src/config.js). */
const Soon = () => (ORDERS_OPEN ? null : <span className="soon-tag">Em breve</span>);

export default Soon;
