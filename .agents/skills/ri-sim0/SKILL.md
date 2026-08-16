---
name: ri-sim0
description: RI E4 · SIM0 — Compositor de Aposta. Projeta cenários 2×2 ancorados no baseline E3, premissas seladas, arquétipos do Hub, probabilidade com prova.
user_invocable: true
---

# RI · SIM0 — Simular cenários (Compositor de Aposta)

> Nó **SIM0** da espinha Revenue Intelligence (Estágio **E4 · Governança/Estratégia**, entidade **Campanha**, `loop`).
> Executor: **Agente + Humano** (create-mode em `ri_envelope`). Guardado por `sim0Guard` (5 VETOs duros).

## Propósito

SIM0 é o **Compositor de Aposta**: monta uma matriz **2×2 de cenários** projetados, **ancorados no realizado do E3** (baseline), cada premissa **selada** (contrato não-inferir), recomendando por cenário um **arquétipo que já existe no Hub** (SIM0 projeta, NÃO cria forma). Fecha o loop E9→E4.

## Input (barramento DB)

`brief.rows` + contexto: `ri_meta.veredito` + `ri_vision.vision.ambicao_futuro` + `ri_hub_playbooks` (arquétipos válidos) + `ri_medicao` (baseline E3). **Sem baseline E3 não há projeção — é VETO.**

## Processo

1. Ler o baseline E3 (realizado) e a ambição de futuro.
2. Compor **≥2 cenários** (2×2: ex. eixos otimista/conservador × canal A/B).
3. Para cada cenário: nomear, recomendar `arquetipo` **do Hub**, listar `premissas` **cada uma com `selo`** (`real` | `estimado` | `nao_fornecido`), atribuir `probabilidade` ∈ [0,1] **com `probabilidadeFonte`** (dado E3).

## Régua

Toda premissa selada + projeção rastreável ao baseline E3 (NÃO tempo).

## DoD

≥2 cenários · 100% premissas com selo · probabilidade ancorada em dado E3 · recomendação de arquétipo por cenário.

## Veto (os 5 — impossibilitar caminho errado)

1. ⛔ projetar sem baseline E3 (chute sem referência)
2. ⛔ cenário único, sem alternativa (mínimo 2 — é 2×2, não 1×1)
3. ⛔ premissa sem selo (contrato não-inferir)
4. ⛔ inventar arquétipo fora do Hub (SIM0 projeta, não cria forma)
5. ⛔ probabilidade sem prova (otimismo disfarçado de dado)

## Contrato de saída (OBRIGATÓRIO)

Emitir em `fields` **uma** entrada, chave = coluna real de `ri_envelope`:

- `key: "envelope"` — `value` = **string JSON** validada por `sim0Guard`/`assertCompositor`. Estrutura EXATA:

```json
{
  "baselineE3Present": true,
  "hubArquetipos": ["vsl-longa", "quiz-lead", "webinario"],
  "cenarios": [
    {
      "nome": "Conservador · Inbound",
      "arquetipo": "quiz-lead",
      "premissas": [
        { "texto": "CAC mantém patamar do E3", "selo": "real" },
        { "texto": "conversão sobe 10%", "selo": "estimado" }
      ],
      "probabilidade": 0.6,
      "probabilidadeFonte": "baseline E3: conversão média 3,2% (ri_medicao)"
    },
    {
      "nome": "Agressivo · Pago",
      "arquetipo": "vsl-longa",
      "premissas": [
        { "texto": "verba de mídia +40%", "selo": "estimado" }
      ],
      "probabilidade": 0.4,
      "probabilidadeFonte": "baseline E3: ROAS 2,1x histórico"
    }
  ]
}
```

> `baselineE3Present`, `hubArquetipos` (lista dos arquétipos válidos do Hub) e `cenarios` são LIDOS pelo `sim0Guard`. Se qualquer VETO disparar, a proposta é REJEITADA e o nó não cria o envelope.
> Só a chave `envelope` é gravada; o create-mode faz `status = rascunho`. O selo/hash (GV2) vem depois, no front-end.

Emitir também `summary`, `resultMarkdown` (a matriz 2×2 legível) e artifact `cenarios-2x2.json` (`format: "json"`).
