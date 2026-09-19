import { useState } from "react";
import { useT } from "../../hooks/useLang.js";
import { Button, IconButton } from "../ui/Button.jsx";
import { Panel, Eyebrow } from "../ui/Panel.jsx";

export function RosterEditor({roster,onSave,onCancel}){
  const t=useT();
  const [name,setName]=useState(roster.name);
  const [entries,setEntries]=useState([...roster.entries]);
  const [newName,setNewName]=useState("");
  const [newGender,setNewGender]=useState("M");

  const addEntry=()=>{
    const n=newName.trim();
    if(!n) return;
    setEntries(e=>[...e,{name:n,gender:newGender}]);
    setNewName("");
  };
  const removeEntry=(idx)=>setEntries(e=>e.filter((_,i)=>i!==idx));
  const moveUp=(idx)=>{
    if(idx===0) return;
    const e=[...entries]; [e[idx-1],e[idx]]=[e[idx],e[idx-1]]; setEntries(e);
  };

  return(
    <div className="pi-anim-up">
      <div style={{display:"flex",alignItems:"center",gap:"var(--pi-s3)",marginBottom:"var(--pi-s4)"}}>
        <IconButton label="Retour" onClick={onCancel}>←</IconButton>
        <input value={name} onChange={e=>setName(e.target.value)} className="pi-input"
          style={{flex:1,background:"var(--pi-lime-wash)",borderColor:"var(--pi-lime-line)",
            color:"var(--pi-lime)",fontWeight:"var(--pi-fw-bold)",fontSize:"var(--pi-fs-card)"}}/>
        <Button variant="primary" onClick={()=>onSave({...roster,name,entries})}>{t.save}</Button>
      </div>

      <Eyebrow style={{marginBottom:"var(--pi-s2)"}}>{entries.length} joueurs</Eyebrow>
      <div style={{display:"flex",gap:"var(--pi-s2)",marginBottom:"var(--pi-s4)"}}>
        <input value={newName} onChange={e=>setNewName(e.target.value)}
          onKeyDown={e=>{if(e.key==="Enter")addEntry();}}
          placeholder={t.playerName} className="pi-input" style={{flex:1}}/>
        <select value={newGender} onChange={e=>setNewGender(e.target.value)} className="pi-input" style={{width:64,flexShrink:0}}>
          <option value="M">H</option>
          <option value="F">F</option>
        </select>
        <Button variant="secondary" onClick={addEntry}>{t.addBtn}</Button>
      </div>

      <Panel flush style={{maxHeight:340,overflowY:"auto"}}>
        {entries.map((e,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:"var(--pi-s3)",padding:"var(--pi-s2) var(--pi-s3)",
            borderBottom:i<entries.length-1?"1px solid var(--pi-line)":"none"}}>
            <div style={{width:22,height:22,borderRadius:"var(--pi-r-sm)",display:"flex",alignItems:"center",justifyContent:"center",
              fontFamily:"var(--pi-font-display)",fontWeight:900,fontSize:11,
              background:"var(--pi-lime-wash)",color:"var(--pi-lime)",flexShrink:0}}>{i+1}</div>
            <span style={{flex:1,color:"var(--pi-text)",fontSize:"var(--pi-fs-body)"}}>{e.name}</span>
            <span style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)"}}>{e.gender==="M"?"H":"F"}</span>
            <button onClick={()=>moveUp(i)} disabled={i===0} aria-label="Déplacer vers le haut"
              style={{background:"none",border:"none",cursor:i===0?"default":"pointer",
                color:i===0?"var(--pi-text-4)":"var(--pi-text-2)",fontSize:14,padding:0}}>↑</button>
            <button onClick={()=>removeEntry(i)} aria-label="Retirer"
              style={{background:"none",border:"none",cursor:"pointer",color:"var(--pi-text-2)",fontSize:16,lineHeight:1,padding:0}}>×</button>
          </div>
        ))}
      </Panel>
    </div>
  );
}
