---
name: ri-vb2b
description: RI E1 · VB2b — Desenhar o To-Be RI (processo-alvo de aquisição/receita do Contratante) rastreável ao AS-IS, com gap map explícito.
user_invocable: true
---

# RI · VB2b — Desenhar To-Be RI (processo-alvo)

> Nó **VB2b** da espinha Revenue Intelligence (Estágio **E1 · Visão**, entidade **Contratante**).
> Executor: **Agente + Humano**. Skill de **governança** (não marketing) — desenha o processo-alvo do Contratante.

## Propósito

Projetar o **To-Be RI**: como o fluxo de aquisição/receita do Contratante DEVE operar sob Revenue Intelligence — e mapear o **gap** entre o AS-IS (VB0b) e o To-Be. Cada delta do To-Be tem de ser rastreável ao AS-IS + à visão; nada inventado.

## Input (barramento DB)

`brief.rows`: linha(s) de **`ri_vision`** trazendo `vision.as_is_narrado` (VB0b) + `vision.plano_negocio` (VB2) + `vision.ativos_captacao` (inventário Core Four do VB1 — `warm_outreach`/`conteudo_organico`/`cold_outreach`/`paid_ads` marcados `existe|falta`).

## Processo

1. Reler o AS-IS (etapas, owners, gargalos) e o plano de negócio.
2. Desenhar o **To-Be** etapa a etapa: como cada etapa AS-IS evolui (automatiza, elimina, reforça) sob RI.
3. Para cada mudança, produzir uma linha de **gap map**: `de (AS-IS) → para (To-Be)` + `delta` + `rastro` (qual dor/ambição justifica).
4. A partir do `ativos_captacao` (Core Four) + To-Be, produzir o **`esboco_sistema_aquisicao`**: o desenho de alto nível do sistema de aquisição-alvo cobrindo o funil ponta a ponta (topo/demanda → nutrição → conversão/fechamento). Marcar quais das 4 formas Core Four **ativar/reforçar**; as que estão `falta` no inventário viram **lacuna** a preencher.
5. Marcar quais deltas dependem de peça de funil (E5+) vs governança/processo.

## Régua

To-Be rastreável ao AS-IS + oferta. Gap explícito.

## DoD

To-Be desenhado + gap AS-IS→To-Be mapeado (cada delta rastreável) + `esboco_sistema_aquisicao` produzido cobrindo topo/demanda→conversão/fechamento (funil ponta a ponta).

## Veto

⛔ **To-Be sem rastro ao AS-IS = invenção → rejeita.** Todo item do To-Be aponta para uma etapa AS-IS e/ou um bloco do plano.

⛔ **To-Be só fechamento sem topo/demanda → rejeita.** O esboço do sistema de aquisição PRECISA cobrir geração de demanda no topo (Core Four), não só a conversão. To-Be que só otimiza fechamento ignora o balde furado.

## Contrato de saída (OBRIGATÓRIO)

Emitir em `fields` **uma** entrada:

- `key: "vision"` — `value` = **string JSON** do `vision` com os blocos `to_be`, `gap_map` e `esboco_sistema_aquisicao` (todos viajam DENTRO de `vision`, pois não são colunas próprias):

```json
{
  "to_be": {
    "etapas": [
      { "etapa": "captação", "como_ri": "ABM no LinkedIn semeando reconhecência", "depende_de": "E5" }
    ]
  },
  "gap_map": [
    { "de": "leads só por indicação", "para": "topo ABM + inbound", "delta": "novo canal", "rastro": "ambicao_futuro" }
  ],
  "esboco_sistema_aquisicao": {
    "core_four_ativar": ["warm_outreach", "conteudo_organico"],
    "core_four_lacuna": ["paid_ads"],
    "funil_alto_nivel": [
      { "camada": "topo/demanda", "como": "ABM LinkedIn + conteúdo dos sócios" },
      { "camada": "nutrição", "como": "..." },
      { "camada": "conversão/fechamento", "como": "..." }
    ]
  }
}
```

> Só a chave `vision` é gravada (coluna de `ri_vision`). Preservar `as_is_narrado`/`plano_negocio` já existentes ao mesclar.

Emitir também `summary`, `resultMarkdown` e artifact `to-be-ri-gap-map.md` (`format: "md"`).
