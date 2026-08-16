---
name: ri-vb1
description: RI E1 · VB1 — Enriquecer o Contratante (própria empresa) com sinais + fallback A→B + selos de fonte, e declarar a ambição de futuro.
user_invocable: true
---

# RI · VB1 — Enriquecer (Contratante)

> Nó **VB1** da espinha Revenue Intelligence (Estágio **E1 · Visão**, entidade **Contratante**).
> Executor: **Agente** (enrich-mode sobre `ri_vision`). Skill de **cold-start** — enriquece a PRÓPRIA empresa.

## Propósito

A partir das sementes, **enriquecer o retrato do Contratante** com sinais verificáveis (site, redes, reviews, faturamento aparente, posicionamento, concorrentes diretos) e **declarar a ambição de futuro** com horizonte. Cada sinal carrega **fonte + score de confiança** (crave arquitetura #1: checklist de enriquecimento com fallback A→B + selos).

## Input (barramento DB)

`brief.rows`: linha(s) de **`ri_vision`** trazendo `vision.sementes`.

## Processo (checklist com fallback A→B)

Para cada campo do checklist, tentar **fonte A (primária)**; se indisponível, cair para **fonte B (secundária)**, sempre carimbando a procedência:

| Campo | Fonte A | Fonte B (fallback) |
|---|---|---|
| Posicionamento | site oficial | LinkedIn/bio redes |
| Oferta atual | página de vendas | anúncios ativos / reviews |
| Porte/faturamento | dados públicos | proxy (nº funcionários, tráfego) |
| Concorrentes | menção própria | busca de mercado |
| Dores de mercado | reviews/depoimentos | inferência de segmento (marcar) |

Depois, redigir a **ambição de futuro** (onde a empresa quer chegar) com **horizonte** (curto/médio).

## Régua

Cobertura + assertividade dos sinais (NÃO tempo).

## DoD

Cada sinal tem **fonte + score de confiança**. Ambição de futuro declarada com horizonte (curto/médio).

## Veto (os 4 — impossibilitar caminho errado)

1. ⛔ sinal sem **fonte + score de confiança** (contrato de selo — não carimbou, não entra)
2. ⛔ fallback fonte B (inferência de segmento) **sem marcar como inferência** (fonte A e B carimbadas diferente)
3. ⛔ ambição de futuro **sem horizonte** (declaração sem prazo curto/médio)
4. ⛔ enriquecer **sem `vision.sementes` lido** de `ri_vision` (cold-start sem semente = chute)

## Contrato de saída (OBRIGATÓRIO)

Emitir em `fields` **uma** entrada:

- `key: "vision"` — `value` = **string JSON** do `vision` enriquecido, preservando `sementes`/`as_is_narrado` e adicionando `ambicao_futuro`:

```json
{
  "sementes": { "..." },
  "as_is_narrado": { "..." },
  "ambicao_futuro": {
    "declaracao": "dobrar receita recorrente em 12 meses",
    "horizonte": "medio",
    "sinais_apoio": [
      { "sinal": "posicionamento premium", "fonte": "site (A)", "confianca": 0.9 },
      { "sinal": "dor de mercado X", "fonte": "reviews (A)", "confianca": 0.7 }
    ]
  }
}
```

> **GAP DE MOTOR DOCUMENTADO (não faço fake):** a ficha declara também escrita secundária em `ri_insights(fonte,procedencia,conteudo,metrica,confianca)`. O enrich-mode grava apenas a coluna `vision` de `ri_vision`; a materialização das linhas `ri_insights` é escrita multi-tabela que exige `sideEffects` no NODE_WIRING (fora do escopo desta skill). Por ora, os sinais viajam DENTRO de `vision.ambicao_futuro.sinais_apoio` — rastreáveis, mas não normalizados em `ri_insights`. Fiar `sideEffects` quando E1 for materializado.

Emitir também `summary`, `resultMarkdown` e artifact `enriquecimento-contratante.md` (`format: "md"`).
