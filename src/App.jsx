import{useState}from"react";
import{BarChart,Bar,PieChart,Pie,Cell,AreaChart,Area,XAxis,YAxis,CartesianGrid,Tooltip,ResponsiveContainer,Legend}from"recharts";
import{EMPRESAS as E,EMPRESA_ORDER as EO}from"./data.js";

const mn="'SF Mono',Menlo,Consolas,monospace";
const fmt=n=>{if(!n)return"—";const a=Math.abs(n);if(a>=1e9)return`$${(n/1e9).toFixed(2)}B`;if(a>=1e6)return`$${(n/1e6).toFixed(1)}M`;if(a>=1e3)return`$${(n/1e3).toFixed(0)}K`;return`$${n.toLocaleString("es-CL")}`};
const ff=n=>!n?"—":`$${Math.abs(n).toLocaleString("es-CL")}`;
const CL=["#10b981","#f59e0b","#3b82f6","#8b5cf6","#ef4444","#06b6d4","#ec4899","#6366f1","#14b8a6"];
const tc=t=>({"Capital":"#10b981","Operacional":"#3b82f6","Tesorería":"#f59e0b","Financiero":"#8b5cf6","Ajuste":"#86868b"}[t]||"#86868b");
const TT=({children:c,...p})=><Tooltip contentStyle={{borderRadius:8,border:"1px solid #e8e8ed",fontSize:10,boxShadow:"0 4px 12px rgba(0,0,0,0.08)"}} {...p}>{c}</Tooltip>;

const Card=({children,style:st,...p})=><div style={{background:"#fff",borderRadius:14,border:"1px solid #e8e8ed",padding:"18px 20px",...st}} {...p}>{children}</div>;
const KPI=({l,v,s,color})=>(<Card><div style={{fontSize:10,fontWeight:600,color:"#86868b",letterSpacing:"0.04em",marginBottom:5,textTransform:"uppercase"}}>{l}</div><div style={{fontSize:20,fontWeight:700,letterSpacing:"-0.02em",color:color||"#1d1d1f"}}>{v}</div>{s&&<div style={{fontSize:10,color:"#86868b",marginTop:3}}>{s}</div>}</Card>);
const TH=({cols})=><thead><tr style={{borderBottom:"1px solid #e8e8ed"}}>{cols.map(h=><th key={h} style={{textAlign:"left",padding:"8px 10px",fontSize:9,fontWeight:600,color:"#86868b",letterSpacing:"0.05em",textTransform:"uppercase"}}>{h}</th>)}</tr></thead>;
const TD=({children,mono:m,color:c,bold:b,...p})=><td style={{padding:"9px 10px",fontFamily:m?mn:"inherit",color:c||"#1d1d1f",fontWeight:b?600:400,...p.style}}>{children}</td>;
const Badge=({children,color:c})=><span style={{fontSize:9,padding:"2px 9px",borderRadius:5,background:`${c}14`,color:c,fontWeight:500}}>{children}</span>;
const H2=({children})=><h2 style={{fontSize:20,fontWeight:600,letterSpacing:"-0.02em",margin:"0 0 4px"}}>{children}</h2>;
const Sub=({children})=><p style={{fontSize:11,color:"#86868b",margin:"0 0 18px"}}>{children}</p>;
const G=({cols:c,children,mt})=><div style={{display:"grid",gridTemplateColumns:`repeat(${c},1fr)`,gap:12,marginTop:mt||0}}>{children}</div>;

/* ═══ EMPRESA DASHBOARD ═══ */
function ED({e}){
  const[s,setS]=useState("resumen");
  const saldo=e.ab-e.eg;
  const egOp=e.cats.filter(c=>c.t==="Operacional").reduce((a,c)=>a+c.eg,0);

  const secs=[
    {i:"resumen",l:"Resumen CC",g:"CUENTA CORRIENTE"},
    {i:"flujo",l:"Flujo Mensual",g:"CUENTA CORRIENTE"},
    {i:"tx",l:"Últimas Transacciones",g:"CUENTA CORRIENTE"},
    {i:"proy",l:"Centros de Negocio",g:"PROYECTOS"},
  ];
  if(e.ppto?.length) secs.push({i:"ppto",l:"Proyectado vs Real",g:"PRESUPUESTO"});
  secs.push({i:"capital",l:"Aportes & Fuentes",g:"CAPITAL"});
  if(e.ffmm) secs.push({i:"ffmm",l:"Fondos Mutuos",g:"CAPITAL"});
  secs.push({i:"ficha",l:`Ficha ${e.n.split(" ")[0]}`,g:"EMPRESA"});
  secs.push({i:"equipo",l:"Equipo & Proveedores",g:"EMPRESA"});
  if(e.cli?.length) secs.push({i:"cli",l:"Clientes",g:"EMPRESA"});
  if(e.coej?.length) secs.push({i:"coej",l:"Co-Ejecutores",g:"EMPRESA"});

  return(
    <div style={{display:"flex",minHeight:"calc(100vh - 52px)"}}>
      {/* Sub-sidebar */}
      <div style={{width:200,background:"#fff",borderRight:"1px solid #e8e8ed",padding:"18px 0",flexShrink:0,overflowY:"auto"}}>
        <div style={{padding:"0 16px 16px",borderBottom:"1px solid #e8e8ed",marginBottom:8}}>
          <div style={{fontSize:10,fontWeight:600,color:"#86868b",letterSpacing:"0.04em"}}>SALDO CC {e.bk.toUpperCase()}</div>
          <div style={{fontSize:22,fontWeight:700,color:e.saldoActual>=0?"#1d1d1f":"#ef4444",letterSpacing:"-0.02em",marginTop:4}}>{ff(e.saldoActual)}</div>
          <div style={{fontSize:10,color:"#86868b",marginTop:2}}>{e.mv} mov. · {e.per.split("–")[1]?.trim()}</div>
          {e.saldoCorfo>0&&<div style={{fontSize:10,color:"#8b5cf6",marginTop:4,fontWeight:500}}>Corfo: {ff(e.saldoCorfo)}</div>}
          {e.saldoCehta!==undefined&&e.saldoCehta!==0&&<div style={{fontSize:10,color:e.saldoCehta>=0?"#10b981":"#ef4444",marginTop:2,fontWeight:500}}>Cehta: {ff(e.saldoCehta)}</div>}
        </div>
        {[...new Set(secs.map(x=>x.g))].map(g=>(
          <div key={g}>
            <div style={{fontSize:9,fontWeight:700,color:"#86868b",padding:"10px 16px 3px",letterSpacing:"0.06em"}}>{g}</div>
            {secs.filter(x=>x.g===g).map(x=>(
              <button key={x.i} onClick={()=>setS(x.i)} style={{display:"block",width:"100%",textAlign:"left",border:"none",cursor:"pointer",padding:"6px 16px",fontSize:11,fontWeight:s===x.i?600:400,color:s===x.i?"#1d1d1f":"#6e6e73",background:s===x.i?`${e.c}10`:"transparent",borderLeft:s===x.i?`2.5px solid ${e.c}`:"2.5px solid transparent",transition:"all .12s"}}>{x.l}</button>
            ))}
          </div>
        ))}
      </div>

      {/* Content */}
      <div style={{flex:1,padding:"22px 28px",overflowY:"auto",maxWidth:1060}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
          <Badge color={e.c}>{e.pipe}</Badge>
          <span style={{fontSize:10,color:"#86868b"}}>Datos Reales</span>
          {e.ivaCF>0&&<Badge color="#3b82f6">IVA CF: {ff(e.ivaCF)}</Badge>}
          {e.f29>0&&<Badge color="#ef4444">F29: {ff(e.f29)}</Badge>}
        </div>

        {s==="resumen"&&<Resumen e={e} egOp={egOp} saldo={saldo}/>}
        {s==="flujo"&&<Flujo e={e}/>}
        {s==="tx"&&<Tx e={e}/>}
        {s==="proy"&&<Proy e={e}/>}
        {s==="ppto"&&<Ppto e={e}/>}
        {s==="capital"&&<Capital e={e}/>}
        {s==="ffmm"&&<FFMM e={e}/>}
        {s==="ficha"&&<Ficha e={e}/>}
        {s==="equipo"&&<Equipo e={e}/>}
        {s==="cli"&&<Clientes e={e}/>}
        {s==="coej"&&<CoEj e={e}/>}
      </div>
    </div>
  );
}

/* ═══ SECTIONS ═══ */
function Resumen({e,egOp,saldo}){
  const pie1=e.cats.filter(c=>c.eg>0).map(c=>({name:c.c,value:c.eg}));
  const pie2=e.proy.filter(p=>p.eg>0).slice(0,7).map(p=>({name:p.n.length>18?p.n.slice(0,18)+"…":p.n,value:p.eg}));
  return(<div>
    <H2>Resumen CC</H2><Sub>CC {e.bk} · {e.n} · {e.mv} transacciones</Sub>
    <G cols={5}>
      <KPI l="Egresos Totales CC" v={fmt(e.eg)} s="Incluye FFMM y Reversas"/>
      <KPI l="Abonos Totales CC" v={fmt(e.ab)} s="Capital + rescates + abonos"/>
      <KPI l="Egresos Operacionales" v={fmt(egOp)} s="Sin FFMM ni Reversas"/>
      <KPI l={e.corfo?"Presupuesto CORFO":"Saldo Actual"} v={e.corfo?ff(e.corfo):ff(e.saldoActual)} s={e.corfo?"Solicitado total":"Último saldo"} color={e.saldoActual>=0?"#10b981":"#ef4444"}/>
      <KPI l="Ejecución Ppto." v={e.corfo?`${(egOp/e.corfo*100).toFixed(1)}%`:(e.ab?`${(e.eg/e.ab*100).toFixed(1)}%`:"—")} s={e.corfo?`${ff(e.corfo-egOp)} disp.`:"% ejecutado"}/>
    </G>
    <Card style={{marginTop:18}}>
      <div style={{fontSize:14,fontWeight:600,marginBottom:10}}>Composición Completa CC</div>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}><TH cols={["","Categoría","Egresos","Abonos","Neto","Tipo"]}/>
        <tbody>
          {e.cats.map((c,i)=>{const n=c.ab-c.eg;return(
            <tr key={i} style={{borderBottom:"1px solid #f5f5f7"}}>
              <td style={{padding:"9px 4px",width:20}}><span style={{width:8,height:8,borderRadius:"50%",background:CL[i%CL.length],display:"inline-block"}}/></td>
              <TD bold>{c.c}</TD><TD mono>{c.eg?ff(c.eg):"—"}</TD><TD mono>{c.ab?ff(c.ab):"—"}</TD>
              <TD mono bold color={n>=0?"#10b981":"#ef4444"}>{n>=0?"+":""}${n.toLocaleString("es-CL")}</TD>
              <td style={{padding:"9px 10px"}}><Badge color={tc(c.t)}>{c.t}</Badge></td>
            </tr>);})}
          <tr style={{borderTop:"2px solid #d2d2d7",fontWeight:700}}>
            <td/><TD bold>TOTAL</TD><TD mono bold>{ff(e.eg)}</TD><TD mono bold>{ff(e.ab)}</TD>
            <TD mono bold color={saldo>=0?"#10b981":"#ef4444"}>{ff(saldo)}</TD><td/>
          </tr>
        </tbody>
      </table>
    </Card>
    <G cols={2} mt={18}>
      <Card>
        <div style={{fontSize:13,fontWeight:600,marginBottom:10}}>Egresos por Tipo</div>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart><Pie data={pie1} cx="50%" cy="50%" innerRadius={50} outerRadius={85} dataKey="value" paddingAngle={2} strokeWidth={0}>
            {pie1.map((_,i)=><Cell key={i} fill={CL[i%CL.length]}/>)}</Pie>
            <TT formatter={v=>ff(v)}/><Legend iconType="circle" wrapperStyle={{fontSize:9}}/></PieChart>
        </ResponsiveContainer>
      </Card>
      <Card>
        <div style={{fontSize:13,fontWeight:600,marginBottom:2}}>Egresos por Proyecto</div>
        <div style={{fontSize:9,color:"#86868b",marginBottom:8}}>Excl. Oficina y Reversa</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={pie2} layout="vertical" margin={{left:95}}>
            <XAxis type="number" tick={{fontSize:9,fill:"#86868b"}} axisLine={false} tickFormatter={v=>fmt(v)}/>
            <YAxis type="category" dataKey="name" tick={{fontSize:9,fill:"#6e6e73"}} axisLine={false} width={95}/>
            <TT formatter={v=>ff(v)}/><Bar dataKey="value" fill={e.c} radius={[0,4,4,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </G>
  </div>);
}

function Flujo({e}){
  const d=e.mes.map(m=>({...m,neto:m.ab-m.eg}));
  return(<div><H2>Flujo Mensual</H2><Sub>Evolución de ingresos y egresos · {e.n}</Sub>
    <Card>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={d}><CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
          <XAxis dataKey="m" tick={{fontSize:9,fill:"#86868b"}} axisLine={false}/><YAxis tick={{fontSize:9,fill:"#86868b"}} axisLine={false} tickFormatter={v=>fmt(v)}/>
          <TT formatter={v=>ff(v)}/><Bar dataKey="ab" fill="#10b981" radius={[3,3,0,0]} name="Abonos"/><Bar dataKey="eg" fill="#ef4444" radius={[3,3,0,0]} name="Egresos"/><Legend iconType="circle" wrapperStyle={{fontSize:10}}/></BarChart>
      </ResponsiveContainer>
    </Card>
    <Card style={{marginTop:16}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}><TH cols={["Período","Abonos","Egresos","Neto"]}/>
        <tbody>{d.map((x,i)=>(
          <tr key={i} style={{borderBottom:"1px solid #f5f5f7"}}>
            <TD bold>{x.m}</TD><TD mono color="#10b981">{x.ab?ff(x.ab):"—"}</TD><TD mono color="#ef4444">{x.eg?ff(x.eg):"—"}</TD>
            <TD mono bold color={x.neto>=0?"#10b981":"#ef4444"}>{x.neto>=0?"+":"−"}${Math.abs(x.neto).toLocaleString("es-CL")}</TD>
          </tr>))}</tbody>
      </table>
    </Card>
  </div>);
}

function Tx({e}){
  return(<div><H2>Últimas Transacciones</H2><Sub>Movimientos más recientes · {e.bk}</Sub>
    {e.tx?.length?(<Card>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}><TH cols={["Fecha","Descripción","Abono","Egreso","Categoría","Proyecto"]}/>
        <tbody>{e.tx.map((t,i)=>(
          <tr key={i} style={{borderBottom:"1px solid #f5f5f7"}}>
            <TD style={{fontSize:10,color:"#86868b",whiteSpace:"nowrap"}}>{t.f}</TD>
            <TD bold style={{maxWidth:250,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.d}</TD>
            <TD mono color={t.ab?"#10b981":"#c7c7cc"}>{t.ab?ff(t.ab):"—"}</TD>
            <TD mono color={t.eg?"#ef4444":"#c7c7cc"}>{t.eg?ff(t.eg):"—"}</TD>
            <td style={{padding:"9px 10px"}}>{t.cat&&<Badge color={tc("Operacional")}>{t.cat.replace("_"," ")}</Badge>}</td>
            <TD style={{fontSize:10,color:"#86868b"}}>{t.p}</TD>
          </tr>))}</tbody>
      </table>
    </Card>):(<Card style={{textAlign:"center",padding:40,color:"#86868b"}}>Datos de transacciones se actualizan con cada sincronización</Card>)}
  </div>);
}

function Proy({e}){
  const tot=e.proy.reduce((s,p)=>s+p.eg,0);
  return(<div><H2>Centros de Negocio</H2><Sub>Distribución de egresos por proyecto · {e.n}</Sub>
    <Card>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}><TH cols={["Proyecto","Egresos","% Total","Abonos","Neto",...(e.proy[0]?.mw!==undefined?["MW"]:[])]}/> 
        <tbody>{e.proy.map((p,i)=>{const pct=tot>0?(p.eg/tot*100):0;const n=p.ab-p.eg;return(
          <tr key={i} style={{borderBottom:"1px solid #f5f5f7"}}>
            <td style={{padding:"9px 10px"}}><span style={{display:"flex",alignItems:"center",gap:7}}><span style={{width:8,height:8,borderRadius:"50%",background:CL[i%CL.length],flexShrink:0}}/><strong style={{fontSize:11}}>{p.n}</strong></span></td>
            <TD mono>{ff(p.eg)}</TD>
            <td style={{padding:"9px 10px"}}><div style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:55,height:5,borderRadius:3,background:"#f0f0f0",overflow:"hidden"}}><div style={{width:`${Math.min(pct,100)}%`,height:"100%",borderRadius:3,background:CL[i%CL.length]}}/></div><span style={{fontSize:9,color:"#86868b",fontFamily:mn}}>{pct.toFixed(1)}%</span></div></td>
            <TD mono color={p.ab?"#10b981":"#c7c7cc"}>{p.ab?ff(p.ab):"—"}</TD>
            <TD mono bold color={n>=0?"#10b981":"#ef4444"}>{n>=0?"+":"−"}${Math.abs(n).toLocaleString("es-CL")}</TD>
            {p.mw!==undefined&&<TD mono>{p.mw} MW</TD>}
          </tr>);})}</tbody>
      </table>
    </Card>
    <Card style={{marginTop:16}}>
      <ResponsiveContainer width="100%" height={Math.max(180,e.proy.length*34)}>
        <BarChart data={e.proy.filter(p=>p.eg>0)} layout="vertical" margin={{left:110}}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/><XAxis type="number" tick={{fontSize:9,fill:"#86868b"}} axisLine={false} tickFormatter={v=>fmt(v)}/>
          <YAxis type="category" dataKey="n" tick={{fontSize:9,fill:"#6e6e73"}} axisLine={false} width={110}/>
          <TT formatter={v=>ff(v)}/><Bar dataKey="eg" fill={e.c} radius={[0,4,4,0]} name="Egresos"/>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  </div>);
}

function Ppto({e}){
  if(!e.ppto?.length) return null;
  return(<div><H2>Proyectado vs Real</H2><Sub>Comparación presupuesto CORFO vs ejecución real</Sub>
    <Card>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}><TH cols={["Partida","Proyectado","Real","Diferencia","Estado"]}/>
        <tbody>{e.ppto.map((p,i)=>{const diff=p.real-p.proy;const pct=p.proy>0?((p.real/p.proy)*100):0;return(
          <tr key={i} style={{borderBottom:"1px solid #f5f5f7"}}>
            <TD bold>{p.p}</TD><TD mono>{ff(p.proy)}</TD><TD mono>{ff(p.real)}</TD>
            <TD mono color={diff<=0?"#10b981":"#f59e0b"}>{diff>0?"+":""}{ff(diff)}</TD>
            <td style={{padding:"9px 10px"}}><Badge color={pct<=100?"#10b981":pct<=120?"#f59e0b":"#ef4444"}>{pct>0?`${pct.toFixed(0)}%`:"—"}</Badge></td>
          </tr>);})}</tbody>
      </table>
    </Card>
    <Card style={{marginTop:16}}>
      <ResponsiveContainer width="100%" height={Math.max(200,e.ppto.length*34)}>
        <BarChart data={e.ppto} layout="vertical" margin={{left:110}}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/><XAxis type="number" tick={{fontSize:9,fill:"#86868b"}} axisLine={false} tickFormatter={v=>fmt(v)}/>
          <YAxis type="category" dataKey="p" tick={{fontSize:9,fill:"#6e6e73"}} axisLine={false} width={110}/>
          <TT formatter={v=>ff(v)}/><Bar dataKey="proy" fill="#e8e8ed" radius={[0,4,4,0]} name="Proyectado"/><Bar dataKey="real" fill={e.c} radius={[0,4,4,0]} name="Real"/>
          <Legend iconType="circle" wrapperStyle={{fontSize:9}}/>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  </div>);
}

function Capital({e}){
  return(<div><H2>Aportes & Fuentes de Capital</H2><Sub>Estructura de financiamiento · {e.n}</Sub>
    <G cols={3}>
      <KPI l="ACCIONES PAGADAS" v={e.acciones?ff(e.acciones):"—"} s="Capital integrado" color="#10b981"/>
      <KPI l="TOTAL ABONOS" v={ff(e.ab)} s="Todas las fuentes"/>
      <KPI l="SALDO ACTUAL" v={ff(e.saldoActual)} s={e.bk} color={e.saldoActual>=0?"#10b981":"#ef4444"}/>
    </G>
    <Card style={{marginTop:16}}>
      <div style={{fontSize:13,fontWeight:600,marginBottom:10}}>Fuentes de Capital</div>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}><TH cols={["Fuente","Monto","Tipo"]}/>
        <tbody>{e.cats.filter(c=>c.ab>0).map((c,i)=>(
          <tr key={i} style={{borderBottom:"1px solid #f5f5f7"}}>
            <TD bold>{c.c}</TD><TD mono color="#10b981">{ff(c.ab)}</TD>
            <td style={{padding:"9px 10px"}}><Badge color={tc(c.t)}>{c.t}</Badge></td>
          </tr>))}</tbody>
      </table>
    </Card>
  </div>);
}

function FFMM({e}){
  if(!e.ffmm) return null;
  return(<div><H2>Fondos Mutuos</H2><Sub>Inversiones en depósitos a plazo</Sub>
    <G cols={3}>
      <KPI l="EGRESOS FFMM" v={ff(e.ffmm.eg)} s="Capital invertido"/>
      <KPI l="ABONOS FFMM" v={ff(e.ffmm.ab)} s="Rescates + rendimiento"/>
      <KPI l="NETO FFMM" v={ff(e.ffmm.ab-e.ffmm.eg)} s={e.ffmm.ab>=e.ffmm.eg?"Ganancia":"Pendiente"} color={e.ffmm.ab>=e.ffmm.eg?"#10b981":"#f59e0b"}/>
    </G>
  </div>);
}

function Ficha({e}){
  return(<div><H2>Ficha {e.n.split(" ")[0]}</H2><Sub>Información corporativa</Sub>
    <Card>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
        {[["Razón Social",e.n],["RUT",e.rut||"—"],["Sector",e.sec],["Banco Principal",e.bk],["Dirección",e.dir||"—"],["Gerente General",e.ger||"—"],["Web",e.web||"—"],["Período Datos",e.per],["Total Movimientos",e.mv.toString()],["Pipeline",e.pipe]].map(([l,v],i)=>(
          <div key={i}><div style={{fontSize:10,fontWeight:600,color:"#86868b",letterSpacing:"0.04em",marginBottom:3}}>{l}</div><div style={{fontSize:13,fontWeight:500}}>{v}</div></div>
        ))}
      </div>
    </Card>
  </div>);
}

function Equipo({e}){
  const rrhh=e.cats.find(c=>c.c.includes("RRHH")||c.c.includes("Recurso"))?.eg||0;
  return(<div><H2>Equipo & Proveedores</H2><Sub>Recursos humanos y honorarios · {e.n}</Sub>
    <G cols={3}><KPI l="GASTO RRHH" v={fmt(rrhh)}/><KPI l="PERSONAS" v={(e.eq?.length||"—").toString()}/><KPI l="% DEL GASTO" v={e.eg?`${(rrhh/e.eg*100).toFixed(1)}%`:"—"}/></G>
    {e.eq?.length>0?(<Card style={{marginTop:16}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}><TH cols={["Persona","Cargo","Monto Total","% RRHH"]}/>
        <tbody>{e.eq.map((p,i)=>(
          <tr key={i} style={{borderBottom:"1px solid #f5f5f7"}}>
            <TD bold>{p.n}</TD><TD style={{color:"#86868b"}}>{p.cargo||"—"}</TD>
            <TD mono>{p.v?ff(p.v):"—"}</TD><TD mono style={{color:"#86868b"}}>{rrhh&&p.v?(p.v/rrhh*100).toFixed(1):"—"}%</TD>
          </tr>))}</tbody>
      </table>
    </Card>):(<Card style={{marginTop:16,textAlign:"center",padding:40,color:"#86868b"}}>Detalle disponible al conectar módulo RRHH</Card>)}
  </div>);
}

function Clientes({e}){
  const tot=e.cli.reduce((s,x)=>s+x.v,0);
  return(<div><H2>Clientes</H2><Sub>Ingresos por cliente · {e.n}</Sub>
    <KPI l="INGRESOS CLIENTES" v={ff(tot)} s={`${e.cli.length} clientes activos`}/>
    <Card style={{marginTop:16}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}><TH cols={["Cliente","Ingresos","% del Total"]}/>
        <tbody>{e.cli.map((c,i)=>(
          <tr key={i} style={{borderBottom:"1px solid #f5f5f7"}}>
            <TD bold>{c.n}</TD><TD mono color="#10b981">{ff(c.v)}</TD><TD mono style={{color:"#86868b"}}>{(c.v/tot*100).toFixed(1)}%</TD>
          </tr>))}</tbody>
      </table>
    </Card>
  </div>);
}

function CoEj({e}){
  return(<div><H2>Co-Ejecutores</H2><Sub>Aportes hacia co-ejecutores del proyecto</Sub>
    <Card><table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}><TH cols={["Co-Ejecutor","Monto"]}/>
      <tbody>{e.coej.map((c,i)=>(
        <tr key={i} style={{borderBottom:"1px solid #f5f5f7"}}><TD bold>{c.n}</TD><TD mono>{ff(c.v)}</TD></tr>
      ))}</tbody>
    </table></Card>
  </div>);
}

/* ═══ FONDO CONSOLIDADO ═══ */
function FD(){
  const all=EO.map(id=>E[id]);
  const tA=all.reduce((s,e)=>s+e.ab,0),tE=all.reduce((s,e)=>s+e.eg,0),tM=all.reduce((s,e)=>s+e.mv,0);
  return(<div style={{padding:"22px 28px",maxWidth:1060}}>
    <H2>Portafolio Consolidado</H2><Sub>FIP CEHTA ESG · AFIS S.A. · {all.length} empresas · {tM.toLocaleString()} movimientos reales</Sub>
    <G cols={4}>
      <KPI l="ABONOS TOTALES" v={fmt(tA)} s="Todo el portafolio"/><KPI l="EGRESOS TOTALES" v={fmt(tE)} s="Todo el portafolio"/>
      <KPI l="SALDO CONSOLIDADO" v={fmt(tA-tE)} color={(tA-tE)>=0?"#10b981":"#ef4444"} s={(tA-tE)>=0?"Positivo":"Atención"}/>
      <KPI l="EMPRESAS ACTIVAS" v={all.length+""} s={tM.toLocaleString()+" registros"}/>
    </G>
    <Card style={{marginTop:18}}>
      <div style={{fontSize:14,fontWeight:600,marginBottom:12}}>Estado por Empresa</div>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}><TH cols={["Empresa","Banco","Saldo Actual","Abonos","Egresos","Acciones","Movs"]}/>
        <tbody>{all.map(e=>(
          <tr key={e.id} style={{borderBottom:"1px solid #f5f5f7",cursor:"pointer"}} onClick={()=>{}}>
            <td style={{padding:"9px 10px"}}><span style={{display:"flex",alignItems:"center",gap:7}}><span style={{width:8,height:8,borderRadius:"50%",background:e.c}}/><strong>{e.ic} {e.n.split(" ").slice(0,2).join(" ")}</strong></span></td>
            <TD style={{color:"#86868b",fontSize:10}}>{e.bk}</TD>
            <TD mono bold color={e.saldoActual>=0?"#10b981":"#ef4444"}>{ff(e.saldoActual)}</TD>
            <TD mono>{fmt(e.ab)}</TD><TD mono>{fmt(e.eg)}</TD>
            <TD mono style={{color:e.acciones?"#1d1d1f":"#c7c7cc"}}>{e.acciones?ff(e.acciones):"—"}</TD>
            <TD>{e.mv}</TD>
          </tr>))}</tbody>
      </table>
    </Card>
    <G cols={2} mt={18}>
      <Card>
        <div style={{fontSize:13,fontWeight:600,marginBottom:12}}>Saldo Actual por Empresa</div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={all.map(e=>({name:e.ic,saldo:e.saldoActual/1e6,c:e.c}))}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/><XAxis dataKey="name" tick={{fontSize:16}} axisLine={false}/><YAxis tick={{fontSize:9,fill:"#86868b"}} axisLine={false} tickFormatter={v=>`${v}M`}/>
            <TT formatter={v=>`${v.toFixed(0)}M CLP`}/><Bar dataKey="saldo" radius={[4,4,0,0]}>{all.map((e,i)=><Cell key={i} fill={e.c}/>)}</Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card>
        <div style={{fontSize:13,fontWeight:600,marginBottom:12}}>Distribución Egresos</div>
        <ResponsiveContainer width="100%" height={240}>
          <PieChart><Pie data={all.map(e=>({name:e.ic+" "+e.n.split(" ")[0],value:e.eg}))} cx="50%" cy="50%" innerRadius={50} outerRadius={88} dataKey="value" paddingAngle={1} strokeWidth={0}>
            {all.map((e,i)=><Cell key={i} fill={e.c}/>)}</Pie><TT formatter={v=>fmt(v)}/><Legend iconType="circle" wrapperStyle={{fontSize:9}}/></PieChart>
        </ResponsiveContainer>
      </Card>
    </G>
  </div>);
}

/* ═══ APP SHELL ═══ */
export default function App(){
  const[a,setA]=useState("fondo");
  return(
    <div style={{display:"flex",minHeight:"100vh",fontFamily:"-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',Helvetica,sans-serif",background:"#fafafa",color:"#1d1d1f",WebkitFontSmoothing:"antialiased"}}>
      {/* Global sidebar */}
      <div style={{width:218,background:"#fff",borderRight:"1px solid #e8e8ed",position:"fixed",top:0,left:0,height:"100vh",display:"flex",flexDirection:"column",zIndex:100}}>
        <div style={{padding:"22px 18px 16px",borderBottom:"1px solid #e8e8ed"}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:28,height:28,borderRadius:8,background:"linear-gradient(135deg,#10b981,#3b82f6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"#fff",fontWeight:700}}>C</div>
            <div><div style={{fontSize:15,fontWeight:700,letterSpacing:"-0.015em"}}>CEHTA ESG</div><div style={{fontSize:9,color:"#86868b",marginTop:0}}>Ecosistema de Inversión</div></div>
          </div>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"8px 8px"}}>
          <div style={{fontSize:9,fontWeight:700,color:"#86868b",padding:"10px 8px 4px",letterSpacing:"0.06em"}}>FONDO</div>
          <button onClick={()=>setA("fondo")} style={{display:"flex",alignItems:"center",gap:8,width:"100%",border:"none",cursor:"pointer",padding:"8px 10px",borderRadius:8,fontSize:12,fontWeight:a==="fondo"?600:400,color:a==="fondo"?"#1d1d1f":"#6e6e73",background:a==="fondo"?"#10b98112":"transparent",textAlign:"left",transition:"all .12s"}}>
            <span style={{width:8,height:8,borderRadius:"50%",background:"#10b981"}}/> Consolidado
          </button>
          <div style={{fontSize:9,fontWeight:700,color:"#86868b",padding:"14px 8px 4px",letterSpacing:"0.06em"}}>PORTAFOLIO</div>
          {EO.map(id=>{const e=E[id];return(
            <button key={id} onClick={()=>setA(id)} style={{display:"flex",alignItems:"center",gap:8,width:"100%",border:"none",cursor:"pointer",padding:"7px 10px",borderRadius:8,fontSize:12,fontWeight:a===id?600:400,color:a===id?"#1d1d1f":"#6e6e73",background:a===id?`${e.c}12`:"transparent",textAlign:"left",overflow:"hidden",whiteSpace:"nowrap",textOverflow:"ellipsis",transition:"all .12s"}}>
              <span style={{width:8,height:8,borderRadius:"50%",background:e.c,flexShrink:0}}/><span style={{overflow:"hidden",textOverflow:"ellipsis"}}>{e.ic} {e.n.split(" ").slice(0,2).join(" ")}</span>
            </button>
          );})}
        </div>
        <div style={{padding:"12px 16px",borderTop:"1px solid #e8e8ed",fontSize:9,color:"#86868b"}}>
          <div style={{fontWeight:500}}>AFIS S.A.</div><div>cehtacapital.com · v2.0</div><div style={{marginTop:2}}>Datos: Libros Contables + Consolida</div>
        </div>
      </div>

      {/* Main area */}
      <div style={{marginLeft:218,flex:1,minHeight:"100vh"}}>
        <div style={{height:52,background:"rgba(255,255,255,0.85)",backdropFilter:"saturate(180%) blur(20px)",WebkitBackdropFilter:"saturate(180%) blur(20px)",borderBottom:"1px solid #e8e8ed",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 28px",position:"sticky",top:0,zIndex:50}}>
          <div style={{fontSize:12,color:"#86868b",display:"flex",alignItems:"center",gap:6}}>
            <span style={{fontWeight:500}}>CEHTA ESG</span><span style={{color:"#d2d2d7"}}>/</span>
            <span style={{color:"#1d1d1f",fontWeight:600}}>{a==="fondo"?"Consolidado":E[a]?.n}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <span style={{fontSize:10,color:"#86868b"}}>Abril 2026</span>
            <div style={{width:30,height:30,borderRadius:"50%",background:"linear-gradient(135deg,#10b981,#3b82f6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:600,color:"#fff"}}>NR</div>
          </div>
        </div>
        {a==="fondo"?<FD/>:<ED e={E[a]}/>}
      </div>
    </div>
  );
}
