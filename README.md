# Trainly · Progress Lift

Aplicativo web para acompanhar treinos de musculação: registra cargas e repetições, sugere a próxima progressão e mostra a evolução de cada exercício. Funciona no navegador, sem cadastro e sem servidor próprio.

---

## ✨ Funcionalidades

**Treino**
- Divisões fixas: Push, Pull, Legs, Upper, Lower, Abdômen A e Abdômen B.
- Registro por série: carga, repetições, RIR, execução e tipo (aquecimento, aproximação ou efetiva).
- Modo treino, repetição da carga anterior e importação do treino passado.
- Resumo ao finalizar, com avaliação e observações.

**Progressão e PR**
- Progressão dupla: primeiro as repetições, depois a carga. O app sugere; você decide.
- PR por exercício, carga habitual opcional e 1RM estimado pela fórmula de Epley.
- Aviso quando o desempenho fica sem avanço nas últimas sessões.

**Descanso**
- Tempo recomendado por exercício ou personalizado, com início automático opcional.
- Alarme sonoro e vibração em aparelhos compatíveis (o iPhone não vibra por sites).

**Acompanhamento**
- Histórico, gráficos de carga, resumo semanal e calendário com dias de treino e descanso.
- Biblioteca com busca, instruções de execução, erros comuns e GIFs.

**Dados e aparência**
- Exportação e importação em Excel e JSON.
- Tema claro e escuro, com layout pensado para celular.

---

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML5 | Estrutura da interface e modais |
| CSS3 | Temas e responsividade |
| JavaScript | Toda a lógica, sem framework ou build |
| localStorage | Persistência no navegador |
| [SheetJS](https://sheetjs.com) | Planilhas Excel (via CDN) |
| Web Audio e Vibration API | Alarme do descanso |
| Google Fonts | Montserrat e Barlow Condensed |
| ExerciseDB | GIFs de demonstração |

---

## 📁 Estrutura

```text
Trainly/
├── index.html   # marcação e JavaScript
├── style.css    # estilos e temas
└── README.md
```

---

## 💾 Armazenamento

Os dados ficam no `localStorage`, na chave `trainly-prog`, apenas no navegador usado. Não há conta nem sincronização.

- O app mantém uma cópia anterior (`trainly-prog-bak`), restaurável em **Perfil > Backup**.
- O backup em JSON leva todos os dados para outro aparelho.
- A importação pede confirmação antes de substituir os dados.
- No Excel, só a aba **Dados** é importada; edições nas outras abas são ignoradas.

Limpar os dados do navegador apaga o histórico. Exporte um backup periodicamente.

---

## 🎞️ ExerciseDB

Cada exercício associado guarda o `exerciseId` do catálogo, e o GIF é carregado de `static.exercisedb.dev`. Assim, mudar o nome em português não quebra a associação. Instruções e nomes em português ficam no próprio código.

Exercícios sem correspondência segura mostram candidatos para escolha manual ou um aviso de indisponibilidade.

Atribuição: *Exercise data by AscendAPI (ExerciseDB V1) - ascendapi.com*. Confira os termos de uso e os direitos das mídias antes de distribuir o app.

---

## Sobre o projeto

O Trainly foi feito para tornar a progressão de carga organizada e visível durante o treino.
