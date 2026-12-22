import React from "react";

import Tickets from "../TicketsCustom";

/**
 * Tela de conversas. Desde 22/12/2026 o celular usa a mesma tela do
 * computador (pastas), que se adapta sozinha: lista em tela cheia e, ao abrir
 * uma conversa, a conversa em tela cheia. A tela antiga de abas
 * (pages/TicketsAdvanced) não é mais usada.
 */
export default function TicketResponsiveContainer() {
  return <Tickets />;
}
