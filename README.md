# El Rescat de Bimba

Joc arcade en catala sobre el rescat de la Bimba, un caniche toy que ha estat raptada.

## Com jugar

1. Obre un servidor local al directori del projecte:
   ```bash
   python3 -m http.server 8101 --directory /Users/ferranmazaira/Documents/Projectes/cax
   ```
2. Obre al navegador: `http://127.0.0.1:8101`
3. Llegeix la intro, escull personatge i supera totes les fases.

## Controls

- `Fletxes`, `W`, `A`, `S`: moure's
- `D`: pegar, disparar amb pistola, obrir portes, agafar objectes i activar portes/coets

## Fases

- Intro: explica que han raptat la Bimba.
- Laieta: derrota Laieta, agafa la clau i obre la porta.
- Fora del Laieta: parc amb un carrer gran, mes carretera i molts cotxes; creua sense que t'atropellin.
- Casa: busca la pocio magica obrint portes amb `D`.
- Parc de gossos: dispara amb pistola per matar 10 gossos; cada tret recarrega 1 segon.
- Bosc de pistes: recull 5 pistes amb `D` i evita ombres, troncs i espines.
- Cova secreta: esquiva roques i agafa el cristall magic.
- Laboratori: activa 5 terminals amb `D` sense tocar els lasers.
- Muntanya del Vent: recull 4 reliquies mentre cauen pedres.
- Castell del Segrestador: activa 4 palancas i evita els guardians.
- Panta toxic: recull 4 nenufars i evita bombolles toxiques.
- Metro secret: recull 3 bitllets i esquiva trens.
- Lluna: agafa la bandera dels EEUU i derrota el robot.
- Fi: recuperes la Bimba.
