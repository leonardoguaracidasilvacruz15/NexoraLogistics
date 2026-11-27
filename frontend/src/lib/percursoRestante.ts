import type {Ponto} from "./viagens";
/** Keeps the destination fixed and removes the portion already travelled. */
export function percursoRestante(pontos:Ponto[],posicao:Ponto|null):Ponto[]{
 if(!posicao||pontos.length<2)return pontos;
 const cos=Math.max(.000001,Math.cos(posicao.latitude*Math.PI/180));let menor=Infinity,indice=0,projecao=pontos[0];
 for(let i=0;i<pontos.length-1;i++){
  const a=pontos[i],b=pontos[i+1],dx=(b.longitude-a.longitude)*cos,dy=b.latitude-a.latitude;
  const px=(posicao.longitude-a.longitude)*cos,py=posicao.latitude-a.latitude;
  const t=dx*dx+dy*dy===0?0:Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy)));
  const distancia=(px-t*dx)**2+(py-t*dy)**2;
  if(distancia<menor){menor=distancia;indice=i;projecao={latitude:a.latitude+t*(b.latitude-a.latitude),longitude:a.longitude+t*(b.longitude-a.longitude)};}
 }
 return [posicao,projecao,...pontos.slice(indice+1)];
}
