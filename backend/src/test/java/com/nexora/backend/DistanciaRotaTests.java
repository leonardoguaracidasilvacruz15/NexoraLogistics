package com.nexora.backend;
import static org.junit.jupiter.api.Assertions.*;
import java.util.List;
import org.junit.jupiter.api.Test;
import com.nexora.backend.rastreamento.RotasPlanejadasService;
import com.nexora.backend.rastreamento.RotasPlanejadasService.Ponto;
class DistanciaRotaTests {
 @Test void medeDistanciaAoSegmentoEAsExtremidades(){var rota=List.of(new Ponto(0.0,0.0),new Ponto(0.0,0.02));assertEquals(0,RotasPlanejadasService.distanciaMetros(rota,new Ponto(0.0,0.01)),0.1);assertEquals(1111.95,RotasPlanejadasService.distanciaMetros(rota,new Ponto(0.01,0.01)),1);assertEquals(1111.95,RotasPlanejadasService.distanciaMetros(rota,new Ponto(0.0,0.03)),1);}
 @Test void respeitaCurvasMarcadasEmVezDeUsarUmaLinhaReta(){var rota=List.of(new Ponto(0.0,0.0),new Ponto(0.02,0.0),new Ponto(0.02,0.02));assertEquals(0,RotasPlanejadasService.distanciaMetros(rota,new Ponto(0.01,0.0)),0.1);assertTrue(RotasPlanejadasService.distanciaMetros(rota,new Ponto(0.01,0.01))>1000);}
 @Test void trataAntimeridianoEPontosDuplicados(){assertEquals(0,RotasPlanejadasService.distanciaMetros(List.of(new Ponto(0.0,179.99),new Ponto(0.0,-179.99)),new Ponto(0.0,180.0)),0.1);assertEquals(1111.95,RotasPlanejadasService.distanciaMetros(List.of(new Ponto(0.0,0.0),new Ponto(0.0,0.0)),new Ponto(0.01,0.0)),1);}
}
