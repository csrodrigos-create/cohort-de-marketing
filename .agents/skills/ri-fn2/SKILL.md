---
name: ri-fn2
description: RI E6 · FN2 — Validar cadência vs metas E4 + ativar funil. cro-funil otimiza; FN2 valida o caminho contra as metas E4 e ativa. Advance ri_funis →ativo. Gate humano. Adaptado de /cro-funil.
user_invocable: true
---

# RI · FN2 — Validar gameplay + ativar

> Nó **FN2** da espinha Revenue Intelligence (Estágio **E6 · Game Plan/Execução**, entidade **Funil**).
> Executor: **Agente + Humano** (advance-mode em `ri_funis`, gate ◈ de sign-off). Base adaptada: **`cro-funil`** — mas onde a base otimiza um funil já rodando, FN2 **valida a cadência contra as metas do E4** e **ativa** o funil.

## Propósito

Pegar um funil já `desenhado` (FN1) e **validá-lo contra as metas do E4** (a governança da aposta): a cadência bate com o que a meta exige? Os touchpoints projetados sustentam o número? Se sim, **ativa** (`status = ativo`) — subida do eixo meta. NÃO altera a contagem de touchpoints (isso é lei de FN1/E5 = VETO).

## Input (barramento DB)

`brief.rows`: linhas de **`ri_funis`** em `status=desenhado`, cruzadas com **`ri_meta`** (as metas do E4 contra as quais a cadência é validada).

## Processo

1. Ler o funil desenhado (caminho, cadência, touchpoints) e as metas do E4.
2. Validar: a cadência/touchpoints projetados **sustentam a meta**? (não otimiza — valida contra o alvo).
3. Se válido, **ativar** `status = ativo` — pendente do sign-off humano (gate ◈).
4. `aposentado` é lifecycle posterior (não é este nó).

## Régua

Cadência validada contra a meta do E4 (não contra o gosto). Ativação só com validação. Contagem de touchpoints é **intocável** aqui.

## DoD

`ri_funis.status = ativo`, com o parecer de validação contra as metas E4 registrado, aguardando sign-off humano.

## Veto

1. ⛔ E6 alterar a contagem de touchpoints (isso é E5/FN1 — aqui é intocável)
2. ⛔ ativar funil sem validação contra as metas do E4
3. ⛔ dar como ativo sem o sign-off humano do dono (gate ◈)

## Contrato de saída (OBRIGATÓRIO)

O avanço de `status = ativo` é aplicado pelo motor (contractOverride) — **não** é preciso emitir a coluna `status` em `fields`. Se houver parâmetro de ativação a persistir numa coluna real de `ri_funis`, emitir a entrada correspondente; caso contrário `fields` pode vir vazio (o parecer vive no `resultMarkdown`).

> Advance-mode marca `status = ativo`, mas o nó tem **gate humano** (◈): o motor devolve PENDENTE até o sign-off. A autorização é feita manualmente (atualização direta no DB) enquanto não há UI de aprovação.

Emitir também `summary`, `resultMarkdown` (o parecer: cadência × metas E4, veredito de ativação) e artifact `funil-ativado.md` (`format: "md"`).
