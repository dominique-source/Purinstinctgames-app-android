import { useState, useEffect, useRef } from "react";
import { ZONES, ZK, zn } from "../../config/zones.js";
import { useT } from "../../hooks/useLang.js";
import { ProgressChart } from "./ProgressChart.jsx";
import { Button, IconButton } from "../ui/Button.jsx";
import { Panel, Eyebrow } from "../ui/Panel.jsx";
import { Field } from "../ui/Field.jsx";
import braceletLime from "../../assets/bracelet-lime.png";

export function PlayerDossier({player,onSave,onBack,embedded,onBecomeStation,onAddComment,onAssignNfc,onUnassignNfc,nfcToken}){
  const t=useT();
  const [form,setForm]=useState({
    name:player.name||"",gender:player.gender||"M",age:player.age||"",
    email:player.email||"",phone:player.phone||"",instagram:player.instagram||"",
    tiktok:player.tiktok||"",snapchat:player.snapchat||"",
    photoConsent:player.photoConsent||false,videoConsent:player.videoConsent||false,
    profilePhoto:player.profilePhoto||null,highlights:player.highlights||[],
  });
  const [commentText,setCommentText]=useState("");
  const [commentSent,setCommentSent]=useState(false);
  const [surveyRanking,setSurveyRanking]=useState(()=>player.surveyRanking&&player.surveyRanking.length===ZK.length?[...player.surveyRanking]:[...ZK]);
  const [surveySubmitted,setSurveySubmitted]=useState(!!player.surveyRanking);
  useEffect(()=>{
    if(!player.surveyRanking){setSurveySubmitted(false);setSurveyRanking([...ZK]);}
  },[player.surveyRanking]);
  const [surveyDragIdx,setSurveyDragIdx]=useState(null);
  const [surveyOverIdx,setSurveyOverIdx]=useState(null);
  const surveyTouchRef=useRef({fromIdx:null});
  const surveyListRef=useRef(null);
  const [saved,setSaved]=useState(false);
  const fileRef=useRef(null);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));

  const handlePhoto=(e)=>{
    const file=e.target.files[0]; if(!file) return;
    const reader=new FileReader();
    reader.onload=(ev)=>set("profilePhoto",ev.target.result);
    reader.readAsDataURL(file);
  };
  const surveyMoveUp=(i)=>{if(i===0)return;const r=[...surveyRanking];[r[i-1],r[i]]=[r[i],r[i-1]];setSurveyRanking(r);setSurveySubmitted(false);};
  const surveyMoveDown=(i)=>{if(i===surveyRanking.length-1)return;const r=[...surveyRanking];[r[i],r[i+1]]=[r[i+1],r[i]];setSurveyRanking(r);setSurveySubmitted(false);};
  const surveyDrop=(toIdx)=>{
    if(surveyDragIdx===null||surveyDragIdx===toIdx){setSurveyDragIdx(null);setSurveyOverIdx(null);return;}
    const r=[...surveyRanking];const[moved]=r.splice(surveyDragIdx,1);r.splice(toIdx,0,moved);
    setSurveyRanking(r);setSurveyDragIdx(null);setSurveyOverIdx(null);setSurveySubmitted(false);
  };
  const surveyTouchStart=(e,i)=>{e.preventDefault();surveyTouchRef.current.fromIdx=i;setSurveyDragIdx(i);navigator.vibrate&&navigator.vibrate(20);};
  const surveyTouchMove=(e)=>{
    if(surveyDragIdx===null)return;e.preventDefault();
    const touch=e.touches[0];const list=surveyListRef.current;if(!list)return;
    const items=[...list.querySelectorAll("[data-survey-item]")];
    for(let i=0;i<items.length;i++){const rect=items[i].getBoundingClientRect();if(touch.clientY>=rect.top&&touch.clientY<=rect.bottom){setSurveyOverIdx(i);return;}}
  };
  const surveyTouchEnd=()=>{if(surveyDragIdx!==null)surveyDrop(surveyOverIdx!==null?surveyOverIdx:surveyDragIdx);surveyTouchRef.current.fromIdx=null;};
  const handleSurveySubmit=()=>{onSave({...player,...form,surveyRanking});setSurveySubmitted(true);};

  const handleSave=()=>{
    onSave({...player,...form});
    setSaved(true); setTimeout(()=>setSaved(false),2200);
  };

  const okState={borderColor:"var(--pi-ok)",color:"var(--pi-ok)",background:"var(--pi-ok-wash)"};

  const body=(
    <div style={{padding:embedded?0:"var(--pi-gutter)",display:"flex",flexDirection:"column",gap:"var(--pi-s3)"}}>

      {/* Photo + identity */}
      <Panel style={{display:"flex",gap:"var(--pi-s4)",alignItems:"flex-start"}}>
        <div style={{flexShrink:0,display:"flex",flexDirection:"column",alignItems:"center",gap:"var(--pi-s2)"}}>
          <div onClick={()=>fileRef.current&&fileRef.current.click()} style={{
            width:80,height:80,borderRadius:"var(--pi-r-lg)",overflow:"hidden",cursor:"pointer",
            background:"var(--pi-surface-2)",border:"2px solid var(--pi-line-strong)",
            display:"flex",alignItems:"center",justifyContent:"center"}}>
            {form.profilePhoto
              ?<img src={form.profilePhoto} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
              :<div style={{textAlign:"center"}}>
                <div style={{fontSize:28}}>👤</div>
                <div style={{fontSize:"var(--pi-fs-meta)",color:"var(--pi-text-3)",marginTop:2}}>Ajouter photo</div>
              </div>}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{display:"none"}}/>
          {form.profilePhoto&&(
            <button onClick={()=>set("profilePhoto",null)}
              style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-2)",background:"none",border:"none",cursor:"pointer"}}>Retirer</button>
          )}
          <div style={{fontFamily:"var(--pi-font-display)",fontWeight:900,fontStyle:"italic",fontSize:26,
            color:"var(--pi-lime)",lineHeight:1}}>#{player.number}</div>
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",gap:"var(--pi-s2)"}}>
          <Field label={t.fullName} inputProps={{value:form.name,onChange:e=>set("name",e.target.value)}}/>
          <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:"var(--pi-s2)"}}>
            <div className="pi-field">
              <label className="pi-field__label" htmlFor="dossier-gender">Sexe</label>
              <select id="dossier-gender" value={form.gender} onChange={e=>set("gender",e.target.value)} className="pi-input">
                <option value="M">Masculin</option>
                <option value="F">Feminin</option>
                <option value="X">Autre / N/A</option>
              </select>
            </div>
            <Field label="Âge" inputProps={{type:"number",min:5,max:99,value:form.age,onChange:e=>set("age",e.target.value),placeholder:"--"}}/>
          </div>
        </div>
      </Panel>

      {/* Contact + social */}
      <Panel>
        <Eyebrow style={{marginBottom:"var(--pi-s3)"}}>Contact et réseaux sociaux</Eyebrow>
        <div style={{display:"flex",flexDirection:"column",gap:"var(--pi-s3)"}}>
          {[["email","📧 Email","email@exemple.com"],
            ["phone","📱 Cellulaire","418 555-1234"],
            ["instagram","📸 Instagram","@username"],
            ["tiktok","🎵 TikTok","@username"],
            ["snapchat","👻 Snapchat","username"]
          ].map(([k,lbl,ph])=>(
            <Field key={k} label={lbl} inputProps={{value:form[k]||"",onChange:e=>set(k,e.target.value),placeholder:ph}}/>
          ))}
        </div>
      </Panel>

      {/* Code de récupération — visible pour le joueur ET l'admin, jamais
          éditable (généré par preRegisterPlayer/registerPlayerWithCode).
          Permet de retrouver le profil (points, historique) si le bracelet
          est perdu/endommagé, même sans avoir reçu ou retrouvé le courriel. */}
      {player.claimCode&&(
        <Panel>
          <Eyebrow style={{marginBottom:"var(--pi-s2)"}}>🔑 {t.claimCodeLabel}</Eyebrow>
          <div style={{fontFamily:"var(--pi-font-display)",fontWeight:900,fontStyle:"italic",
            fontSize:28,letterSpacing:6,color:"var(--pi-lime)"}}>
            {player.claimCode}
          </div>
        </Panel>
      )}

      {/* Bracelet NFC (admin uniquement) */}
      {onAssignNfc&&(
        <Panel>
          <Eyebrow style={{marginBottom:"var(--pi-s3)"}}>{t.nfcSectionTitle}</Eyebrow>
          <div onClick={onAssignNfc} style={{position:"relative",borderRadius:"var(--pi-r-lg)",overflow:"hidden",
            cursor:"pointer",border:"2px solid var(--pi-lime-line)",boxShadow:"var(--pi-glow-lime)"}}>
            <img src={braceletLime} alt="" style={{width:"100%",display:"block"}}/>
            <div style={{position:"absolute",left:0,right:0,bottom:0,padding:"var(--pi-s4)",
              background:"linear-gradient(0deg,#000000e6,#00000000)"}}>
              <div style={{fontSize:"var(--pi-fs-label)",color:nfcToken?"var(--pi-lime)":"var(--pi-text-2)",fontWeight:"var(--pi-fw-bold)",marginBottom:2}}>
                {nfcToken?t.nfcTagAssigned+" — •••"+nfcToken.slice(-4):t.nfcNoTag}
              </div>
              <div style={{fontFamily:"var(--pi-font-display)",fontWeight:900,fontStyle:"italic",
                fontSize:18,color:"var(--pi-text)"}}>
                {nfcToken?t.nfcReplaceBtn:t.nfcAssignBtn}
              </div>
            </div>
          </div>
          {nfcToken&&onUnassignNfc&&(
            <Button variant="danger" block style={{marginTop:"var(--pi-s2)"}} onClick={onUnassignNfc}>
              {t.nfcUnassignBtn}
            </Button>
          )}
        </Panel>
      )}

      {/* Graphique historique */}
      {(player.history||[]).length>0&&(
        <Panel>
          <Eyebrow style={{marginBottom:"var(--pi-s3)"}}>📈 Progression en séance</Eyebrow>
          <ProgressChart player={player}/>
        </Panel>
      )}

      {/* Historique des activités */}
      {(player.history||[]).length>0&&(
        <Panel>
          <Eyebrow style={{marginBottom:"var(--pi-s3)"}}>Historique ({(player.history||[]).length})</Eyebrow>
          <div style={{display:"flex",flexDirection:"column",gap:"var(--pi-s1)"}}>
            {[...(player.history||[])].reverse().map((h,i)=>{
              const zc=ZONES[h.zone];
              return(
                <div key={i} style={{display:"flex",alignItems:"center",gap:"var(--pi-s3)",padding:"var(--pi-s2) var(--pi-s3)",borderRadius:"var(--pi-r-md)",
                  background:h.isWin?"var(--pi-ok-wash)":"var(--pi-danger-wash)",
                  border:"1px solid "+(h.isWin?zc.color+"30":"var(--pi-danger)"+"30")}}>
                  <span style={{fontSize:16,flexShrink:0}}>{zc.icon}</span>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:"var(--pi-fs-body)",color:"var(--pi-text)",fontWeight:"var(--pi-fw-semibold)"}}>{zc.name}</div>
                    <div style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)",marginTop:1}}>
                      {h.isWin?"Victoire":h.isSecond?"2e place":"Défaite"}
                      {h.bonus?" · Bonus x1.5":""}
                      {h.newStreak>=2?" · Série "+h.newStreak+" 🔥":""}
                    </div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <div style={{fontFamily:"var(--pi-font-display)",fontWeight:900,fontSize:18,
                      color:h.delta>=0?"var(--pi-lime)":"var(--pi-danger)"}}>
                      {h.delta>0?"+":""}{h.delta} pts
                    </div>
                    {h.gp!==undefined&&<div style={{fontSize:"var(--pi-fs-meta)",color:"var(--pi-text-3)"}}>{h.gp} total</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      {/* Sondage */}
      <Panel>
        <Eyebrow style={{marginBottom:2}}>📊 Sondage — Zone préférée</Eyebrow>
        <div style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)",marginBottom:"var(--pi-s3)"}}>Glisse ou utilise les flèches pour classer les zones de ta préférée à ta moins préférée.</div>
        <div ref={surveyListRef} style={{display:"flex",flexDirection:"column",gap:"var(--pi-s2)",userSelect:"none"}}
          onTouchMove={surveyTouchMove} onTouchEnd={surveyTouchEnd}>
          {surveyRanking.map((zk,i)=>{
            const z=ZONES[zk];const zl=zn(zk);
            const isDragging=surveyDragIdx===i;const isOver=surveyOverIdx===i;
            return(
              <div key={zk} data-survey-item="1"
                draggable
                onDragStart={()=>setSurveyDragIdx(i)}
                onDragOver={e=>{e.preventDefault();setSurveyOverIdx(i);}}
                onDrop={()=>surveyDrop(i)}
                onDragEnd={()=>{setSurveyDragIdx(null);setSurveyOverIdx(null);}}
                style={{display:"flex",alignItems:"center",gap:"var(--pi-s3)",padding:"var(--pi-s3)",borderRadius:"var(--pi-r-md)",
                  background:isDragging?"var(--pi-lime-wash)":isOver?z.color+"14":"var(--pi-surface-2)",
                  border:"1px solid "+(isOver?z.color+"80":isDragging?"var(--pi-lime-line)":z.border),
                  opacity:isDragging?0.5:1,transition:"all var(--pi-dur-fast)",cursor:"grab"}}>
                <div onTouchStart={(e)=>surveyTouchStart(e,i)}
                  style={{color:"var(--pi-text-3)",fontSize:20,cursor:"grab",touchAction:"none",padding:"0 2px",lineHeight:1}}>⠿</div>
                <div style={{fontFamily:"var(--pi-font-display)",fontWeight:900,fontSize:18,
                  color:i===0?"var(--pi-warn)":i===1?"var(--pi-lime)":"var(--pi-text-3)",width:20,flexShrink:0}}>{i+1}</div>
                <span style={{fontSize:22}}>{z.icon}</span>
                <span style={{flex:1,fontSize:"var(--pi-fs-body)",fontWeight:"var(--pi-fw-bold)",color:"var(--pi-text)"}}>{zl.name}</span>
                <button onClick={()=>surveyMoveUp(i)}
                  style={{background:"none",border:"none",cursor:i===0?"default":"pointer",color:i===0?"var(--pi-text-4)":"var(--pi-text-2)",fontSize:18,lineHeight:1,padding:"0 3px"}}
                  disabled={i===0}>↑</button>
                <button onClick={()=>surveyMoveDown(i)}
                  style={{background:"none",border:"none",cursor:i===surveyRanking.length-1?"default":"pointer",color:i===surveyRanking.length-1?"var(--pi-text-4)":"var(--pi-text-2)",fontSize:18,lineHeight:1,padding:"0 3px"}}
                  disabled={i===surveyRanking.length-1}>↓</button>
              </div>
            );
          })}
        </div>
        <Button variant="secondary" block style={{marginTop:"var(--pi-s4)",...(surveySubmitted?okState:null)}} onClick={handleSurveySubmit}>
          {surveySubmitted?"✓ Réponse envoyée":"📤 Envoyer ma réponse"}
        </Button>
      </Panel>

      {/* Commentaires */}
      {onAddComment&&(
        <Panel>
          <Eyebrow style={{marginBottom:2}}>💬 Commentaires</Eyebrow>
          <div style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)",marginBottom:"var(--pi-s3)"}}>Écris un commentaire ou une suggestion pour l'organisateur.</div>
          <textarea
            value={commentText}
            onChange={e=>{setCommentText(e.target.value);setCommentSent(false);}}
            placeholder="Ton commentaire ici..."
            rows={3}
            className="pi-input"
            style={{padding:"var(--pi-s3)",height:"auto",resize:"vertical",fontFamily:"var(--pi-font-body)"}}
          />
          <Button variant="secondary" block disabled={!commentText.trim()}
            style={{marginTop:"var(--pi-s3)",...(commentSent?okState:null)}}
            onClick={()=>{if(!commentText.trim())return;onAddComment(commentText.trim());setCommentText("");setCommentSent(true);}}>
            {commentSent?"✓ Commentaire envoyé !":"📤 Envoyer"}
          </Button>
        </Panel>
      )}

      <Button variant={saved?"secondary":"primary"} size="lg" block
        style={saved?okState:undefined} onClick={handleSave}>
        {saved?t.savedMsg:t.saveBtn}
      </Button>
    </div>
  );

  if(embedded) return body;

  return(
    <div style={{minHeight:"100vh",background:"var(--pi-bg)"}}>
      <div style={{position:"sticky",top:0,zIndex:"var(--pi-z-sticky)",
        paddingTop:"calc(env(safe-area-inset-top) + 12px)",paddingBottom:"var(--pi-s3)",paddingLeft:"var(--pi-gutter)",paddingRight:"var(--pi-gutter)",
        background:"var(--pi-bg)",borderBottom:"1px solid var(--pi-line)",
        display:"flex",alignItems:"center",gap:"var(--pi-s3)"}}>
        {onBack&&<IconButton label="Retour" onClick={onBack}>←</IconButton>}
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontFamily:"var(--pi-font-display)",fontWeight:900,fontStyle:"italic",fontSize:16,color:"var(--pi-lime)"}}>
            #{player.number}
          </div>
          <div style={{fontSize:"var(--pi-fs-label)",color:"var(--pi-text-3)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{form.name}</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:"var(--pi-s2)"}}>
          {onBecomeStation&&<IconButton label="Mode responsable de plateau" onClick={onBecomeStation}>📍</IconButton>}
          <Button variant={saved?"secondary":"primary"} style={saved?okState:undefined} onClick={handleSave}>
            {saved?t.saveOK:t.save}
          </Button>
        </div>
      </div>
      <div style={{overflowY:"auto"}}>{body}</div>
    </div>
  );
}
