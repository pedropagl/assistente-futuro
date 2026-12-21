import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import htm from "htm";

const html = htm.bind(React.createElement);
// React exige objeto em style; converte "a:b;c:d" em { a: "b", c: "d" }.
const st = (css) => Object.fromEntries(css.split(";").filter(Boolean).map((p) => {
  const i = p.indexOf(":");
  const k = p.slice(0, i).trim();
  return [k.startsWith("--") ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), p.slice(i + 1).trim()];
}));
const KEY = "assistente-futuro:v1";
const hoje = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 9);
const brl = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dataBR = (d) => new Date(d + "T12:00:00").toLocaleDateString("pt-BR");

const AREAS = ["Tecnologia", "Saúde", "Negócios", "Educação", "Artes", "Engenharia", "Outra"];
const STATUS = { ativa: "Ativa", pausada: "Pausada", arquivada: "Arquivada" };
const SUGESTOES = {
  Tecnologia: ["Ciência da Computação", "Análise de Dados", "Engenharia de Software"],
  Saúde: ["Enfermagem", "Nutrição", "Fisioterapia"],
  Negócios: ["Administração", "Ciências Contábeis", "Marketing"],
  Educação: ["Pedagogia", "Licenciaturas", "Psicopedagogia"],
  Artes: ["Design Gráfico", "Artes Visuais", "Audiovisual"],
  Engenharia: ["Engenharia Civil", "Engenharia de Produção", "Engenharia Elétrica"],
  Outra: [],
};

const vazio = { goals: [], txs: [], savings: [], courses: [] };
function carregar() {
  try { return { ...vazio, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return vazio; }
}

// Média mensal líquida (receitas - gastos) desde a primeira movimentação.
export function mediaMensal(txs) {
  if (!txs.length) return 0;
  const net = txs.reduce((s, t) => s + (t.type === "receita" ? t.amount : -t.amount), 0);
  const first = new Date(txs.reduce((m, t) => (t.date < m ? t.date : m), txs[0].date) + "T12:00:00");
  const meses = Math.max(1, (Date.now() - first) / (1000 * 60 * 60 * 24 * 30.44));
  return net / meses;
}

function App() {
  const [s, setS] = useState(carregar);
  const [tab, setTab] = useState("metas");
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, [s]);
  const up = (patch) => setS((p) => ({ ...p, ...(typeof patch === "function" ? patch(p) : patch) }));
  const ativa = s.goals.find((g) => g.status === "ativa");
  const tabs = [["metas", "🎯 Metas"], ["fin", "💰 Finanças"], ["cursos", "🎓 Cursos"], ["tempo", "🕓 Linha do tempo"]];

  return html`<div class="wrap">
    <h1>Assistente de Futuro</h1>
    <p class="sub">Suas metas mudam, e tudo bem. Nada é apagado: só arquivado na linha do tempo.</p>
    <nav>${tabs.map(([k, l]) => html`<button key=${k} class=${tab === k ? "on" : ""} onClick=${() => setTab(k)}>${l}</button>`)}</nav>
    ${tab === "metas" && html`<${Metas} s=${s} up=${up} />`}
    ${tab === "fin" && html`<${Financas} s=${s} up=${up} />`}
    ${tab === "cursos" && html`<${Cursos} s=${s} up=${up} ativa=${ativa} />`}
    ${tab === "tempo" && html`<${Tempo} s=${s} />`}
    <footer>Os dados ficam só neste navegador (localStorage).</footer>
  </div>`;
}

function Metas({ s, up }) {
  const [f, setF] = useState({ title: "", area: AREAS[0], desc: "" });
  const add = (e) => {
    e.preventDefault();
    if (!f.title.trim()) return;
    const g = { id: uid(), ...f, title: f.title.trim(), status: "ativa", history: [{ status: "ativa", date: hoje() }] };
    up((p) => ({ goals: [g, ...p.goals] }));
    setF({ title: "", area: AREAS[0], desc: "" });
  };
  const mudar = (id, status) => up((p) => ({
    goals: p.goals.map((g) => g.id === id && g.status !== status
      ? { ...g, status, history: [...g.history, { status, date: hoje() }] } : g),
  }));
  return html`<div>
    <form class="card" onSubmit=${add}>
      <h2>Nova meta de carreira</h2>
      <div class="row">
        <input class="grow" placeholder="Título (ex: Virar analista de dados)" value=${f.title} onInput=${(e) => setF({ ...f, title: e.target.value })} aria-label="Título" />
        <select style=${st("width:auto")} value=${f.area} onChange=${(e) => setF({ ...f, area: e.target.value })} aria-label="Área">${AREAS.map((a) => html`<option key=${a}>${a}</option>`)}</select>
      </div>
      <textarea rows="2" style=${st("margin-top:8px")} placeholder="Descrição (opcional)" value=${f.desc} onInput=${(e) => setF({ ...f, desc: e.target.value })} aria-label="Descrição"></textarea>
      <div style=${st("margin-top:8px")}><button class="btn" type="submit">Adicionar meta</button></div>
    </form>
    ${!s.goals.length && html`<div class="empty">Nenhuma meta ainda. Crie a primeira acima.</div>`}
    ${s.goals.map((g) => html`<div class="card" key=${g.id}>
      <div class="row"><b class="grow">${g.title}</b><span class=${"badge " + g.status}>${STATUS[g.status]}</span></div>
      <div class="mut">${g.area}${g.desc ? " · " + g.desc : ""}</div>
      <div class="row" style=${st("margin-top:10px")}>
        ${Object.keys(STATUS).filter((k) => k !== g.status).map((k) => html`<button class="ghost" key=${k} onClick=${() => mudar(g.id, k)}>${k === "ativa" ? "Reativar" : k === "pausada" ? "Pausar" : "Arquivar"}</button>`)}
      </div>
    </div>`)}
  </div>`;
}

function Financas({ s, up }) {
  const [t, setT] = useState({ type: "receita", cat: "", amount: "", date: hoje() });
  const [m, setM] = useState({ name: "", target: "", goalId: "" });
  const rec = s.txs.filter((x) => x.type === "receita").reduce((a, x) => a + x.amount, 0);
  const gas = s.txs.filter((x) => x.type === "gasto").reduce((a, x) => a + x.amount, 0);
  const saldo = rec - gas;
  const media = mediaMensal(s.txs);

  const addTx = (e) => {
    e.preventDefault();
    const amount = parseFloat(String(t.amount).replace(",", "."));
    if (!(amount > 0)) return;
    up((p) => ({ txs: [{ id: uid(), ...t, cat: t.cat.trim() || "Geral", amount }, ...p.txs] }));
    setT({ ...t, cat: "", amount: "" });
  };
  const addMeta = (e) => {
    e.preventDefault();
    const target = parseFloat(String(m.target).replace(",", "."));
    if (!m.name.trim() || !(target > 0)) return;
    up((p) => ({ savings: [...p.savings, { id: uid(), name: m.name.trim(), target, saved: 0, goalId: m.goalId }] }));
    setM({ name: "", target: "", goalId: "" });
  };
  const depositar = (id) => {
    const v = parseFloat(String(prompt("Quanto guardar nesta meta? (R$)") || "").replace(",", "."));
    if (v > 0) up((p) => ({ savings: p.savings.map((x) => (x.id === id ? { ...x, saved: x.saved + v } : x)) }));
  };
  const projecao = (x) => {
    const falta = x.target - x.saved;
    if (falta <= 0) return "Meta atingida 🎉";
    if (media <= 0) return "Sem ritmo positivo ainda para projetar";
    const meses = Math.ceil(falta / media);
    return `Faltam ${brl(falta)}, cerca de ${meses} ${meses === 1 ? "mês" : "meses"} no ritmo atual`;
  };

  return html`<div>
    <div class="stats">
      <div class="stat"><span class="mut">Saldo</span><b class=${saldo >= 0 ? "pos" : "neg"}>${brl(saldo)}</b></div>
      <div class="stat"><span class="mut">Receitas</span><b>${brl(rec)}</b></div>
      <div class="stat"><span class="mut">Gastos</span><b>${brl(gas)}</b></div>
      <div class="stat"><span class="mut">Ritmo médio/mês</span><b>${brl(media)}</b></div>
    </div>
    <form class="card" onSubmit=${addTx}>
      <h2>Lançar movimentação</h2>
      <div class="row">
        <select style=${st("width:auto")} value=${t.type} onChange=${(e) => setT({ ...t, type: e.target.value })} aria-label="Tipo"><option value="receita">Receita</option><option value="gasto">Gasto</option></select>
        <input class="grow" placeholder="Categoria" value=${t.cat} onInput=${(e) => setT({ ...t, cat: e.target.value })} aria-label="Categoria" />
        <input style=${st("width:120px")} inputmode="decimal" placeholder="Valor" value=${t.amount} onInput=${(e) => setT({ ...t, amount: e.target.value })} aria-label="Valor" />
        <input style=${st("width:150px")} type="date" value=${t.date} onChange=${(e) => setT({ ...t, date: e.target.value })} aria-label="Data" />
        <button class="btn" type="submit">Lançar</button>
      </div>
    </form>
    <form class="card" onSubmit=${addMeta}>
      <h2>Metas de economia</h2>
      <div class="row">
        <input class="grow" placeholder="Nome (ex: Curso de dados)" value=${m.name} onInput=${(e) => setM({ ...m, name: e.target.value })} aria-label="Nome da meta de economia" />
        <input style=${st("width:130px")} inputmode="decimal" placeholder="Alvo (R$)" value=${m.target} onInput=${(e) => setM({ ...m, target: e.target.value })} aria-label="Valor alvo" />
        <select style=${st("width:auto")} value=${m.goalId} onChange=${(e) => setM({ ...m, goalId: e.target.value })} aria-label="Meta de carreira vinculada"><option value="">Sem vínculo</option>${s.goals.map((g) => html`<option key=${g.id} value=${g.id}>${g.title}</option>`)}</select>
        <button class="btn" type="submit">Criar</button>
      </div>
      ${s.savings.map((x) => html`<div key=${x.id} style=${st("margin-top:14px")}>
        <div class="row"><b class="grow">${x.name}</b><span class="mut">${brl(x.saved)} / ${brl(x.target)}</span><button class="ghost" type="button" onClick=${() => depositar(x.id)}>+ Guardar</button></div>
        <div class="bar"><i style=${st("width:" + Math.min(100, (x.saved / x.target) * 100) + "%")}></i></div>
        <div class="mut">${x.goalId ? "Vinculada a: " + (s.goals.find((g) => g.id === x.goalId)?.title || "meta removida") + " · " : ""}${projecao(x)}</div>
      </div>`)}
    </form>
    <div class="card"><h2>Movimentações</h2>
      ${!s.txs.length && html`<div class="empty">Nada lançado ainda.</div>`}
      ${s.txs.map((x) => html`<div class="row" key=${x.id} style=${st("padding:6px 0;border-top:1px solid var(--line)")}>
        <span class="mut" style=${st("width:90px")}>${dataBR(x.date)}</span><span class="grow">${x.cat}</span>
        <b class=${x.type === "receita" ? "pos" : "neg"}>${x.type === "receita" ? "+" : "-"}${brl(x.amount)}</b>
        <button class="ghost" onClick=${() => up((p) => ({ txs: p.txs.filter((y) => y.id !== x.id) }))} aria-label="Remover">✕</button>
      </div>`)}
    </div>
  </div>`;
}

function Cursos({ s, up, ativa }) {
  const [c, setC] = useState({ name: "", inst: "", cost: "", notes: "" });
  const sug = ativa ? SUGESTOES[ativa.area] || [] : [];
  const add = (e) => {
    e.preventDefault();
    if (!c.name.trim()) return;
    up((p) => ({ courses: [{ id: uid(), ...c, name: c.name.trim(), goalId: ativa ? ativa.id : "" }, ...p.courses] }));
    setC({ name: "", inst: "", cost: "", notes: "" });
  };
  return html`<div>
    <div class="card"><h2>Sugestões${ativa ? " para " + ativa.area : ""}</h2>
      ${!ativa && html`<div class="mut">Defina uma meta ativa na aba Metas para ver sugestões.</div>`}
      ${ativa && html`<div class="row">${sug.length ? sug.map((x) => html`<span class="badge" key=${x}>${x}</span>`) : html`<span class="mut">Sem sugestões pré-carregadas para esta área. Cadastre abaixo o que você pesquisou.</span>`}</div>`}
      <p class="mut" style=${st("margin-bottom:0")}>Sugestões genéricas. Confira notas de corte, valores e reconhecimento no e-MEC, INEP e SISU/ProUni.</p>
    </div>
    <form class="card" onSubmit=${add}>
      <h2>Cadastrar curso ou instituição</h2>
      <div class="row">
        <input class="grow" placeholder="Curso" value=${c.name} onInput=${(e) => setC({ ...c, name: e.target.value })} aria-label="Curso" />
        <input class="grow" placeholder="Instituição" value=${c.inst} onInput=${(e) => setC({ ...c, inst: e.target.value })} aria-label="Instituição" />
        <input style=${st("width:140px")} inputmode="decimal" placeholder="Custo/mês" value=${c.cost} onInput=${(e) => setC({ ...c, cost: e.target.value })} aria-label="Custo estimado" />
      </div>
      <textarea rows="2" style=${st("margin-top:8px")} placeholder="Observações" value=${c.notes} onInput=${(e) => setC({ ...c, notes: e.target.value })} aria-label="Observações"></textarea>
      <div style=${st("margin-top:8px")}><button class="btn" type="submit">Salvar</button></div>
    </form>
    ${s.courses.map((x) => html`<div class="card" key=${x.id}>
      <div class="row"><b class="grow">${x.name}</b><button class="ghost" onClick=${() => up((p) => ({ courses: p.courses.filter((y) => y.id !== x.id) }))}>Remover</button></div>
      <div class="mut">${[x.inst, x.cost && "Custo estimado: " + x.cost, x.goalId && "Meta: " + (s.goals.find((g) => g.id === x.goalId)?.title || "")].filter(Boolean).join(" · ")}</div>
      ${x.notes && html`<div style=${st("margin-top:6px")}>${x.notes}</div>`}
    </div>`)}
  </div>`;
}

function Tempo({ s }) {
  const ev = s.goals.flatMap((g) => g.history.map((h, i) => ({ date: h.date, status: h.status, title: g.title, ord: i }))).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.ord - a.ord));
  if (!ev.length) return html`<div class="empty">A linha do tempo aparece quando você criar metas.</div>`;
  const acao = { ativa: "ativada", pausada: "pausada", arquivada: "arquivada" };
  return html`<div class="card"><h2>Sua trajetória</h2><div class="tl">
    ${ev.map((e, i) => html`<div key=${i}><b>${e.title}</b> <span class=${"badge " + e.status}>${acao[e.status]}</span><div class="mut">${dataBR(e.date)}</div></div>`)}
  </div></div>`;
}

createRoot(document.getElementById("root")).render(html`<${App} />`);
