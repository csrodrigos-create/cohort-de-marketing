---
name: ri-pl0
description: RI E6 · PL0 — Estratégia adaptativa aplicando parâmetros do Hub à peça. cro-funil otimiza; PL0 aplica o contrato do Hub + régua de tier na execução, sem inventar. Enrich cross-entity (ri_funis.parametros.estrategia_exec). Adaptado de /cro-funil.
user_invocable: true
---

# RI · PL0 — Estratégia adaptativa (aplica o Hub)

> Nó **PL0** da espinha Revenue Intelligence (Estágio **E6 · Game Plan/Execução**, entidade **Peça**).
> Executor: **Agente** (enrich-mode cross-entity). Base adaptada: **`cro-funil`** + método do Hub — mas onde `cro-funil` **otimiza** livremente, PL0 **aplica** os parâmetros que já vêm do contrato do Hub + régua de tier. E6 preenche; NÃO reinventa a forma (isso é E5 = VETO).

## Propósito

Pegar uma peça já roteada (com `via` cravada em MP3/PL2) e **desenhar a estratégia de execução**: como a peça roda dentro do parâmetro que o Hub definiu — sem alterar a contagem de touchpoints (lei do tier, herdada de FN1). É a camada de execução que **aplica** o esqueleto+parâmetros do Modelo à peça concreta.

## Input (barramento DB)

`brief.rows`: linhas de **`ri_pecas`** a executar (com `conteudo`, `via`, `ticket_tier`), cruzadas com o funil pai em **`ri_funis`** (`parametros`: touchpoints, cadência, sub_modo — o contrato do Hub que rege a execução).

## Processo

1. Ler a peça (conteúdo, via, tier) e os `parametros` do funil pai (o contrato do Hub já cravado em FN1).
2. **Aplicar** — derivar a estratégia de execução (sequência de disparo, gatilho de cada touchpoint, corte de churn) DENTRO dos parâmetros dados. Não aumenta nem corta touchpoints.
3. Emitir a `estrategia_exec` como enriquecimento do funil pai (subpath `ri_funis.parametros.estrategia_exec`).

## Régua

Estratégia ancorada no contrato do Hub (não no gosto). Touchpoints intocáveis (lei do tier). Execução prevê o churn, não só o disparo.

## DoD

`ri_funis.parametros.estrategia_exec` gravado (execução aplicada), sem avanço de status (enrich puro — E6 preenche, não muda o lifecycle da peça aqui).

## Veto

1. ⛔ alterar a contagem de touchpoints do funil pai (lei do tier / FN1 — intocável)
2. ⛔ inventar forma nova (arquétipo/sub_modo) — E6 aplica o que o Hub deu, E5 é quem compõe
3. ⛔ estratégia só de disparo, sem corte de churn/retenção

## Contrato de saída (cross-entity — ESCRITA DIFERIDA)

> **EDGE cross-entity.** PL0 lê `ri_pecas` mas grava num subpath de OUTRA tabela (`ri_funis.parametros.estrategia_exec`). O motor genérico (1 readTable → 1 stateTable por id de linha) **não** cobre essa escrita: emitir `estrategia_exec` em `fields` no enrich-mode gravaria na tabela ERRADA (`ri_pecas`). Portanto:

- `fields` vem **VAZIO** (enrich-mode vira no-op seguro — nada é gravado na tabela errada).
- O payload da estratégia vive no **artifact** `estrategia-exec.json` e no `resultMarkdown`.
- A gravação real do delta em `ri_funis.parametros.estrategia_exec` exige executor bespoke (`sideEffects` lendo o funil pai + merge JSONB) — **próximo passo**, fora do escopo desta ficha.

Formato do payload (artifact `estrategia-exec.json`, `format: "json"`):

```json
{
  "peca_id": "pec-...",
  "funil_id": "fun-...",
  "estrategia_exec": {
    "sequencia": ["D0 abre", "D2 prova", "D5 oferta"],
    "gatilhos": { "D2": "abriu D0", "D5": "clicou D2" },
    "corte_churn": "reengaja D9 quem não abriu D2",
    "touchpoints_herdados": 3,
    "tier_fonte": "High"
  }
}
```

Emitir também `summary` e `resultMarkdown` (a estratégia legível + a nota de que a gravação cross-entity está diferida ao executor bespoke).
