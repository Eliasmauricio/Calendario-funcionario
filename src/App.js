import { useEffect, useState, useRef } from "react";

// ===== PÁSCOA =====
function calcularPascoa(ano) {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}

// ===== CARNAVAL =====
function calcularCarnaval(ano) {
  const pascoa = calcularPascoa(ano);
  const carnaval = new Date(pascoa);
  carnaval.setDate(pascoa.getDate() - 47);
  return carnaval.toISOString().split("T")[0];
}

// ===== LUA =====
function faseDaLua(data) {
  const ref = new Date("2000-01-06");
  const ciclo = 29.530588853;
  const dias = (data - ref) / 86400000;
  const fase = dias % ciclo;
  if (fase < 1.85) return "🌑 Lua Nova";
  if (fase < 9.23) return "🌓 Lua Crescente";
  if (fase < 16.61) return "🌕 Lua Cheia";
  if (fase < 23.99) return "🌗 Lua Minguante";
  return "🌑 Lua Nova";
}

export default function App() {
  const hoje = new Date();
  const [ano, setAno] = useState(hoje.getFullYear());
  const [mes, setMes] = useState(hoje.getMonth() + 1);
  const [funcionarios, setFuncionarios] = useState([]);
  const [calendario, setCalendario] = useState([]);
  const [selecionados, setSelecionados] = useState([]);
  const [form, setForm] = useState({ nome: "", cor: "#1976d2", escala: "4x2", inicio: "", fim: "" });
  const [abrirSeletor, setAbrirSeletor] = useState(false);
  const [abrirLixeira, setAbrirLixeira] = useState(false);

  const seletorRef = useRef(null);
  const lixeiraRef = useRef(null);
  const nomeMes = new Date(ano, mes - 1).toLocaleDateString("pt-BR", { month: "long" });

  useEffect(() => {
    const salvo = localStorage.getItem("escalaCalendario");
    if (salvo) {
      const dados = JSON.parse(salvo);
      setAno(dados.ano || hoje.getFullYear());
      setMes(dados.mes || hoje.getMonth() + 1);
      setSelecionados(dados.selecionados || []);
      setFuncionarios(dados.funcionarios || []);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("escalaCalendario", JSON.stringify({ ano, mes, selecionados, funcionarios }));
    gerarCalendario();
  }, [ano, mes, selecionados, funcionarios]);

  function gerarCalendario() {
    const diasNoMes = new Date(ano, mes, 0).getDate();
    let cal = [];
    const feriados = {
      [`${ano}-01-01`]: "Confraternização Universal",
      [`${ano}-04-21`]: "Tiradentes",
      [`${ano}-05-01`]: "Dia do Trabalho",
      [`${ano}-09-07`]: "Independência",
      [`${ano}-10-12`]: "Nossa Senhora Aparecida",
      [`${ano}-11-02`]: "Finados",
      [`${ano}-11-15`]: "Proclamação da República",
      [`${ano}-12-25`]: "Natal",
      [calcularCarnaval(ano)]: "Carnaval 🎭"
    };

    for (let dia = 1; dia <= diasNoMes; dia++) {
      const dataAtual = new Date(ano, mes - 1, dia);
      const strData = dataAtual.toISOString().split("T")[0];
      const lua = faseDaLua(dataAtual);
      const pessoas = funcionarios.map(f => {
        const inicio = new Date(f.inicio);
        const fim = f.fim ? new Date(f.fim) : inicio;
        if (dataAtual < inicio || dataAtual > fim) return null;
        const diffDias = Math.floor((dataAtual - inicio) / (1000 * 60 * 60 * 24));
        let status = "FOLGA";
        switch (f.escala) {
          case "1x1": status = diffDias % 2 === 0 ? "TRABALHO" : "FOLGA"; break;
          case "4x2": status = diffDias % 6 < 4 ? "TRABALHO" : "FOLGA"; break;
          case "5x2": status = diffDias % 7 < 5 ? "TRABALHO" : "FOLGA"; break;
          case "6x1": status = diffDias % 7 < 6 ? "TRABALHO" : "FOLGA"; break;
        }
        return { id: f.id, nome: f.nome, cor: f.cor, status };
      }).filter(Boolean);
      cal.push({ dia, diaSemana: dataAtual.getDay(), pessoas, feriado: feriados[strData] || null, lua });
    }
    setCalendario(cal);
  }

  function salvar() {
    if (!form.nome || !form.inicio) return alert("Preencha o nome e a data de início");
    const novo = { id: Date.now(), ...form, fim: form.fim || form.inicio };
    setFuncionarios([...funcionarios, novo]);
    setForm({ nome: "", cor: "#1976d2", escala: "4x2", inicio: "", fim: "" });
  }

  function excluir(id) {
    setFuncionarios(funcionarios.filter(f => f.id !== id));
    setSelecionados(selecionados.filter(s => s !== id));
  }

  const mesAnterior = () => mes === 1 ? (setMes(12), setAno(ano - 1)) : setMes(mes - 1);
  const mesProximo = () => mes === 12 ? (setMes(1), setAno(ano + 1)) : setMes(mes + 1);

  const primeiroDia = calendario[0]?.diaSemana || 0;
  const diasSemana = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];

  useEffect(() => {
    function handleClick(e) {
      if (seletorRef.current && !seletorRef.current.contains(e.target)) setAbrirSeletor(false);
      if (lixeiraRef.current && !lixeiraRef.current.contains(e.target)) setAbrirLixeira(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div style={{ padding: 20, maxWidth: 950, margin: "0 auto" }}>

      {/* ===== TÍTULO / SELETOR DE MÊS ===== */}
      <div style={{ textAlign: "center", marginBottom: 10, display:"flex", gap:10, justifyContent:"center"}}>
        <button onClick={mesAnterior}>◀</button>
        <span onClick={() => setAbrirSeletor(!abrirSeletor)} style={{cursor:"pointer", padding:"4px 8px", borderRadius:6, background:"#f0f0f0"}}>
          📅 {nomeMes.toUpperCase()} / {ano}
        </span>
        <button onClick={mesProximo}>▶</button>
      </div>

      {abrirSeletor && (
        <div ref={seletorRef} style={{position:"absolute", top:80, left:"50%", transform:"translateX(-50%)", background:"#fff", border:"1px solid #ccc", borderRadius:8, padding:10, zIndex:10}}>
          <input type="number" value={ano} min={2000} max={2100} onChange={e=>setAno(+e.target.value)} style={{marginBottom:8}}/>
          <div style={{display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:6}}>
            {["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"].map((m,i)=>(
              <div key={m} onClick={()=>{setMes(i+1); setAbrirSeletor(false)}} style={{padding:6, cursor:"pointer", borderRadius:6, textAlign:"center", background:mes===i+1?"#1976d2":"#eee", color:mes===i+1?"#fff":"#000"}}>{m}</div>
            ))}
          </div>
        </div>
      )}

      {/* ===== CALENDÁRIO ===== */}
      <div style={{display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4, marginBottom:20}}>
        {diasSemana.map(d=><div key={d} style={{fontWeight:"bold", textAlign:"center"}}>{d}</div>)}
        {Array.from({length:primeiroDia}).map((_,i)=><div key={i}></div>)}
        {calendario.map(d=>{
          const fimSemana = d.diaSemana===0||d.diaSemana===6;
          return <div key={d.dia} style={{border:"1px solid #ccc", minHeight:90, padding:4, background:d.feriado?"#ffd6d6":fimSemana?"#f5f5f5":"#fff"}}>
            <b>{d.dia}</b>
            <div style={{ fontSize: 10, opacity: 0.7 }}>{d.lua}</div>
            {d.feriado && <div style={{fontSize:10, color:"red"}}>{d.feriado}</div>}
            {d.pessoas.filter(p=>selecionados.includes(p.id)).map(p=>(
              <div key={p.id} style={{background:p.status==="TRABALHO"?p.cor:"#999", opacity:p.status==="FOLGA"?0.4:1, color:"#fff", fontSize:12, marginTop:2, padding:"2px 4px", borderRadius:4}}>
                {p.nome}
              </div>
            ))}
          </div>
        })}
      </div>

      {/* ===== RODAPÉ ESTÁTICO ===== */}
      <div style={{ borderTop:"1px solid #ccc", padding:10 }}>

        {/* ===== FORMULÁRIO ===== */}
        <h3>Cadastrar Funcionário</h3>
        <div style={{display:"flex", gap:5, flexWrap:"wrap"}}>
          <input placeholder="Nome" value={form.nome} onChange={e=>setForm({...form,nome:e.target.value})}/>
          <input type="color" value={form.cor} onChange={e=>setForm({...form,cor:e.target.value})}/>
          <select value={form.escala} onChange={e=>setForm({...form,escala:e.target.value})}>
            <option>1x1</option>
            <option>4x2</option>
            <option>5x2</option>
            <option>6x1</option>
          </select>
          <input placeholder="Inicio" type="date" value={form.inicio} onChange={e=>setForm({...form,inicio:e.target.value})}/>
          <input placeholder="Fim" type="date" value={form.fim} onChange={e=>setForm({...form,fim:e.target.value})}/>
          <button onClick={salvar}>Salvar</button>
        </div>

        {/* ===== FUNCIONÁRIOS + LIXEIRA ===== */}
        <div style={{display:"flex", gap:5, flexWrap:"wrap", marginTop:5, position:"relative"}}>
          {funcionarios.map(f=>(
            <div key={f.id} style={{
                padding:"4px 8px",
                borderRadius:4,
                background: selecionados.includes(f.id) ? f.cor : "#eee",
                cursor:"pointer",
                color: selecionados.includes(f.id) ? "#fff" : "#000"
              }} 
              onClick={()=>setSelecionados(s=>s.includes(f.id)?s.filter(i=>i!==f.id):[...s,f.id])}>
              {f.nome}
            </div>
          ))}

          {funcionarios.length>0 && (
            <div>
              <button onClick={()=>setAbrirLixeira(!abrirLixeira)}>🗑️ Lixeira</button>
              {abrirLixeira && (
                <div ref={lixeiraRef} style={{
                    position:"absolute",
                    bottom:35,
                    left:0,
                    background:"#fff",
                    border:"1px solid #ccc",
                    borderRadius:4,
                    padding:6,
                    display:"flex",
                    gap:5,
                    flexWrap:"wrap",
                    zIndex:10,
                    maxWidth:300,
                    overflowX:"auto"
                  }}>
                  {funcionarios.map(f=>(
                    <div key={f.id} style={{
                        padding:"2px 6px",
                        cursor:"pointer",
                        borderRadius:4,
                        background: f.cor,
                        color:"#fff",
                        whiteSpace:"nowrap"
                      }} 
                      onClick={()=>{excluir(f.id); setAbrirLixeira(false);}}>
                      Excluir {f.nome}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
