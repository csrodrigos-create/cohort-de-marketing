---
name: ri-fn1
description: RI E5 · FN1 — Desenhar caminho + cadência do funil (touchpoints=f(tier)). Extrai de metodo-funil só o caminho+cadência, régua de tier. Advance ri_funis →desenhado. Adaptado de /metodo-funil.
user_invocable: true
---

# RI · FN1 — Desenhar caminho + cadência

> Nó **FN1** da espinha Revenue Intelligence (Estágio **E5 · Mapa/Estratégia**, entidade **Funil**).
> Executor: **Agente** (advance-mode em `ri_funis`). Base adaptada: **`metodo-funil`** — mas extrai **só** o caminho + a cadência (touchpoints), aplicando a **régua de tier**. NÃO altera a contagem de touchpoints depois (isso seria E6 = VETO).

## Propósito

Pegar um funil (topologia composta em MP1) e **desenhar o caminho + a cadência**: quantos touchpoints, em que ritmo, em que sub-modo — **derivando a contagem do tier da oferta** (touchpoints = f(tier)), com o embrião de contrato do Hub. Avança `ri_funis` para `desenhado`.

## Input (barramento DB)

`brief.rows`: linhas de **`ri_funis`** a desenhar, cruzadas com **`ri_ofertas.tier`** (define a contagem de touchpoints) e **`ri_hub_playbooks.contrato_embriao`** (o esqueleto de forma do Hub).

## Processo

1. Ler o funil, o **tier** da oferta e o contrato-embrião do Hub.
2. Aplicar a **régua de tier** — touchpoints = f(tier): **Low → 0 · Mid → 1 · High → 3-4**.
3. Desenhar o **caminho** (topologia de passos) + a **cadência** (ritmo entre touchpoints) + o **sub_modo**.
4. Avançar `status = desenhado`. O caminho DEVE prever churn/retenção (não só aquisição).

## Régua

Touchpoints ancorados no tier (não no gosto). Cadência definida (não "depois a gente vê"). Caminho com churn/retenção.

## DoD

`ri_funis` com `topologia` + `parametros` (touchpoints, cadencia, sub_modo) gravados e `status = desenhado`.

## Veto

1. ⛔ cadência indefinida (caminho sem ritmo)
2. ⛔ caminho só de aquisição, sem churn/retenção
3. ⛔ contagem de touchpoints que ignora o tier (fura a régua f(tier))

## Contrato de saída (OBRIGATÓRIO)

Emitir em `fields` as entradas cujas chaves são **colunas reais de `ri_funis`**:

- `key: "topologia"` — `value` = **string JSON** com o caminho (passos do funil)
- `key: "parametros"` — `value` = **string JSON** com a cadência e os touchpoints derivados do tier:

```json
{
  "touchpoints": 3,
  "tier_fonte": "High",
  "cadencia": "D0, D2, D5, D9",
  "sub_modo": "vsl-longa + retargeting",
  "churn_retencao": "reengajamento D14 para não-convertidos"
}
```

> O advance-mode grava esses campos E avança `status = desenhado` (contractOverride). A contagem de touchpoints é lei do tier — E6 (FN2) NÃO pode alterá-la.

Emitir também `summary`, `resultMarkdown` (o caminho + cadência legível) e artifact `caminho-cadencia.json` (`format: "json"`).
