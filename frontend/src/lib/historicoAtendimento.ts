export function eventoComMudanca(evento:{atualizacao:string;observacao?:string|null}):boolean {
  if(evento.atualizacao!=="STATUS"||!evento.observacao)return true;
  const partes=evento.observacao.split("→");
  const normalizar=(s:string)=>({ABERTA:"ATENCAO",RESOLVIDA:"RESOLVIDO"}[s.trim()]||s.trim());
  return partes.length!==2||normalizar(partes[0])!==normalizar(partes[1]);
}
