/*

   DO NOT REMOVE / NÃO REMOVER

   VERSÃO EM PORTUGUÊS MAIS ABAIXO

   
   BASIC LICENSE INFORMATION:

   Author: Claudemir Todo Bom
   Email: claudemir@todobom.com
   
   Licensed under the AGPLv3 as stated on LICENSE.md file
   
   Any work that uses code from this file is obligated to 
   give access to its source code to all of its users (not only
   the system's owner running it)
   
   EXCLUSIVE LICENSE to use on closed source derived work can be
   purchased from the author and put at the root of the source
   code tree as proof-of-purchase.



   INFORMAÇÕES BÁSICAS DE LICENÇA

   Autor: Claudemir Todo Bom
   Email: claudemir@todobom.com

   Licenciado sob a licença AGPLv3 conforme arquivo LICENSE.md
    
   Qualquer sistema que inclua este código deve ter o seu código
   fonte fornecido a todos os usuários do sistema (não apenas ao
   proprietário da infraestrutura que o executa)
   
   LICENÇA EXCLUSIVA para uso em produto derivado em código fechado
   pode ser adquirida com o autor e colocada na raiz do projeto
   como prova de compra. 
   
 */

import React, { useEffect, useState } from "react";

import Grid from "@material-ui/core/Grid";
import FormControl from "@material-ui/core/FormControl";
import useSettings from "../../../hooks/useSettings";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import TextField from "@material-ui/core/TextField";
import { Typography } from "@material-ui/core";
import { getBackendURL } from "../../../services/config";

const useStyles = makeStyles(_ => ({
  fieldContainer: {
    width: "100%",
    textAlign: "left"
  }
}));

const FIELDS = [
  { key: "owenCnpj", label: "CNPJ", sm: 6, md: 4 },
  { key: "owenToken", label: "Token", sm: 3, md: 12 },
  { key: "owenSecretKey", label: "Secret Key", sm: 3, md: 12 }
];

/** Recebimento de assinaturas via PIX pelo PixPDV (credenciais da conta). */
export default function PixPdvSettings(props) {
  const { settings } = props;
  const classes = useStyles();
  const [values, setValues] = useState({});
  const { update } = useSettings();

  useEffect(() => {
    if (Array.isArray(settings)) {
      const newSettings = {};
      settings.forEach(setting => {
        if (setting.key.startsWith("_owen")) {
          newSettings[setting.key.substring(1)] = setting.value;
        }
      });
      setValues(newSettings);
    }
  }, [settings]);

  async function handleSaveSetting(key) {
    if (typeof values[key] !== "string") {
      return;
    }
    await update({ key: `_${key}`, value: values[key] });
    toast.success("Operação atualizada com sucesso.");
  }

  return (
    <>
      <div>
        <p>
          <b>PixPDV</b> é uma implementação para recebimento das assinaturas via
          PIX através do parceiro PixPDV.
        </p>
      </div>
      <Grid spacing={3} container>
        {FIELDS.map(field => (
          <Grid key={field.key} xs={12} sm={field.sm} md={field.md} item>
            <FormControl className={classes.fieldContainer}>
              <TextField
                id={`${field.key}Field`}
                label={field.label}
                variant="standard"
                name={field.key}
                value={values[field.key] || ""}
                onChange={e =>
                  setValues({ ...values, [field.key]: e.target.value })
                }
                onBlur={() => handleSaveSetting(field.key)}
              />
            </FormControl>
          </Grid>
        ))}
        <Grid xs={12} item>
          <Typography variant="h5" color="primary" gutterBottom>
            Configuração do Webhook
          </Typography>
          <Typography variant="body1">
            No painel de configurações da sua conta você precisa configurar o
            webhook para o seguinte conteúdo:
          </Typography>
          <Typography variant="body2" component="pre">
            {getBackendURL()}/subscription/webhook
          </Typography>
        </Grid>
      </Grid>
    </>
  );
}
