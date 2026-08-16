---
name: ri-vb0b
description: RI E1 · VB0b — Narrar o AS-IS do Contratante (fluxo de aquisição/receita atual, falado pelos donos). Agente rascunha, humano valida (gate ◈).
user_invocable: true
---

# RI · VB0b — Narrar AS-IS (Contratante)

> Nó **VB0b** da espinha Revenue Intelligence (Estágio **E1 · Visão**, entidade **Contratante**).
> Executor: **Agente + Humano** (`human_gate`). O Agente RASCUNHA o AS-IS; os donos validam no front-end (◈).
> Esta é uma skill de **governança/cold-start** — capta o processo próprio do Contratante, não é peça de funil.

## Propósito

Estruturar, na voz dos donos, **como a empresa capta e converte receita HOJE, na prática** — não o ideal, não o que gostariam. É o retrato AS-IS do fluxo de aquisição/comercial atual, que servirá de âncora para o To-Be (VB2b) e para medir o gap.

## Input (barramento DB)

Chega via `brief.rows`: linha(s) de **`ri_vision`** com `status = semeado` (sementes plantadas em VB0). Cada linha traz a coluna `vision` (JSON) com as sementes iniciais (4 links de ignição + confirmações do dono).

## Processo

1. Ler as sementes já em `vision`.
2. Extrair/entrevistar o fluxo AS-IS em blocos:
   - **Origem de demanda** (de onde vêm os leads/clientes hoje: indicação, inbound, outbound, evento, orgânico…).
   - **Etapas do funil atual** (como um lead vira cliente — passo a passo real).
   - **Quem faz o quê** (owners de cada etapa: comercial, marketing, sócio).
   - **Ferramentas/registros** (CRM, planilha, WhatsApp, nada…).
   - **Gargalos percebidos** (onde trava, onde perde, onde é manual).
   - **Métricas que já existem** (o que medem hoje, mesmo que informal).
3. Redigir o mapa AS-IS em linguagem dos donos, sem idealizar.

## Régua

Fidelidade ao que foi DITO (AS-IS real, não ideal). Não avaliar por tempo.

## DoD

Mapa AS-IS confirmado pelos donos — passa o teste **"é assim hoje, na prática?"**.

## Veto

⛔ Donos descrevem o **"ideal"** em vez do real → redirecionar: *"mas hoje, na prática, como acontece?"*. AS-IS idealizado = inválido.

## Contrato de saída (OBRIGATÓRIO)

A proposta DEVE conter em `fields` **exatamente uma** entrada cuja chave é a coluna real da tabela de estado:

- `key: "vision"` — `value` = **string JSON** do objeto `vision` ENRIQUECIDO, preservando as sementes e adicionando o bloco `as_is_narrado`:

```json
{
  "sementes": { "...preservar o que já existe..." },
  "as_is_narrado": {
    "origem_demanda": ["indicação de clientes", "..."],
    "etapas_funil": [{ "etapa": "primeiro contato", "como": "...", "owner": "sócio" }],
    "ferramentas": ["planilha Excel", "WhatsApp"],
    "gargalos": ["sem follow-up estruturado", "..."],
    "metricas_existentes": ["nº reuniões/mês"],
    "confirmado_por": "donos"
  }
}
```

> Só a chave `vision` é gravada (é coluna de `ri_vision`). NÃO emitir outras chaves de campo — colunas inexistentes são ignoradas/erram no DB.
> O `status` NÃO é avançado aqui: o gate humano (◈) prepara o rascunho e a aprovação (status→`as_is`) acontece no front-end.

Além de `fields`, emitir `summary`, `resultMarkdown` (o mapa AS-IS legível) e um `artifact` `as-is-contratante.md` (`format: "md"`).
