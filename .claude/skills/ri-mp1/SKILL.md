---
name: ri-mp1
description: RI E5 · MP1 — Compor N funis (multi-topologia). metodo-funil desenha 1 funil; MP1 compõe a topologia multi-funil ancorada nos insights. Enricher de ri_funis.topologia. Adaptado de /metodo-funil.
user_invocable: true
---

# RI · MP1 — Multi-funil

> Nó **MP1** da espinha Revenue Intelligence (Estágio **E5 · Mapa/Estratégia**, entidade **Campanha**).
> Executor: **Agente** (enrich-mode em `ri_funis`). Base adaptada: **`metodo-funil`** — mas onde o método desenha **1** funil, MP1 compõe a **topologia de N funis** (multi).

## Propósito

Pegar os funis e os insights qualificados (E3) e **compor a topologia multi-funil**: como N funis se encaixam por estágio de consciência, cada um referenciando os insights que o justificam. É o método de elevação de consciência do Alan Nicolas aplicado em **composição** (não um funil isolado, mas o arranjo de vários).

## Input (barramento DB)

`brief.rows`: linhas de **`ri_funis`** a compor, cruzadas com **`ri_insights`** (qualificados, para referência) — cada nó da topologia carrega o insight que o embasa.

## Processo

1. Ler os funis e os insights qualificados disponíveis.
2. Diagnosticar o estágio de consciência (1-5) que cada funil endereça.
3. Compor a **topologia**: N funis encadeados, cada arquétipo referenciando `insight_id`.
4. Entregar a topologia como enriquecimento (não avança status — E5 compõe, E6 ativa).

## Régua

Cada funil da topologia casa com um estágio de consciência e referencia ≥1 insight qualificado. Funil sem insight que o embase é chute.

## DoD

`ri_funis.topologia` gravada (multi-funil composto), sem avanço de status (enrich puro).

## Veto

1. ⛔ funil na topologia sem insight qualificado que o embase
2. ⛔ copiar-colar 1 funil-modelo para todos os estágios (o método é elevação, cada estágio exige forma diferente)

## Contrato de saída (OBRIGATÓRIO)

Emitir em `fields` **uma** entrada, chave = coluna real de `ri_funis`:

- `key: "topologia"` — `value` = **string JSON** com o array de funis compostos:

```json
{
  "funis": [
    {
      "estagio_consciencia": 3,
      "arquetipo": "quiz-lead",
      "insight_ref": "ins-...",
      "papel": "topo — capta problema-consciente"
    },
    {
      "estagio_consciencia": 5,
      "arquetipo": "vsl-longa",
      "insight_ref": "ins-...",
      "papel": "fundo — mais-consciente, oferta"
    }
  ]
}
```

> Só a chave `topologia` é gravada (coluna de `ri_funis`); enrich-mode NÃO avança `status`. A ativação é E6 (FN2).

Emitir também `summary`, `resultMarkdown` (a topologia legível) e artifact `multi-funil-topologia.json` (`format: "json"`).
