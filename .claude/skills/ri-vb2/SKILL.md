---
name: ri-vb2
description: RI E1 · VB2 — Sintetizar a Visão do Contratante em plano de negócio de 7 blocos, rastreável ao dossiê de sinais.
user_invocable: true
---

# RI · VB2 — Sintetizar (Visão)

> Nó **VB2** da espinha Revenue Intelligence (Estágio **E1 · Visão**, entidade **Contratante**).
> Executor: **Agente**. Skill de **cold-start** — síntese de visão E1 (não é peça de funil). Alimenta o offerbook (E2).

## Propósito

Consolidar os sinais enriquecidos num **plano de negócio de 7 blocos** coerente e rastreável. É a síntese que fecha o E1 e vira input do offerbook (GATE CENTRAL da espinha em E2).

## Input (barramento DB)

`brief.rows`: linhas de **`ri_insights`** do workspace (o dossiê de sinais coletado em VB1/E3).

## Processo — os 7 blocos

1. **Quem é a empresa** (identidade, posicionamento).
2. **Starving crowd** (mercado-faminto: quem tem a dor e paga).
3. **Dor núcleo** (o problema central que resolve).
4. **Mecanismo único** (como resolve de forma diferente).
5. **Oferta atual → potencial** (o que vende hoje, o que pode vender).
6. **Motor de receita** (como o dinheiro entra: canais, ticket, recorrência).
7. **Ambição + horizonte** (onde quer chegar, em quanto tempo).

Cada bloco DEVE ser rastreável a pelo menos um sinal do dossiê.

## Régua

Coerência dos 7 blocos.

## DoD

7 blocos preenchidos e **rastreáveis ao dossiê**.

## Veto (os 4 — impossibilitar caminho errado)

1. ⛔ **menos de 7 blocos** preenchidos (plano de negócio incompleto)
2. ⛔ bloco **sem rastro** a ≥1 insight do dossiê (síntese sem lastro = invenção)
3. ⛔ sintetizar **sem `ri_insights` lido** (síntese no vácuo)
4. ⛔ **starving crowd genérico** ("todos"/"o mercado") — mercado-faminto exige dor + capacidade de pagar

## Contrato de saída (OBRIGATÓRIO)

Emitir em `fields` **uma** entrada:

- `key: "vision"` — `value` = **string JSON** com o bloco `plano_negocio`:

```json
{
  "plano_negocio": {
    "quem": "...",
    "starving_crowd": "...",
    "dor_nucleo": "...",
    "mecanismo_unico": "...",
    "oferta_atual_potencial": "...",
    "motor_receita": "...",
    "ambicao_horizonte": "...",
    "rastro": { "quem": ["insight_id_1"], "dor_nucleo": ["insight_id_7"] }
  }
}
```

> **GAP DE MOTOR DOCUMENTADO (não faço fake):** a ficha lê `ri_insights` mas grava a state_table `ri_vision`. O enrich-mode itera as linhas LIDAS (`ri_insights`) e faz upsert em `ri_vision` usando o `id` da linha de insight — **id não casa** entre as tabelas. Escrever o plano no `ri_vision` correto exige resolver o `vision.id` do workspace (fiação de motor: `computeRow`/`sideEffects` que mapeia workspace→ri_vision, não linha-a-linha de insight). Enquanto não fiado, a síntese sai no `field` `vision` e o rowId de destino é responsabilidade da camada de barramento. Anotado para materialização E1.

Emitir também `summary`, `resultMarkdown` (plano legível) e artifact `plano-negocio-7blocos.md` (`format: "md"`).
