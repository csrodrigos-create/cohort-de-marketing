---
name: ri-fb-sim
description: RI E9 · FB-sim — Colher acerto de cenário (calibra SIM0). cro-funil otimiza peça; FB-sim mede realizado×projetado e colhe o delta que recalibra o envelope. Enrich cross-entity (ri_envelope.envelope.deltas). VETO recalibrar sem realizado medido. Adaptado de /cro-funil.
user_invocable: true
---

# RI · FB-sim — Colher acerto de cenário

> Nó **FB-sim** da espinha Revenue Intelligence (Estágio **E9 · Feedback/Colheita**, entidade **Envelope**).
> Executor: **Agente** (enrich-mode cross-entity, loop de harvest). Base adaptada: **`cro-funil`** + leitura de métricas — mas onde `cro-funil` otimiza a peça olhando pra frente, FB-sim olha pra **trás**: compara o **realizado** (E9) contra os **cenários projetados** (E4/SIM0) e colhe o **delta** que recalibra a próxima aposta.

## Propósito

Fechar o loop da governança: pegar o que foi **medido** (`ri_medicao.realizado`) e confrontar com a **matriz 2×2 de cenários** que SIM0 projetou (`ri_envelope.envelope.cenarios`). O acerto/erro de cada cenário vira `deltas` — o aprendizado que calibra o próximo SIM0. É a **subida do eixo meta**: E4 projeta (descida), E9 mede e devolve o gap (subida).

## Input (barramento DB)

`brief.rows`: linhas de **`ri_medicao`** com `realizado` (o número que aconteceu), cruzadas com **`ri_envelope`** (`envelope.cenarios`: a matriz 2×2 projetada em SIM0, contra a qual o realizado é confrontado).

## Processo

1. Ler o `realizado` (ri_medicao) e os `cenarios` projetados (ri_envelope.envelope.cenarios).
2. Confrontar: qual cenário a realidade validou? Qual furou? **Medir o gap** (realizado − projetado) por cenário.
3. Colher o `delta` — o ajuste de probabilidade/premissa que o próximo SIM0 deve absorver.
4. Emitir os `deltas` como enriquecimento do envelope (subpath `ri_envelope.envelope.deltas`).

## Régua

Delta ancorado no **realizado medido** (não em achismo de pós-jogo). Cada cenário projetado recebe seu veredito (validou/furou + gap numérico). Colheita alimenta a recalibração, não a narrativa.

## DoD

`ri_envelope.envelope.deltas` gravado (acertos colhidos), sem avanço de status (enrich puro — a colheita alimenta o próximo ciclo, não muda o lifecycle do envelope atual).

## Veto

1. ⛔ **recalibrar sem realizado medido** (delta sem `ri_medicao.realizado` é chute — a colheita é do DADO, não da esperança)
2. ⛔ colher só o cenário que "deu certo" (todo cenário projetado recebe veredito — inclusive o que furou)
3. ⛔ inventar premissa nova na colheita (FB-sim mede o gap; quem projeta premissa é SIM0/E4)

## Contrato de saída (cross-entity — ESCRITA DIFERIDA)

> **EDGE cross-entity.** FB-sim lê `ri_medicao` mas grava num subpath de OUTRA tabela (`ri_envelope.envelope.deltas`). Mesmo limite do PL0: o motor genérico não cobre a escrita cross-entity — emitir `deltas` em `fields` gravaria na tabela ERRADA (`ri_medicao`). Portanto:

- `fields` vem **VAZIO** (enrich-mode vira no-op seguro).
- O payload da colheita vive no **artifact** `deltas-cenario.json` e no `resultMarkdown`.
- A gravação real em `ri_envelope.envelope.deltas` exige executor bespoke (`sideEffects` lendo o envelope pai + merge JSONB) — **próximo passo**, fora do escopo desta ficha.

Formato do payload (artifact `deltas-cenario.json`, `format: "json"`):

```json
{
  "envelope_id": "env-...",
  "medicao_id": "med-...",
  "deltas": [
    {
      "cenario": "otimista",
      "projetado": 100000,
      "realizado": 78000,
      "gap": -22000,
      "veredito": "furou",
      "recalibra": "reduzir probabilidade do cenário otimista de 0.4 → 0.25"
    }
  ]
}
```

Emitir também `summary` e `resultMarkdown` (o veredito por cenário + o gap + a nota de que a gravação cross-entity está diferida ao executor bespoke).
