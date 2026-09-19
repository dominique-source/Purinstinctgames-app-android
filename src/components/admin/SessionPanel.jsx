import { useState } from "react";
import QRCode from "qrcode";
import { useT } from "../../hooks/useLang.js";
import { RosterEditor } from "./RosterEditor.jsx";
import { BASE_URL } from "../../config/constants.js";
import { Button } from "../ui/Button.jsx";
import { Panel, Eyebrow } from "../ui/Panel.jsx";
import { Badge } from "../ui/Status.jsx";
import { Modal } from "../ui/Modal.jsx";
import { Bib } from "../shared/Bib.jsx";

export function SessionPanel({rosters,players,allPlayers,activeRosterId,onActivate,onSetActiveRoster,onUpdateRoster,onAddPlayer,onCreateRoster,onDeleteRoster,onRemovePlayer,onOpenDossier,rosterCodes,onUpdateCodes,pendingSessions,onDismissPending,onPromotePending,onAddGroupToQueue}){
  const t=useT();
  const [editIdx,setEditIdx]=useState(null);
  const [addName,setAddName]=useState("");
  const [addGender,setAddGender]=useState("M");
  const [qrMap,setQrMap]=useState({});       // {rosterId: dataURL}
  const [activeQR,setActiveQR]=useState(null); // rosterId en vue QR
  const [expandedRosters,setExpandedRosters]=useState({}); // {rosterId: bool}
  const [acceptedIds,setAcceptedIds]=useState(new Set());

  const getCode=(id)=>(rosterCodes&&rosterCodes[id])||null;

  const generateCode=(id)=>{
    const code=String(Math.floor(1000+Math.random()*9000));
    onUpdateCodes&&onUpdateCodes({...(rosterCodes||{}),[id]:code});
    return code;
  };

  const generateQR=async(r,isPending=false)=>{
    let code=getCode(r.id)||generateCode(r.id);
    const url=`${BASE_URL}?session=${code}`;
    try{
      const dataUrl=await QRCode.toDataURL(url,{
        width:280,margin:2,
        color:{dark:"#000000",light:"#ffffff"},
        errorCorrectionLevel:"H"
      });
      setQrMap(prev=>({...prev,[r.id]:dataUrl}));
      setActiveQR(r.id);
      // Pointer l'admin vers ce roster sans réinitialiser les joueurs
      if(!isPending&&r.id!==activeRosterId&&onSetActiveRoster){
        onSetActiveRoster(r.id);
      }
      // Si session pending → la promouvoir dans les sessions régulières
      if(isPending&&onPromotePending){
        onPromotePending(r,code);
      }
    }catch(e){console.error(e);}
  };

  const downloadQR=(r)=>{
    const data=qrMap[r.id]; if(!data) return;
    const a=document.createElement("a");
    a.href=data; a.download=`QR-${r.name.replace(/\s+/g,"-")}.png`; a.click();
  };

  const handleAdd=()=>{
    const n=addName.trim();
    if(!n) return;
    onAddPlayer(n,addGender,null,activeRosterId||"main");
    setAddName("");
  };

  if(editIdx!==null){
    return(
      <RosterEditor
        roster={rosters[editIdx]}
        onSave={(updated)=>{onUpdateRoster(editIdx,updated);setEditIdx(null);}}
        onCancel={()=>setEditIdx(null)}
      />
    );
  }

  return(
    <div className="pi-anim-up">
      {/* Current session */}
      <Panel style={{marginBottom:"var(--pi-s4)",borderColor:"var(--pi-lime-line)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"var(--pi-s3)"}}>
          <div>
            <Eyebrow style={{color:"var(--pi-lime)",marginBottom:2}}>{t.activeSession}</Eyebrow>
            <div style={{color:"var(--pi-text-3)",fontSize:"var(--pi-fs-label)"}}>{players.length} {t.playerCount}</div>
          </div>
          <div style={{fontFamily:"var(--pi-font-display)",fontWeight:900,fontSize:28,color:"var(--pi-lime)"}}>{players.length}</div>
        </div>
        {/* Code + QR de la session active */}
        {(()=>{
          const activeCode=getCode(activeRosterId);
          const activeRoster=rosters.find(r=>r.id===activeRosterId);
          if(!activeCode&&!activeRoster) return null;
          return(
            <Panel variant="hero" style={{display:"flex",alignItems:"center",justifyContent:"space-between",
              padding:"var(--pi-s3) var(--pi-s4)",marginBottom:"var(--pi-s3)"}}>
              <div>
                <Eyebrow style={{marginBottom:2}}>Code de la partie</Eyebrow>
                {activeCode
                  ?<div style={{fontFamily:"var(--pi-font-display)",fontWeight:900,fontStyle:"italic",fontSize:36,
                      color:"var(--pi-lime)",letterSpacing:8,lineHeight:1,textShadow:"0 0 24px var(--pi-lime-glow)"}}>{activeCode}</div>
                  :<div style={{fontSize:"var(--pi-fs-body)",color:"var(--pi-text-3)"}}>Aucun code — générer dans les listes</div>}
              </div>
              {activeCode&&activeRoster&&(
                <Button variant="secondary" onClick={()=>generateQR(activeRoster)}>📲 QR</Button>
              )}
            </Panel>
          );
        })()}
        {/* Joueurs de la session active seulement */}
        {players.length>0&&(
          <div style={{display:"flex",flexDirection:"column",gap:3,marginBottom:"var(--pi-s3)",maxHeight:200,overflowY:"auto"}}>
            {[...players].sort((a,b)=>b.id-a.id).map(p=>(
              <div key={p.id} style={{display:"flex",alignItems:"center",gap:"var(--pi-s2)",padding:"5px 10px",
                borderRadius:"var(--pi-r-md)",background:"var(--pi-surface-2)"}}>
                <Bib n={p.number} size="sm"/>
                <span style={{color:"var(--pi-text)",fontSize:"var(--pi-fs-body)",flex:1}}>{p.name}</span>
                <span style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)"}}>{p.gender==="F"?"F":"H"}</span>
                {onOpenDossier&&<Button variant="secondary" size="sm" onClick={()=>onOpenDossier(p.id)}>Profil</Button>}
                {onRemovePlayer&&<Button variant="danger" size="sm"
                  onClick={()=>{if(window.confirm("Supprimer "+p.name+" ?"))onRemovePlayer(p.id);}}>Supprimer</Button>}
              </div>
            ))}
          </div>
        )}
        <Eyebrow style={{marginBottom:"var(--pi-s2)"}}>{t.addNow}</Eyebrow>
        <div style={{display:"flex",gap:"var(--pi-s2)"}}>
          <input value={addName} onChange={e=>setAddName(e.target.value)}
            onKeyDown={e=>{if(e.key==="Enter")handleAdd();}}
            placeholder={t.playerName} className="pi-input" style={{flex:1}}/>
          <select value={addGender} onChange={e=>setAddGender(e.target.value)} className="pi-input" style={{width:64,flexShrink:0}}>
            <option value="M">H</option><option value="F">F</option>
          </select>
          <Button variant="secondary" onClick={handleAdd}>{t.addBtn}</Button>
        </div>
      </Panel>

      {/* Vue QR */}
      {activeQR&&qrMap[activeQR]&&(()=>{
        const r=rosters.find(x=>x.id===activeQR);
        const code=getCode(activeQR);
        const url=`${BASE_URL}?session=${code}`;
        return(
          <Modal open onClose={()=>setActiveQR(null)} labelledBy="pi-qr-title">
            <div style={{textAlign:"center"}}>
              <div id="pi-qr-title" style={{color:"var(--pi-text)",fontWeight:"var(--pi-fw-bold)",fontSize:"var(--pi-fs-card)",marginBottom:4}}>{r?.name}</div>
              <div style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)",marginBottom:"var(--pi-s4)"}}>
                Code de partie : <span style={{color:"var(--pi-lime)",fontWeight:900,fontSize:22,
                  fontFamily:"var(--pi-font-display)"}}>{code}</span>
              </div>
              <div style={{display:"inline-block",padding:"var(--pi-s3)",background:"#fff",borderRadius:"var(--pi-r-md)",marginBottom:"var(--pi-s3)"}}>
                <img src={qrMap[activeQR]} alt="QR" style={{width:200,height:200,display:"block"}}/>
              </div>
              <div style={{fontSize:"var(--pi-fs-meta)",color:"var(--pi-text-3)",marginBottom:"var(--pi-s4)",wordBreak:"break-all",
                padding:"6px 10px",borderRadius:"var(--pi-r-sm)",background:"var(--pi-surface-2)"}}>{url}</div>
              <div style={{display:"flex",gap:"var(--pi-s2)",justifyContent:"center",flexWrap:"wrap"}}>
                <Button variant="primary" onClick={()=>downloadQR(r)}>⬇ Télécharger</Button>
                <Button variant="secondary" onClick={()=>{navigator.clipboard&&navigator.clipboard.writeText(url);}}>📋 Lien</Button>
                <Button variant="ghost" onClick={()=>setActiveQR(null)}>Fermer</Button>
              </div>
            </div>
          </Modal>
        );
      })()}

      {/* Sessions solo en attente */}
      {(()=>{
        const rosterIds=new Set(rosters.map(r=>r.id));
        const pending=(pendingSessions||[]).filter(s=>!rosterIds.has(s.id));
        if(pending.length===0) return null;
        return(
        <div style={{marginBottom:"var(--pi-s4)"}}>
          <Eyebrow style={{marginBottom:"var(--pi-s3)",color:"var(--pi-warn)"}}>⏳ Sessions en attente de code ({pending.length})</Eyebrow>
          <div style={{display:"flex",flexDirection:"column",gap:"var(--pi-s2)"}}>
            {pending.map(s=>{
              const code=getCode(s.id);
              return(
                <Panel key={s.id} style={{borderColor:"var(--pi-warn)",background:"var(--pi-warn-wash)"}}>
                  <div style={{display:"flex",alignItems:"center",gap:"var(--pi-s3)",marginBottom:"var(--pi-s3)"}}>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{color:"var(--pi-text)",fontWeight:"var(--pi-fw-bold)",fontSize:"var(--pi-fs-card)"}}>{s.name}</div>
                      <div style={{display:"flex",alignItems:"center",gap:"var(--pi-s2)",marginTop:3,flexWrap:"wrap"}}>
                        <span style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)"}}>{s.gender==="F"?"Femme":"Homme"}</span>
                        <Badge tone="warn">Arrivé à {s.createdAt}</Badge>
                        {code&&<span style={{fontSize:16,color:"var(--pi-lime)",fontWeight:"var(--pi-fw-bold)",
                          fontFamily:"var(--pi-font-display)",letterSpacing:3}}>🔑 {code}</span>}
                      </div>
                    </div>
                    <button onClick={()=>onDismissPending&&onDismissPending(s.id)} aria-label="Ignorer"
                      style={{background:"none",border:"none",cursor:"pointer",color:"var(--pi-text-3)",fontSize:16}}>×</button>
                  </div>
                  {(()=>{
                    const groupPlayers=(allPlayers||[]).filter(p=>p.groupId===s.id);
                    return groupPlayers.length>0&&(
                      <div style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-lime)",marginBottom:"var(--pi-s2)",fontWeight:"var(--pi-fw-semibold)"}}>
                        👥 {groupPlayers.length} joueur{groupPlayers.length>1?"s":""} dans cette session :&nbsp;
                        {groupPlayers.map(p=>p.name.split(" ")[0]).join(", ")}
                      </div>
                    );
                  })()}
                  {onAddGroupToQueue&&<Button variant="secondary" block
                    className={acceptedIds.has(s.id)?"pi-anim-pop":undefined}
                    style={acceptedIds.has(s.id)?{borderColor:"var(--pi-ok)",color:"var(--pi-ok)"}:undefined}
                    disabled={acceptedIds.has(s.id)}
                    onClick={()=>{
                      onAddGroupToQueue(s.id,s);
                      setAcceptedIds(prev=>new Set([...prev,s.id]));
                    }}>
                    {acceptedIds.has(s.id)?"✓ Accepté":"✓ Accepter"}
                  </Button>}
                </Panel>
              );
            })}
          </div>
        </div>
        );
      })()}

      {/* Saved rosters */}
      <Eyebrow style={{marginBottom:"var(--pi-s3)"}}>{t.savedLists}</Eyebrow>
      <div style={{display:"flex",flexDirection:"column",gap:"var(--pi-s2)",marginBottom:"var(--pi-s3)"}}>
        {rosters.map((r,i)=>{
          const code=getCode(r.id);
          const livePlayers=(allPlayers||[]).filter(p=>p.groupId===r.id);
          const liveCount=livePlayers.length;
          // Membres complets = joueurs live + entrées template non encore activées
          const liveNames=new Set(livePlayers.map(p=>p.name.toLowerCase()));
          const templateOnly=(r.entries||[]).filter(e=>!liveNames.has(e.name.toLowerCase()));
          const totalCount=liveCount+templateOnly.length;
          const isActive=r.id===activeRosterId;
          return(
            <Panel key={r.id} style={{borderColor:isActive?"var(--pi-lime)":code?"var(--pi-lime-line)":"var(--pi-line)"}}>
              <div style={{display:"flex",alignItems:"center",gap:"var(--pi-s2)",marginBottom:"var(--pi-s3)",flexWrap:"wrap"}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <div style={{color:"var(--pi-text)",fontWeight:"var(--pi-fw-semibold)",fontSize:"var(--pi-fs-card)"}}>{r.name}</div>
                    {isActive&&<Badge tone="lime">Active</Badge>}
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:"var(--pi-s2)",marginTop:3,flexWrap:"wrap"}}>
                    <span style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)"}}>{(r.entries||[]).length} dans template</span>
                    {liveCount>0&&<span style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-lime)",fontWeight:"var(--pi-fw-bold)"}}>👥 {liveCount} inscrits</span>}
                    {code&&<span style={{fontSize:16,color:"var(--pi-lime)",fontFamily:"var(--pi-font-display)",fontWeight:"var(--pi-fw-bold)",letterSpacing:3}}>🔑 {code}</span>}
                  </div>
                </div>
              </div>
              {totalCount>0&&(
                <div style={{marginBottom:"var(--pi-s3)"}}>
                  <button onClick={()=>setExpandedRosters(prev=>({...prev,[r.id]:!prev[r.id]}))}
                    style={{width:"100%",padding:"6px 10px",borderRadius:"var(--pi-r-md)",border:"1px solid var(--pi-lime-line)",
                      background:"var(--pi-lime-wash)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <span style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-lime)",fontWeight:"var(--pi-fw-bold)"}}>
                      👥 {totalCount} membre{totalCount>1?"s":""}
                      {liveCount>0&&<span style={{color:"var(--pi-ok)",marginLeft:6}}>({liveCount} inscrit{liveCount>1?"s":""})</span>}
                    </span>
                    <span style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)"}}>{expandedRosters[r.id]?"▲ Masquer":"▼ Voir la liste"}</span>
                  </button>
                  {expandedRosters[r.id]&&(
                    <div style={{marginTop:4,background:"var(--pi-surface-2)",borderRadius:"var(--pi-r-md)",padding:"var(--pi-s2) var(--pi-s3)",
                      display:"flex",flexDirection:"column",gap:3,maxHeight:200,overflowY:"auto"}}>
                      {livePlayers.sort((a,b)=>a.number-b.number).map(p=>(
                        <div key={p.id} style={{display:"flex",alignItems:"center",gap:"var(--pi-s2)",padding:"3px 0",
                          borderBottom:"1px solid var(--pi-line)"}}>
                          <span style={{fontFamily:"var(--pi-font-display)",fontWeight:900,fontSize:13,
                            color:"var(--pi-lime)",width:24,flexShrink:0}}>#{p.number}</span>
                          <span style={{fontSize:"var(--pi-fs-body)",color:"var(--pi-text)",flex:1}}>{p.name}</span>
                          <span style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)"}}>{p.gender==="F"?"F":"H"}</span>
                          {onOpenDossier&&<Button variant="secondary" size="sm" onClick={()=>onOpenDossier(p.id)}>Profil</Button>}
                          {onRemovePlayer&&<Button variant="danger" size="sm"
                            onClick={()=>{if(window.confirm("Supprimer "+p.name+" ?"))onRemovePlayer(p.id);}}>Supprimer</Button>}
                        </div>
                      ))}
                      {templateOnly.map((e,i)=>(
                        <div key={"t"+i} style={{display:"flex",alignItems:"center",gap:"var(--pi-s2)",padding:"3px 0",
                          borderBottom:"1px solid var(--pi-line)",opacity:.5}}>
                          <span style={{width:24,flexShrink:0,fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)"}}>—</span>
                          <span style={{fontSize:"var(--pi-fs-body)",color:"var(--pi-text-2)",flex:1}}>{e.name}</span>
                          <span style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)"}}>{e.gender==="F"?"F":"H"}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <div style={{display:"flex",gap:"var(--pi-s2)",marginBottom:"var(--pi-s3)"}}>
                <Button variant="secondary" size="sm" style={{flex:1}} onClick={()=>setEditIdx(i)}>✏️ Modifier</Button>
                <Button variant={isActive?"secondary":"primary"} size="sm" style={{flex:1}} disabled={isActive} onClick={()=>onActivate(i)}>
                  {isActive?"✓ Active":"▶ Activer"}
                </Button>
                <Button variant="danger" size="sm" style={{flex:1}}
                  onClick={()=>onDeleteRoster&&onDeleteRoster(i)}>🗑 Supprimer</Button>
              </div>
              <Button variant="secondary" block onClick={()=>generateQR(r)}
                style={code?undefined:{borderColor:"var(--pi-lime-line)",color:"var(--pi-lime)",background:"var(--pi-lime-wash)"}}>
                📲 {code?"Voir / Régénérer le QR":"Générer le QR code"}
              </Button>
            </Panel>
          );
        })}
      </div>
      <Button variant="secondary" block onClick={onCreateRoster} style={{border:"1px dashed var(--pi-line-strong)"}}>
        {t.newList}
      </Button>
    </div>
  );
}
