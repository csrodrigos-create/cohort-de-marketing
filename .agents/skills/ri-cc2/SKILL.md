---
name: ri-cc2
description: RI E3 · CC2 — Referenciar/arquivar concorrente. swipe-file organiza winners próprios; CC2 arquiva referência de concorrente trilhada a um Insight. Advance ri_concorrentes →referenciado. Adaptado de /swipe-file.
user_invocable: true
---

# RI · CC2 — Referenciar concorrente

> Nó **CC2** da espinha Revenue Intelligence (Estágio **E3 · Coleta/Inteligência**, entidade **Concorrente**).
> Executor: **Walker + Agente** (advance-mode em `ri_concorrentes`). Base adaptada: **`swipe-file`** — mas onde o swipe organiza winners **próprios**, CC2 arquiva **referência de concorrente**, sempre trilhada a um Insight.

## Propósito

Pegar um concorrente já enriquecido (E3/CC1) e **arquivá-lo como referência**: extrair o padrão acionável (hook, oferta, ângulo, formato) e **amarrá-lo a um Insight** que justifica guardá-lo. Avança `ri_concorrentes` para `referenciado`. NÃO copia o criativo do outro — extrai o **padrão** que inspira (mesma ética do swipe-file).

## Input (barramento DB)

`brief.rows`: linhas de **`ri_concorrentes`** a referenciar, cruzadas com **`ri_insights`** (o insight que dá razão de arquivar). Sem trilha a um Insight, não se arquiva.

## Processo

1. Ler o concorrente enriquecido e os insights qualificados.
2. Extrair o **padrão** (não o criativo literal): que hook/oferta/ângulo/formato inspira.
3. Amarrar ao `insight_id` que justifica a referência.
4. Avançar `status = referenciado` (o arquivamento final — `arquivado` — é gated no E9).

## Régua

Toda referência de concorrente amarrada a ≥1 Insight qualificado. Referência solta é entulho, não biblioteca.

## DoD

`ri_concorrentes.insight_id` gravado e `status` avançado para `referenciado`.

## Veto

1. ⛔ arquivar concorrente sem trilha a um Insight (referência sem razão)
2. ⛔ copiar o criativo literal do concorrente (extrair padrão, não plagiar)

## Contrato de saída (OBRIGATÓRIO)

Emitir em `fields` a entrada cuja chave é **coluna real de `ri_concorrentes`**:

- `key: "insight_id"` — `value` = o id do Insight que trilha a referência (ex.: `"ins-..."`)

> O advance-mode grava o campo E avança `status = referenciado` (contractOverride). Sem `insight_id` válido, o VETO barra o arquivamento.

Emitir também `summary`, `resultMarkdown` (o padrão referenciado + a trilha ao insight) e artifact `referencia-concorrente.md` (`format: "md"`).
