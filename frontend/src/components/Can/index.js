import { useContext } from "react";
import rules from "../../rules";
import { AuthContext } from "../../context/Auth/AuthContext";

/**
 * Mostra `yes` quando o usuário logado pode fazer a ação. A decisão vem das
 * permissões do perfil de acesso (22/12/2026), não mais de admin/usuário.
 */
const Can = ({ perform, yes = () => null, no = () => null }) => {
  const { user } = useContext(AuthContext);
  return rules[perform]?.(user) ? yes() : no();
};

export { Can };
