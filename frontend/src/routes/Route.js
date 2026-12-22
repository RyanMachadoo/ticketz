import React, { useContext } from "react";
import { Route as RouterRoute, Redirect } from "react-router-dom";

import { AuthContext } from "../context/Auth/AuthContext";
import { canOpen } from "../helpers/access";
import { i18n } from "../translate/i18n";
import BackdropLoading from "../components/BackdropLoading";

const Route = ({ component: Component, isPrivate = false, ...rest }) => {
  const { isAuth, loading, user } = useContext(AuthContext);

  if (!isAuth && isPrivate) {
    return (
      <>
        {loading && <BackdropLoading />}
        <Redirect to={{ pathname: "/login", state: { from: rest.location } }} />
      </>
    );
  }

  if (isAuth && !isPrivate) {
    return (
      <>
        {loading && <BackdropLoading />}
        <Redirect to={{ pathname: "/", state: { from: rest.location } }} />;
      </>
    );
  }

  // Tela fora do perfil de acesso: a inicial leva às conversas; as outras
  // explicam o motivo em vez de abrir uma tela cheia de erros.
  if (isPrivate && user?.id && !canOpen(user, rest.path)) {
    return (
      <RouterRoute {...rest}>
        {rest.path === "/" ? (
          <Redirect to="/tickets" />
        ) : (
          <div
            style={{ padding: 32, textAlign: "center" }}
            data-testid="no-access"
          >
            {i18n.t("access.noPage")}
          </div>
        )}
      </RouterRoute>
    );
  }

  return (
    <>
      {loading && <BackdropLoading />}
      <RouterRoute {...rest} component={Component} />
    </>
  );
};

export default Route;
