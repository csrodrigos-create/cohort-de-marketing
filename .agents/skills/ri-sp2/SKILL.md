---
name: ri-sp2
description: RI E3 · SP2 — Bancar 1 Insight. Espião estreitado a um sinal único selado (fonte, métrica, ciclo), qualificando a linha de ri_insights. Adaptado de /espiao-do-concorrente.
user_invocable: true
---

# RI · SP2 — Bancar Insight

> Nó **SP2** da espinha Revenue Intelligence (Estágio **E3 · Coleta/Inteligência**, entidade **Insight**).
> Executor: **Walker + Agente** (advance-mode em `ri_insights`). Base adaptada: **`espiao-do-concorrente`** — mas onde o espião entrega um dossiê inteiro, SP2 **banca UM insight único selado**.

## Propósito

Pegar um sinal já **coletado** (linha de `ri_insights` em `status=coletado`) e **bancá-lo**: cravar a métrica que sustenta, o ciclo em que foi observado e o grau de confiança — qualificando-o de `coletado → qualificado`. O espião olha **FORA** (mercado/concorrente) **e DENTRO** (própria operação); SP2 é a destilação: de todo o dossiê, qual é o **1 insight** que se banca com prova.

## Input (barramento DB)

`brief.rows`: linhas de **`ri_insights`** em `status=coletado` (o sinal bruto a qualificar), cruzadas com o dossiê de origem (`ri_concorrentes`, sinais de mercado) quando houver.

## Processo

1. Ler o sinal coletado e sua fonte (verbatim/dado bruto — nunca achismo).
2. Destilar **UM** insight: a afirmação que se sustenta sozinha, apoiada em prova.
3. Cravar a **métrica** que o banca, o **ciclo** de observação e a **confiança** (0-1).
4. Só qualifica se a amostra atinge o N mínimo — abaixo disso, **não qualifica** (VETO).

## Régua

Insight único, selado com fonte + métrica + ciclo. Um sinal sem prova não é insight — é palpite.

## DoD

Linha de `ri_insights` avançada para `qualificado`, com `metrica`, `ciclo` e `confianca` gravados.

## Veto

1. ⛔ qualificar com amostra abaixo do N mínimo (sinal fraco disfarçado de insight)
2. ⛔ banco de insight sem métrica que o sustente (achismo)
3. ⛔ métrica sem ciclo de observação (dado sem janela = irrastreável)

## Contrato de saída (OBRIGATÓRIO)

Emitir em `fields` as entradas cujas chaves são **colunas reais de `ri_insights`**:

- `key: "metrica"` — `value` = a métrica que banca o insight (ex.: `"CTR 4,2% no criativo de dor"`)
- `key: "ciclo"` — `value` = a janela de observação (ex.: `"últimos 14 dias"`)
- `key: "confianca"` — `value` = grau de confiança em `[0,1]` como string (ex.: `"0.8"`)

> O advance-mode grava esses campos E avança `status = qualificado` (contractOverride). Só qualifica com N mínimo — senão o VETO barra.

Emitir também `summary`, `resultMarkdown` (o insight bancado, legível) e artifact `insight-bancado.md` (`format: "md"`).
