declare namespace Express {
  export interface Request {
    user: { id: string; profile: string; isSuper: boolean; companyId: number };
    companyId: number | undefined;
    // Acesso do usuário (perfil, alcance e permissões) — ver AccessServices
    access?: import("../services/AccessServices/AccessService").Access;
    // A regra da rota já conferiu a permissão do perfil
    permissionGranted?: boolean;
  }
}
