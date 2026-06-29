# Assistente-futuro
Assistente pessoal de planejamento de carreira e futuro. Organize metas que evoluem com o tempo (sem perder o histórico), controle suas finanças com metas de economia vinculadas a objetivos, e receba sugestões de cursos/faculdades alinhadas ao que você quer hoje — mesmo que isso mude amanhã.
# Assistente de Futuro

Assistente pessoal de planejamento de carreira e futuro. Organize metas que evoluem com o tempo (sem perder o histórico), controle suas finanças com metas de economia vinculadas a objetivos, e receba sugestões de cursos/faculdades alinhadas ao que você quer hoje — mesmo que isso mude amanhã.

## Por que esse projeto existe

A maioria dos planners de carreira assume que você vai definir um objetivo e seguir ele até o fim. Na prática, interesses mudam — e isso não é um problema a ser corrigido, é só como as pessoas funcionam. Esse app foi pensado para acompanhar essa mudança em vez de lutar contra ela: nenhuma meta é apagada quando você muda de ideia, ela só é arquivada e fica visível na sua linha do tempo.

## Funcionalidades

### 🎯 Metas de carreira
- Criação de metas com título, área de interesse e descrição
- Status: ativa, pausada ou arquivada
- Histórico completo de mudanças por meta

### 💰 Controle financeiro
- Lançamento de receitas e gastos por categoria e data
- Saldo, total de receitas e total de gastos calculados automaticamente
- Metas de economia vinculadas a uma meta de carreira específica
- Projeção estimada de tempo até atingir cada meta de economia, baseada no ritmo médio de movimentações

### 🎓 Recomendação de cursos e faculdades
- Sugestões pré-carregadas por área (ex: Tecnologia → Ciência da Computação, Análise de Dados, Engenharia de Software)
- Cadastro manual de instituições/cursos reais, com custo estimado e observações
- Vínculo direto com a meta de carreira ativa

### 🕓 Linha do tempo
- Visualização cronológica de todas as mudanças de status das metas
- Permite identificar padrões na própria trajetória (ex: "sempre volto para a área X")

## Stack técnica

- **React** (hooks: `useState`, `useEffect`)
- **lucide-react** para iconografia
- Estilização inline (sem dependência de framework CSS)
- Persistência de dados via storage key-value, isolada por usuário

## Como usar

1. Abra o app
2. Crie sua primeira meta de carreira na aba **Metas**
3. Registre receitas e gastos na aba **Finanças** e crie uma meta de economia vinculada à sua meta de carreira
4. Veja sugestões de cursos na aba **Cursos** com base na meta ativa, ou cadastre instituições que você está pesquisando
5. Acompanhe sua evolução na aba **Linha do Tempo**

## Limitações conhecidas

- As sugestões de cursos por área são genéricas e não substituem uma pesquisa em fontes oficiais (e-MEC, INEP, SISU/ProUni) para dados de notas de corte, valores e reconhecimento do MEC.
- Não há integração automática com bases de dados externas de instituições de ensino.

## Roadmap (ideias futuras)

- [ ] Exportar dados financeiros em CSV
- [ ] Gráfico de evolução de saldo mês a mês
- [ ] Importação de cursos a partir de fontes públicas (e-MEC/INEP)
- [ ] Modo compartilhado (ex: planejamento em família)

## Status

Projeto pessoal em desenvolvimento contínuo.

## Licença

Defina aqui a licença do projeto (ex: MIT).
