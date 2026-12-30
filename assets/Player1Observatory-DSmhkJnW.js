import{u as ee,r as y,ay as se,az as re,aA as oe,aB as ae,D as c,j as e,aC as ie,aD as M,aE as F,aF as k,aG as le,aH as G,aO as z,aJ as W,aP as te,aQ as ne,aN as B}from"./index-YhDo5BTa.js";import{S as de}from"./SyncFinaleButton-CT1-1DM8.js";import{C as Y,a as H,T as R}from"./TaskTimerBar-B_sxXJ9e.js";import{L as ce}from"./lock-BpKbzolv.js";import{D as be}from"./delete-CIYRbVXu.js";import{L as xe}from"./lock-open-B-Bul5qH.js";const fe=["A","B","C","D","E"],pe=["1","2","3","4","5"],d=72,p=34;function b(r){return p+r*d+d/2}function $(r,h){const n=(h*90-90)*Math.PI/180;return{x:160+r*Math.cos(n),y:160+r*Math.sin(n)}}const ge=`
.obs-stage .obs-starfield-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.72;
  background-image:
    radial-gradient(1.5px 1.5px at 8% 14%, rgba(253, 230, 138, 0.75), transparent),
    radial-gradient(1.5px 1.5px at 22% 76%, rgba(165, 180, 252, 0.65), transparent),
    radial-gradient(2px 2px at 41% 19%, rgba(254, 240, 138, 0.8), transparent),
    radial-gradient(1.5px 1.5px at 67% 32%, rgba(125, 211, 252, 0.7), transparent),
    radial-gradient(2px 2px at 84% 12%, rgba(253, 224, 71, 0.75), transparent),
    radial-gradient(1.5px 1.5px at 91% 68%, rgba(196, 181, 253, 0.65), transparent),
    radial-gradient(1.5px 1.5px at 54% 84%, rgba(253, 230, 138, 0.55), transparent),
    radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.08) 0 210px, transparent 211px),
    radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.05) 0 380px, transparent 381px);
}

.obs-stage .obs-body {
  flex: 1;
  padding: 10px 14px 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  min-height: 0;
}

.obs-stage .obs-info-bar {
  font-family: var(--font-mono);
  font-size: 11px;
  color: #e0e7ff;
  background: rgba(9, 11, 29, 0.82);
  border: 1px solid rgba(129, 140, 248, 0.4);
  border-radius: 5px;
  padding: 6px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.obs-stage .obs-info-bar.is-amber {
  border-color: rgba(245, 158, 11, 0.55);
  color: #fde68a;
}

.obs-stage .obs-info-bar.is-cyan {
  border-color: rgba(34, 211, 238, 0.55);
  color: #a5f3fc;
}

.obs-stage .obs-info-bar.is-ok {
  border-color: #22c55e;
  background: rgba(20, 83, 45, 0.32);
  color: #86efac;
}

.obs-stage .obs-info-bar.is-err {
  border-color: #ef4444;
  background: rgba(127, 29, 29, 0.36);
  color: #fca5a5;
}

.obs-stage .obs-svg-frame {
  background: radial-gradient(circle at 50% 45%, #121536 0%, #07091b 100%);
  border: 1.5px solid rgba(99, 102, 241, 0.45);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}

.obs-stage .obs-lore-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.obs-stage .obs-lore-card {
  background: rgba(8, 10, 26, 0.85);
  border: 1.5px solid rgba(129, 140, 248, 0.38);
  border-radius: 7px;
  padding: 9px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;
}

.obs-stage .obs-lore-card.amber-clue {
  border-color: rgba(245, 158, 11, 0.65);
}

.obs-stage .obs-lore-card.cyan-clue {
  border-color: rgba(34, 211, 238, 0.65);
}

.obs-stage .obs-lore-card small {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: #94a3b8;
}

.obs-stage .obs-lore-card strong {
  font-family: var(--font-display);
  font-size: 13.5px;
  color: #fef3c7;
  letter-spacing: 0.04em;
}

.obs-stage .obs-prism-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.obs-stage .obs-prism-card {
  background: rgba(8, 10, 26, 0.84);
  border: 1.5px solid rgba(99, 102, 241, 0.45);
  border-radius: 8px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.obs-stage .obs-prism-card.is-match {
  border-color: #22c55e;
  box-shadow: 0 0 14px rgba(34, 197, 94, 0.28);
}

.obs-stage .obs-ch-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-display);
  font-size: 13px;
  color: #e0e7ff;
}

.obs-stage .obs-target-tag {
  font-family: var(--font-mono);
  font-size: 10.5px;
  padding: 4px 6px;
  border-radius: 4px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.3);
  color: #cbd5e1;
  text-align: center;
}

.obs-stage .obs-sw-btn {
  width: 100%;
  padding: 8px 6px;
  border-radius: 6px;
  border: 1.5px solid rgba(148, 163, 184, 0.35);
  background: #0f172a;
  color: #94a3b8;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.14s ease;
}

.obs-stage .obs-sw-btn:hover:not(:disabled) {
  filter: brightness(1.15);
}

.obs-stage .obs-sw-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.obs-stage .obs-sw-btn.is-red {
  background: rgba(239, 68, 68, 0.28);
  border-color: #ef4444;
  color: #fecaca;
  box-shadow: 0 0 12px rgba(239, 68, 68, 0.35);
}

.obs-stage .obs-sw-btn.is-green {
  background: rgba(34, 197, 94, 0.28);
  border-color: #22c55e;
  color: #bbf7d0;
  box-shadow: 0 0 12px rgba(34, 197, 94, 0.35);
}

.obs-stage .obs-sw-btn.is-blue {
  background: rgba(59, 130, 246, 0.3);
  border-color: #3b82f6;
  color: #bfdbfe;
  box-shadow: 0 0 12px rgba(59, 130, 246, 0.38);
}

.obs-stage .obs-sw-btn.is-high {
  background: rgba(245, 158, 11, 0.28);
  border-color: #fbbf24;
  color: #fef3c7;
  box-shadow: 0 0 12px rgba(251, 191, 36, 0.35);
}

.obs-stage .obs-readonly-row {
  display: flex;
  gap: 6px;
}

.obs-stage .obs-ro-pill {
  flex: 1;
  font-family: var(--font-mono);
  font-size: 10px;
  text-align: center;
  padding: 4px 2px;
  border-radius: 4px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px dashed rgba(148, 163, 184, 0.32);
  color: #64748b;
}

.obs-stage .obs-ro-pill.is-lit {
  color: #f8fafc;
  border-style: solid;
  border-color: #a5b4fc;
  background: rgba(79, 70, 229, 0.3);
}

.obs-stage .obs-brass-btn {
  background: linear-gradient(180deg, #b45309 0%, #78350f 100%);
  border: 1.5px solid #fbbf24;
  border-radius: 7px;
  color: #fef3c7;
  font-family: var(--font-display);
  font-size: 13px;
  letter-spacing: 0.05em;
  padding: 9px 12px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transition: transform 0.1s ease, filter 0.15s ease;
}

.obs-stage .obs-brass-btn:hover:not(:disabled) {
  filter: brightness(1.12);
}

.obs-stage .obs-brass-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.obs-stage .obs-brass-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.obs-stage .obs-brass-btn.is-cyan {
  background: linear-gradient(180deg, #0e7490 0%, #164e63 100%);
  border-color: #22d3ee;
  color: #ecfeff;
}

.obs-stage .obs-brass-btn small {
  font-family: var(--font-mono);
  font-size: 10.5px;
  opacity: 0.9;
}

.obs-stage .obs-dial-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.obs-stage .obs-dial-val {
  min-width: 78px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 26px;
  font-weight: 700;
  color: #fde047;
  background: #07091b;
  border: 1.5px solid #4f46e5;
  border-radius: 6px;
  padding: 5px 8px;
}

.obs-stage .obs-dial-val.is-ok {
  border-color: #22c55e;
  color: #4ade80;
  box-shadow: 0 0 12px rgba(34, 197, 94, 0.35);
}

.obs-stage .obs-catalog-row {
  display: grid;
  grid-template-columns: 74px 1fr 64px;
  align-items: center;
  gap: 10px;
  background: rgba(8, 10, 26, 0.85);
  border: 1px solid rgba(129, 140, 248, 0.35);
  border-radius: 6px;
  padding: 8px 12px;
  font-family: var(--font-mono);
  font-size: 12px;
}

.obs-stage .obs-plaque-reveal {
  flex: 1;
  background: radial-gradient(circle at 50% 40%, #1e1b4b 0%, #090b1d 100%);
  border: 2px solid #fbbf24;
  border-radius: 10px;
  padding: 18px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
}

.obs-stage .obs-plaque-word {
  font-family: var(--font-mono);
  font-size: 38px;
  font-weight: 700;
  letter-spacing: 0.28em;
  color: #fde047;
  padding: 8px 20px 8px 26px;
  background: rgba(7, 9, 27, 0.9);
  border: 1.5px solid #f59e0b;
  border-radius: 8px;
  text-shadow: 0 0 18px rgba(251, 191, 36, 0.55);
}

/* Fallback / polished styling for SyncFinaleButton inside Observatory stage */
.obs-stage .surface-panel {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #181a3d 0%, #10122c 100%);
  border: 1.5px solid #4f46e5;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 12px 26px rgba(0, 0, 0, 0.6);
}

.obs-stage .surface-panel.is-unlocked {
  border-color: #fbbf24;
  box-shadow: 0 0 24px rgba(251, 191, 36, 0.35);
}

.obs-stage .surface-body {
  flex: 1;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
}

.obs-stage .surface-locked {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-family: var(--font-display);
  color: #a5b4fc;
}

.obs-stage .surface-locked strong {
  font-size: 16px;
  letter-spacing: 0.08em;
}

.obs-stage .surface-locked span {
  font-family: var(--font-mono);
  font-size: 12px;
  color: #94a3b8;
}

.obs-stage .surface-trigger-btn {
  width: 176px;
  height: 108px;
  border-radius: 14px;
  border: 2.5px solid #fbbf24;
  background: radial-gradient(circle at 50% 30%, #f59e0b 0%, #b45309 65%, #78350f 100%);
  color: #fffbeb;
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.08em;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  box-shadow: 0 6px 0 #451a03, 0 0 24px rgba(245, 158, 11, 0.55);
  transition: transform 0.1s ease, box-shadow 0.15s ease;
}

.obs-stage .surface-trigger-btn:active {
  transform: translateY(3px);
}

.obs-stage .surface-trigger-btn.is-pressed,
.obs-stage .surface-trigger-btn.partner-ready {
  border-color: #4ade80;
  background: radial-gradient(circle at 50% 30%, #22c55e 0%, #15803d 70%, #14532d 100%);
  box-shadow: 0 6px 0 #052e16, 0 0 30px rgba(74, 222, 128, 0.75);
}

.obs-stage .surface-trigger-btn small {
  font-size: 13px;
  letter-spacing: 0.12em;
}

.obs-stage .surface-status-txt {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: #fde68a;
}

.obs-stage .obs-atbash-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}

.obs-stage .obs-atbash-cell {
  background: rgba(7, 9, 27, 0.85);
  border: 1px solid rgba(129, 140, 248, 0.35);
  border-radius: 4px;
  padding: 4px 2px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: #e0e7ff;
}

.obs-stage .obs-atbash-cell strong {
  color: #fde047;
}
`,Ae=({state:r,isSolo:h,dispatch:n})=>{const{lang:A,t:o}=ee(),[g,u]=y.useState(0),[U,N]=y.useState(!1);y.useEffect(()=>{if(!r.catalogSafeErrorAt){N(!1);return}N(!0);const s=window.setTimeout(()=>N(!1),1500);return()=>window.clearTimeout(s)},[r.catalogSafeErrorAt]);const m=y.useMemo(()=>se(r.mirrors),[r.mirrors]),S=re(r),j=oe(r),_=ae(r),K=r.constellationEdges.filter(Boolean).length,v=m.points.map((s,a)=>`${a===0?"M":"L"} ${b(s.x)} ${b(s.y)}`).join(" "),V=[{id:0,label:o("1. LASER & STERNE","1. LASER & STARS"),badge:r.sys1LaserSolved&&r.sys3ConstellationSolved?"✓":""},{id:1,label:o("2. PRISMA & KUPPEL","2. PRISM & DOME"),badge:r.sys2PrismSolved&&j?"✓":""},{id:2,label:o("3. ORRERY & KATALOG","3. ORRERY & CATALOG"),badge:r.sys4OrrerySolved&&r.sys5SafeSolved?"✓":""}],Z=s=>{r.sys1LaserSolved||M[s].owner!=="p1"||(c.playDialTick(),n({type:"TOGGLE_MIRROR",index:s,by:"p1"}))},L=(s,a)=>{r.sys2PrismSolved||(c.playSwitch(!r.prisms[s][a]),n({type:"TOGGLE_PRISM_CHANNEL",chamber:s,channel:a,by:"p1"}))},X=s=>{r.sys3ConstellationSolved||F[s].owner==="p1"&&(c.playSwitch(!r.constellationEdges[s]),n({type:"TOGGLE_CONSTELLATION_EDGE",index:s,by:"p1"}))},T=s=>{r.sys4OrrerySolved||(c.playDialTick(),n({type:"PULL_ORRERY_LEVER",lever:s,by:"p1"}))},q=y.useCallback(()=>{c.playError(),n({type:"TIMEOUT_OBS_SYS",sys:1})},[n]),J=y.useCallback(()=>{c.playError(),n({type:"TIMEOUT_OBS_SYS",sys:2})},[n]),Q=y.useCallback(()=>{c.playError(),n({type:"TIMEOUT_OBS_SYS",sys:4})},[n]),O=(r.domeAzimuth-90)*Math.PI/180,I=72+52*Math.cos(O),C=72+52*Math.sin(O),P=122-r.domeElevation/90*96;return e.jsxs("div",{className:"console-stage abyss-stage theme-sternwarte obs-stage",children:[e.jsx("style",{children:ge}),e.jsx("div",{className:"obs-starfield-bg"}),e.jsxs("div",{className:"abyss-wall-nav",children:[e.jsx("button",{type:"button",className:"wall-arrow-btn",disabled:g===0,onClick:()=>u(s=>Math.max(0,s-1)),"aria-label":o("Wand links","Wall left"),children:e.jsx(Y,{size:18})}),e.jsx("div",{className:"wall-tabs abyss-wall-tabs",children:V.map(s=>e.jsxs("button",{type:"button",className:`wall-tab ${g===s.id?"is-active":""}`,onClick:()=>u(s.id),children:[e.jsx("span",{children:s.label}),s.badge&&e.jsx("em",{className:"tab-done",children:s.badge})]},s.id))}),e.jsx("button",{type:"button",className:"wall-arrow-btn",disabled:g===2,onClick:()=>u(s=>Math.min(2,s+1)),"aria-label":o("Wand rechts","Wall right"),children:e.jsx(H,{size:18})})]}),g>0&&e.jsx("button",{type:"button",className:"edge-turn-btn left",onClick:()=>u(s=>s-1),title:o("Nach links drehen","Turn left"),children:e.jsx(Y,{size:26})}),g<2&&e.jsx("button",{type:"button",className:"edge-turn-btn right",onClick:()=>u(s=>s+1),title:o("Nach rechts drehen","Turn right"),children:e.jsx(H,{size:26})}),g===0&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"abyss-panel",style:{left:52,top:58,width:576,height:644},children:[e.jsxs("div",{className:"abyss-title-bar",children:[e.jsx("span",{children:o("SYS 1 · LICHTSTRAHL-SPIEGEL-LABYRINTH","SYS 1 · LASER & MIRROR LABYRINTH")}),e.jsxs("span",{style:{display:"flex",alignItems:"center",gap:8},children:[e.jsxs("span",{className:"abyss-pill",children:[o("SENSOREN","SENSORS")," ",m.hitSensors.length,"/4"]}),e.jsx("span",{className:`mini-led ${r.sys1LaserSolved?"led-green":"led-amber"}`})]})]}),e.jsxs("div",{className:"obs-body",children:[e.jsx("div",{className:"obs-info-bar is-amber",children:e.jsx("span",{children:o("KUPPEL (DU): Drehe deine 3 BERNSTEIN-Spiegel (M1, M3, M5 · / → \\ → ·). Archiv dreht CYAN.","DOME (YOU): Rotate your 3 AMBER mirrors (M1, M3, M5 · / → \\ → ·). Archive rotates CYAN.")})}),e.jsx(R,{startedAt:r.sys1TimerStartedAt,durationSec:35,isSolo:h,solved:r.sys1LaserSolved,timedOutAt:r.sys1TimedOutAt,onTimeout:q}),e.jsx("div",{className:"obs-svg-frame",style:{flex:1,minHeight:0},children:e.jsxs("svg",{viewBox:"0 0 420 420",style:{width:"100%",height:"100%",maxWidth:432,maxHeight:432},children:[e.jsx("defs",{children:e.jsxs("filter",{id:"p1-laser-glow",x:"-30%",y:"-30%",width:"160%",height:"160%",children:[e.jsx("feGaussianBlur",{stdDeviation:"4.5",result:"blur"}),e.jsxs("feMerge",{children:[e.jsx("feMergeNode",{in:"blur"}),e.jsx("feMergeNode",{in:"SourceGraphic"})]})]})}),fe.map((s,a)=>e.jsx("text",{x:b(a),y:21,textAnchor:"middle",fill:"#a5b4fc",fontSize:"12",fontFamily:"monospace",fontWeight:"700",children:s},s)),pe.map((s,a)=>e.jsx("text",{x:17,y:b(a)+4,textAnchor:"middle",fill:"#a5b4fc",fontSize:"12",fontFamily:"monospace",fontWeight:"700",children:s},s)),Array.from({length:5}).map((s,a)=>Array.from({length:5}).map((i,l)=>e.jsx("rect",{x:p+l*d+2,y:p+a*d+2,width:d-4,height:d-4,rx:7,fill:"rgba(16, 20, 48, 0.85)",stroke:"rgba(99, 102, 241, 0.35)",strokeWidth:1.2},`${l}-${a}`))),e.jsxs("g",{children:[e.jsx("rect",{x:2,y:b(0)-11,width:28,height:22,rx:4,fill:"#b45309",stroke:"#fbbf24",strokeWidth:1.5}),e.jsx("polygon",{points:`30,${b(0)-6} 39,${b(0)} 30,${b(0)+6}`,fill:"#fde047"})]}),e.jsx("path",{d:v,fill:"none",stroke:"rgba(251, 191, 36, 0.35)",strokeWidth:11,strokeLinecap:"round",strokeLinejoin:"round",filter:"url(#p1-laser-glow)"}),e.jsx("path",{d:v,fill:"none",stroke:"#facc15",strokeWidth:4.2,strokeLinecap:"round",strokeLinejoin:"round"}),e.jsx("path",{d:v,fill:"none",stroke:"#fefce8",strokeWidth:1.6,strokeLinecap:"round",strokeLinejoin:"round"}),ie.filter(s=>s.visibleTo==="p1").map(s=>{const a=b(s.x),i=b(s.y),l=m.hitSensors.includes(s.index);return e.jsxs("g",{children:[e.jsx("circle",{cx:a,cy:i,r:l?22:18,fill:l?"rgba(34, 197, 94, 0.25)":"rgba(245, 158, 11, 0.14)",stroke:l?"#4ade80":"#fbbf24",strokeWidth:2,strokeDasharray:l?void 0:"4 3"}),e.jsx("polygon",{points:`${a},${i-11} ${a+11},${i} ${a},${i+11} ${a-11},${i}`,fill:l?"#4ade80":"#f59e0b",stroke:"#fff",strokeWidth:1.2}),e.jsx("text",{x:a,y:i+27,textAnchor:"middle",fill:l?"#86efac":"#fde68a",fontSize:"10",fontFamily:"monospace",fontWeight:"700",children:s.id})]},s.id)}),(()=>{const s=b(B.x),a=b(B.y),i=m.goalHit;return e.jsxs("g",{children:[e.jsx("circle",{cx:s,cy:a,r:i?27:22,fill:i?"rgba(74, 222, 128, 0.28)":"rgba(129, 140, 248, 0.2)",stroke:i?"#4ade80":"#a5b4fc",strokeWidth:2.2}),e.jsx("polygon",{points:`${s},${a-16} ${s+14},${a+11} ${s-14},${a+11}`,fill:i?"#fde047":"#312e81",stroke:i?"#4ade80":"#e0e7ff",strokeWidth:2}),e.jsx("text",{x:s,y:a+29,textAnchor:"middle",fill:i?"#86efac":"#e0e7ff",fontSize:"9.5",fontFamily:"monospace",fontWeight:"700",children:o("ZIEL","GOAL")})]})})(),M.map(s=>{const a=b(s.x),i=b(s.y),l=r.mirrors[s.index],t=s.owner==="p1",x=l==="off",f=a-20,E=l==="/"?i+20:i-20,w=a+20,D=l==="/"?i-20:i+20;return e.jsxs("g",{onClick:()=>t&&Z(s.index),style:{cursor:t&&!r.sys1LaserSolved?"pointer":"default"},children:[e.jsx("rect",{x:p+s.x*d+4,y:p+s.y*d+4,width:d-8,height:d-8,rx:6,fill:t?x?"rgba(245, 158, 11, 0.06)":"rgba(245, 158, 11, 0.14)":x?"rgba(34, 211, 238, 0.04)":"rgba(34, 211, 238, 0.08)",stroke:t?x?"rgba(245, 158, 11, 0.65)":"#f59e0b":"rgba(34, 211, 238, 0.55)",strokeWidth:t?2:1.2,strokeDasharray:t?void 0:"4 3"}),x?e.jsxs(e.Fragment,{children:[e.jsx("line",{x1:a-18,y1:i,x2:a+18,y2:i,stroke:"rgba(100, 116, 139, 0.65)",strokeWidth:5,strokeLinecap:"round"}),e.jsx("line",{x1:a-15,y1:i,x2:a+15,y2:i,stroke:"#94a3b8",strokeWidth:1.4,strokeDasharray:"3 3",strokeLinecap:"round"}),e.jsx("circle",{cx:a,cy:i,r:4,fill:"#1e293b",stroke:t?"#f59e0b":"#22d3ee",strokeWidth:1.2})]}):e.jsxs(e.Fragment,{children:[e.jsx("line",{x1:f,y1:E,x2:w,y2:D,stroke:t?"#fbbf24":"#22d3ee",strokeWidth:7,strokeLinecap:"round"}),e.jsx("line",{x1:f,y1:E,x2:w,y2:D,stroke:"#ffffff",strokeWidth:2,strokeLinecap:"round"})]}),e.jsx("text",{x:p+s.x*d+10,y:p+s.y*d+17,fill:t?"#fde68a":"#67e8f9",fontSize:"10",fontFamily:"monospace",fontWeight:"700",children:s.id}),e.jsx("text",{x:p+s.x*d+d-10,y:p+s.y*d+d-9,textAnchor:"end",fill:x?"#94a3b8":t?"#fbbf24":"#67e8f9",fontSize:"11",fontFamily:"monospace",fontWeight:"700",children:x?"·":l})]},s.id)})]})}),e.jsx("div",{className:`obs-info-bar ${r.sys1LaserSolved?"is-ok":""}`,children:e.jsx("span",{children:r.sys1LaserSolved?o("✓ HAUPT-PRISMA EMPFÄNGT VOLLEN STRAHL — SYSTEM 1 GELÖST!","✓ MAIN PRISM LOCKED ON BEAM — SYSTEM 1 SOLVED!"):o(`Deine Sensoren: S1 (B1) & S3 (A4) · Partner hat S2 & S4 · Ziel: ${m.goalHit?"TREFFER":"OFFEN"}`,`Your sensors: S1 (B1) & S3 (A4) · Partner sees S2 & S4 · Goal: ${m.goalHit?"HIT":"OPEN"}`)})})]})]}),e.jsxs("div",{className:"abyss-panel",style:{left:642,top:58,width:586,height:644},children:[e.jsxs("div",{className:"abyss-title-bar",children:[e.jsx("span",{children:o("SYS 3 · STERNBILD-NETZ (DRACO)","SYS 3 · CONSTELLATION CANVAS (DRACO)")}),e.jsxs("span",{style:{display:"flex",alignItems:"center",gap:8},children:[e.jsxs("span",{className:"abyss-pill",children:[K,"/6"]}),e.jsx("span",{className:`mini-led ${r.sys3ConstellationSolved?"led-green":"led-amber"}`})]})]}),e.jsxs("div",{className:"obs-body",children:[e.jsx("div",{className:"obs-info-bar is-amber",children:e.jsx("span",{children:o("Klicke BERNSTEIN-Pfade auf dem Sternenhimmel · Du siehst Namen der ungeraden Sterne.","Click AMBER links on the starfield · You see odd star names.")})}),e.jsx("div",{className:"obs-svg-frame",style:{height:288},children:e.jsxs("svg",{viewBox:"0 0 520 260",style:{width:"100%",height:"100%"},children:[e.jsx("defs",{children:e.jsxs("radialGradient",{id:"p1-sky-grad",cx:"50%",cy:"45%",r:"65%",children:[e.jsx("stop",{offset:"0%",stopColor:"#161b47"}),e.jsx("stop",{offset:"100%",stopColor:"#050716"})]})}),e.jsx("rect",{width:"520",height:"260",fill:"url(#p1-sky-grad)"}),e.jsx("circle",{cx:"260",cy:"130",r:"115",fill:"none",stroke:"rgba(129,140,248,0.12)",strokeDasharray:"3 5"}),e.jsx("circle",{cx:"260",cy:"130",r:"68",fill:"none",stroke:"rgba(251,191,36,0.09)"}),F.map(s=>{const a=k[s.from],i=k[s.to],l=r.constellationEdges[s.index],t=s.owner==="p1",x=t?"#fbbf24":"#22d3ee",f=t?"rgba(251, 191, 36, 0.52)":"rgba(56, 189, 248, 0.25)";return e.jsxs("g",{onClick:()=>t&&X(s.index),style:{cursor:t&&!r.sys3ConstellationSolved?"pointer":"default"},children:[t&&e.jsx("line",{x1:a.x,y1:a.y,x2:i.x,y2:i.y,stroke:"transparent",strokeWidth:22}),l&&e.jsx("line",{x1:a.x,y1:a.y,x2:i.x,y2:i.y,stroke:x,strokeWidth:8,strokeOpacity:.32,strokeLinecap:"round"}),e.jsx("line",{x1:a.x,y1:a.y,x2:i.x,y2:i.y,stroke:l?x:f,strokeWidth:l?3.2:t?2:1.4,strokeDasharray:l?void 0:"6 5",strokeLinecap:"round"})]},s.index)}),k.map(s=>{const a=s.namedOn==="p1";return e.jsxs("g",{children:[e.jsx("circle",{cx:s.x,cy:s.y,r:11,fill:"rgba(253, 224, 71, 0.14)"}),e.jsx("circle",{cx:s.x,cy:s.y,r:5.2,fill:a?"#fde047":"#cbd5e1",stroke:"#fff",strokeWidth:1.2}),e.jsx("text",{x:s.x,y:s.y-14,textAnchor:"middle",fill:a?"#fde68a":"#94a3b8",fontSize:"10.5",fontFamily:"monospace",fontWeight:"700",children:a?`${s.id} · ${s.name}`:s.id})]},s.id)})]})}),e.jsxs("div",{style:{background:"rgba(10, 12, 32, 0.85)",border:"1px solid rgba(34, 211, 238, 0.45)",borderRadius:8,padding:"10px 12px",display:"flex",flexDirection:"column",gap:8},children:[e.jsx("div",{style:{fontFamily:"var(--font-display)",fontSize:13,color:"#67e8f9",letterSpacing:"0.07em"},children:o("STERNEN-KODEX · CYAN-PFADE FÜR ARCHIV (S2)","STAR-LORE SCROLL · CYAN LINKS FOR ARCHIVE (P2)")}),e.jsxs("div",{className:"obs-lore-grid",children:[e.jsxs("div",{className:"obs-lore-card cyan-clue",children:[e.jsx("small",{children:o("CYAN-PFAD 1","CYAN LINK 1")}),e.jsx("strong",{children:"VEGA ↔ ALTAIR"})]}),e.jsxs("div",{className:"obs-lore-card cyan-clue",children:[e.jsx("small",{children:o("CYAN-PFAD 2","CYAN LINK 2")}),e.jsx("strong",{children:"DENEB ↔ POLARIS"})]}),e.jsxs("div",{className:"obs-lore-card cyan-clue",children:[e.jsx("small",{children:o("CYAN-PFAD 3","CYAN LINK 3")}),e.jsx("strong",{children:"RIGEL ↔ SIRIUS"})]})]}),e.jsx("div",{style:{fontFamily:"var(--font-mono)",fontSize:11,color:"#cbd5e1",lineHeight:1.4},children:o("Archiv (S2) hat die 3 BERNSTEIN-Paare für dich & kennt die geraden Sternnamen. Alle übrigen Nebenlinien müssen dunkel bleiben!","Archive (P2) holds the 3 AMBER pairs for you & knows the even star names. Keep all decoy links off!")})]}),e.jsx("div",{className:`obs-info-bar ${r.sys3ConstellationSolved?"is-ok":""}`,children:e.jsx("span",{children:r.sys3ConstellationSolved?o("✓ STERNBILD DRACO VOLLSTÄNDIG VERBUNDEN!","✓ DRACO CONSTELLATION LOCKED IN!"):o("Aktiviere exakt 3 Bernstein- + 3 Cyan-Linien.","Activate exactly 3 Amber + 3 Cyan star links.")})})]})]})]}),g===1&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"abyss-panel",style:{left:52,top:58,width:700,height:644},children:[e.jsxs("div",{className:"abyss-title-bar",children:[e.jsx("span",{children:o("SYS 2 · RGB-SPEKTRAL-PRISMA (ROT & BLAU)","SYS 2 · RGB SPECTRAL PRISM (RED & BLUE)")}),e.jsx("span",{className:`mini-led ${r.sys2PrismSolved?"led-green":"led-amber"}`})]}),e.jsxs("div",{className:"obs-body",children:[e.jsx("div",{className:"obs-info-bar is-amber",children:e.jsx("span",{children:o("DU steuerst ROT & BLAU + siehst Ziel-Intensitäten · ARCHIV (S2) steuert GRÜN & Intensität + sieht Zielfarben.","YOU toggle RED & BLUE + see target intensities · ARCHIVE (P2) toggles GREEN & Intensity + sees target colors.")})}),e.jsx(R,{startedAt:r.sys2TimerStartedAt,durationSec:35,isSolo:h,solved:r.sys2PrismSolved,timedOutAt:r.sys2TimedOutAt,onTimeout:J}),e.jsx("div",{className:"obs-svg-frame",style:{height:160},children:e.jsxs("svg",{viewBox:"0 0 660 174",style:{width:"100%",height:"100%"},children:[e.jsx("line",{x1:"12",y1:"87",x2:"104",y2:"87",stroke:"#fef9c3",strokeWidth:"4"}),e.jsx("line",{x1:"12",y1:"87",x2:"104",y2:"87",stroke:"rgba(254,240,138,0.3)",strokeWidth:"12"}),e.jsx("polygon",{points:"128,36 174,136 82,136",fill:"rgba(165, 180, 252, 0.16)",stroke:"#a5b4fc",strokeWidth:"2.5"}),r.prisms.map((s,a)=>{const i=le(s),l=278+a*148,t=82,x=66+a*20,f=G[a],E=s.r===f.r&&s.g===f.g&&s.b===f.b&&s.high===f.high;return e.jsxs("g",{children:[e.jsx("line",{x1:"154",y1:x,x2:l-38,y2:t,stroke:i.hex,strokeWidth:s.high?5:2.5,strokeOpacity:s.r||s.g||s.b?.85:.25}),e.jsx("circle",{cx:l,cy:t,r:s.high?46:36,fill:i.glow,fillOpacity:s.high?.42:.16}),e.jsx("circle",{cx:l,cy:t,r:30,fill:i.hex,stroke:E?"#4ade80":s.high?"#fde047":"#94a3b8",strokeWidth:s.high?3:1.5}),e.jsx("text",{x:l,y:t-3,textAnchor:"middle",fill:i.hex==="#1e293b"?"#94a3b8":"#090b1d",fontSize:"10",fontFamily:"monospace",fontWeight:"700",children:A==="en"?i.labelEn:i.labelDe}),e.jsx("text",{x:l,y:t+12,textAnchor:"middle",fill:i.hex==="#1e293b"?"#cbd5e1":"#0f172a",fontSize:"9.5",fontFamily:"monospace",fontWeight:"700",children:s.high?o("HOCH","HIGH"):o("NIEDRIG","LOW")}),e.jsx("text",{x:l,y:144,textAnchor:"middle",fill:"#fde68a",fontSize:"10.5",fontFamily:"monospace",fontWeight:"700",children:o(`KAMMER ${a+1}`,`CHAMBER ${a+1}`)}),e.jsxs("text",{x:l,y:161,textAnchor:"middle",fill:"#a5b4fc",fontSize:"10",fontFamily:"monospace",children:[o("ZIEL-INT:","TARGET INT:")," ",f.high?o("HOCH","HIGH"):o("NIEDRIG","LOW")]})]},a)})]})}),e.jsx("div",{className:"obs-prism-grid",style:{flex:1},children:r.prisms.map((s,a)=>{const i=G[a],l=s.r===i.r&&s.g===i.g&&s.b===i.b&&s.high===i.high;return e.jsxs("div",{className:`obs-prism-card ${l?"is-match":""}`,children:[e.jsxs("div",{className:"obs-ch-head",children:[e.jsx("span",{children:o(`KAMMER ${a+1}`,`CHAMBER ${a+1}`)}),e.jsx("span",{className:`mini-led ${l?"led-green":"led-amber"}`})]}),e.jsxs("div",{className:"obs-target-tag",children:[o("INTENSITÄTS-ZIEL:","INTENSITY TARGET:")," ",e.jsx("strong",{style:{color:"#fde047"},children:i.high?o("HOCH","HIGH"):o("NIEDRIG","LOW")})]}),e.jsxs("button",{type:"button",className:`obs-sw-btn ${s.r?"is-red":""}`,disabled:r.sys2PrismSolved,onClick:()=>L(a,"r"),children:[e.jsx("span",{children:o("ROT (R)","RED (R)")}),e.jsx("span",{children:s.r?"ON":"OFF"})]}),e.jsxs("button",{type:"button",className:`obs-sw-btn ${s.b?"is-blue":""}`,disabled:r.sys2PrismSolved,onClick:()=>L(a,"b"),children:[e.jsx("span",{children:o("BLAU (B)","BLUE (B)")}),e.jsx("span",{children:s.b?"ON":"OFF"})]}),e.jsxs("div",{className:"obs-readonly-row",children:[e.jsxs("span",{className:`obs-ro-pill ${s.g?"is-lit":""}`,children:["G: ",s.g?"ON":"OFF"]}),e.jsxs("span",{className:`obs-ro-pill ${s.high?"is-lit":""}`,children:["INT: ",s.high?o("HOCH","HIGH"):o("NIED","LOW")]})]})]},a)})}),e.jsx("div",{className:`obs-info-bar ${r.sys2PrismSolved?"is-ok":""}`,children:e.jsx("span",{children:r.sys2PrismSolved?o("✓ SPEKTRAL-PRISMA IN RESONANZ — SYSTEM 2 GELÖST!","✓ SPECTRAL PRISM LOCKED — SYSTEM 2 SOLVED!"):o("ADDITIVES LICHT: R+B = MAGENTA · G+B = CYAN · R+G = GOLDGELB (Frag Archiv nach Zielfarben!)","ADDITIVE LIGHT: R+B = MAGENTA · G+B = CYAN · R+G = YELLOW (Ask Archive for target colors!)")})})]})]}),e.jsxs("div",{className:"abyss-panel",style:{left:766,top:58,width:462,height:368},children:[e.jsxs("div",{className:"abyss-title-bar",children:[e.jsx("span",{children:o("SYS 6 · KUPPEL-AZIMUT (P1)","SYS 6 · DOME AZIMUTH (P1)")}),e.jsx("span",{className:`mini-led ${j?"led-green":S?"led-amber":"led-red"}`})]}),e.jsxs("div",{className:"obs-body",children:[e.jsxs("div",{className:"sys-leds-grid",children:[e.jsx("span",{className:`sys-chip ${r.sys1LaserSolved?"is-ok":""}`,children:"1. Laser"}),e.jsx("span",{className:`sys-chip ${r.sys2PrismSolved?"is-ok":""}`,children:"2. Prisma"}),e.jsx("span",{className:`sys-chip ${r.sys3ConstellationSolved?"is-ok":""}`,children:"3. Draco"}),e.jsx("span",{className:`sys-chip ${r.sys4OrrerySolved?"is-ok":""}`,children:"4. Orrery"}),e.jsx("span",{className:`sys-chip ${r.sys5MirrorSolved?"is-ok":""}`,children:"5. Pendel"})]}),e.jsxs("div",{style:{display:"grid",gridTemplateColumns:"156px 1fr",gap:10,alignItems:"center",flex:1},children:[e.jsx("div",{className:"obs-svg-frame",style:{height:150},children:e.jsxs("svg",{viewBox:"0 0 144 144",style:{width:"100%",height:"100%"},children:[e.jsx("circle",{cx:"72",cy:"72",r:"56",fill:"none",stroke:"rgba(129,140,248,0.45)",strokeWidth:"1.5"}),e.jsx("circle",{cx:"72",cy:"72",r:"32",fill:"none",stroke:"rgba(129,140,248,0.22)",strokeDasharray:"3 3"}),e.jsx("line",{x1:"72",y1:"12",x2:"72",y2:"132",stroke:"rgba(148,163,184,0.2)"}),e.jsx("line",{x1:"12",y1:"72",x2:"132",y2:"72",stroke:"rgba(148,163,184,0.2)"}),e.jsx("line",{x1:"72",y1:"72",x2:I,y2:C,stroke:"#fbbf24",strokeWidth:"3",strokeLinecap:"round"}),e.jsx("circle",{cx:I,cy:C,r:"4.5",fill:"#fde047"}),e.jsx("line",{x1:"20",y1:P,x2:"124",y2:P,stroke:"#22d3ee",strokeWidth:"2",strokeDasharray:"4 3"}),e.jsx("text",{x:"72",y:"13",textAnchor:"middle",fill:"#a5b4fc",fontSize:"9",fontFamily:"monospace",children:"0°"}),e.jsx("text",{x:"134",y:"75",textAnchor:"middle",fill:"#a5b4fc",fontSize:"9",fontFamily:"monospace",children:"90°"}),e.jsx("text",{x:"72",y:"140",textAnchor:"middle",fill:"#a5b4fc",fontSize:"9",fontFamily:"monospace",children:"180°"}),e.jsx("text",{x:"12",y:"75",textAnchor:"middle",fill:"#a5b4fc",fontSize:"9",fontFamily:"monospace",children:"270°"})]})}),e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[e.jsx("div",{style:{textAlign:"center",fontFamily:"var(--font-mono)",fontSize:11,color:"#fde68a"},children:o("DEIN REGLER: AZIMUT (45°-SCHRITTE)","YOUR DIAL: AZIMUTH (45° STEPS)")}),e.jsxs("div",{className:"obs-dial-controls",children:[e.jsx("button",{type:"button",className:"obs-brass-btn",disabled:!S,onClick:()=>{c.playDialTick(),n({type:"STEP_DOME_AZIMUTH",delta:-45,by:"p1"})},children:"-45°"}),e.jsxs("div",{className:`obs-dial-val ${S&&r.domeAzimuth===135?"is-ok":""}`,children:[r.domeAzimuth,"°"]}),e.jsx("button",{type:"button",className:"obs-brass-btn",disabled:!S,onClick:()=>{c.playDialTick(),n({type:"STEP_DOME_AZIMUTH",delta:45,by:"p1"})},children:"+45°"})]}),e.jsx("div",{className:"obs-info-bar is-cyan",style:{justifyContent:"center",textAlign:"center"},children:e.jsx("span",{children:o(`CLUE FÜR ARCHIV (S2): ZENIT = ${z}° (Live: ${r.domeElevation}°)`,`CLUE FOR ARCHIVE (P2): ZENITH = ${z}° (Live: ${r.domeElevation}°)`)})})]})]}),e.jsx("div",{className:`obs-info-bar ${j?"is-ok":""}`,children:e.jsx("span",{children:S?j?o("✓ AZIMUT & ELEVATION EXAKT — KUPPEL-NOTÖFFNUNG FREI!","✓ AZIMUTH & ELEVATION LOCKED — OPEN DOME ARMED!"):o("Frag Archiv nach deinem GRAD-Ziel & gib ZENIT = 45° durch!","Ask Archive for your AZIMUTH target & share ZENITH = 45°!"):o("Erst alle 5 Systeme lösen, um Kuppel-Antrieb zu entsperren.","Solve all 5 systems first to power the Dome drive.")})})]})]}),e.jsx("div",{style:{position:"absolute",left:766,top:438,width:462,height:264,zIndex:8},children:e.jsx(de,{role:"p1",isSolo:h,unlocked:j,solvedCount:_,totalSystems:6,title:o("KUPPEL-NOTÖFFNUNG (SYNC)","DOME EMERGENCY RELEASE (SYNC)"),btnLine1:o("KUPPEL","OPEN"),btnLine2:o("ÖFFNEN","DOME"),finalPressedAt:r.finalPressedAt,onPress:()=>{c.playPowerUp(),n({type:"PRESS_OBS_FINALE",role:"p1",isSolo:h})}})})]}),g===2&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"abyss-panel",style:{left:52,top:58,width:576,height:644},children:[e.jsxs("div",{className:"abyss-title-bar",children:[e.jsx("span",{children:o("SYS 4 · PLANETEN-ORRERY (MERKUR & VENUS)","SYS 4 · 4-PLANET ORRERY (MERCURY & VENUS)")}),e.jsx("span",{className:`mini-led ${r.sys4OrrerySolved?"led-green":"led-amber"}`})]}),e.jsxs("div",{className:"obs-body",children:[e.jsx(R,{startedAt:r.sys4TimerStartedAt,durationSec:40,isSolo:h,solved:r.sys4OrrerySolved,timedOutAt:r.sys4TimedOutAt,onTimeout:Q}),e.jsx("div",{className:"obs-svg-frame",style:{height:296},children:e.jsxs("svg",{viewBox:"0 0 320 320",style:{width:"100%",height:"100%",maxWidth:296},children:[e.jsx("defs",{children:e.jsxs("radialGradient",{id:"p1-sun",cx:"50%",cy:"50%",r:"50%",children:[e.jsx("stop",{offset:"0%",stopColor:"#fef08a"}),e.jsx("stop",{offset:"60%",stopColor:"#f59e0b"}),e.jsx("stop",{offset:"100%",stopColor:"rgba(245,158,11,0)"})]})}),e.jsx("line",{x1:"160",y1:"22",x2:"160",y2:"298",stroke:"rgba(129,140,248,0.2)",strokeDasharray:"3 4"}),e.jsx("line",{x1:"22",y1:"160",x2:"298",y2:"160",stroke:"rgba(129,140,248,0.2)",strokeDasharray:"3 4"}),e.jsx("text",{x:"160",y:"14",textAnchor:"middle",fill:"#fde68a",fontSize:"11",fontFamily:"monospace",fontWeight:"700",children:"0°"}),e.jsx("text",{x:"307",y:"164",textAnchor:"middle",fill:"#fde68a",fontSize:"11",fontFamily:"monospace",fontWeight:"700",children:"90°"}),e.jsx("text",{x:"160",y:"314",textAnchor:"middle",fill:"#fde68a",fontSize:"11",fontFamily:"monospace",fontWeight:"700",children:"180°"}),e.jsx("text",{x:"15",y:"164",textAnchor:"middle",fill:"#fde68a",fontSize:"11",fontFamily:"monospace",fontWeight:"700",children:"270°"}),e.jsx("circle",{cx:"160",cy:"160",r:"24",fill:"url(#p1-sun)"}),e.jsx("circle",{cx:"160",cy:"160",r:"13",fill:"#fef08a"}),W.map(s=>{const a=$(s.orbitR,r.orrery[s.index]),i=$(s.orbitR,s.targetStep),l=s.targetVisibleTo==="p1",t=r.orrery[s.index]===s.targetStep;return e.jsxs("g",{children:[e.jsx("circle",{cx:"160",cy:"160",r:s.orbitR,fill:"none",stroke:s.controlledBy==="p1"?"rgba(251,191,36,0.45)":"rgba(56,189,248,0.35)",strokeWidth:1.5}),l&&e.jsx("circle",{cx:i.x,cy:i.y,r:s.planetR+5,fill:"none",stroke:t?"#4ade80":"#22d3ee",strokeWidth:2,strokeDasharray:"3 2"}),e.jsx("circle",{cx:a.x,cy:a.y,r:s.planetR,fill:s.color,stroke:r.sys4OrrerySolved?"#4ade80":"#fff",strokeWidth:1.5})]},s.index)})]})}),e.jsx("div",{style:{display:"grid",gridTemplateColumns:"repeat(4, 1fr)",gap:6},children:W.map(s=>e.jsxs("div",{style:{background:"#080a1c",border:`1px solid ${s.controlledBy==="p1"?"#f59e0b":"#22d3ee"}`,borderRadius:6,padding:"6px 4px",textAlign:"center",fontFamily:"var(--font-mono)"},children:[e.jsx("div",{style:{fontSize:10,color:s.color},children:A==="en"?s.nameEn:s.nameDe}),e.jsxs("div",{style:{fontSize:16,fontWeight:700,color:"#f8fafc"},children:[r.orrery[s.index]*90,"°"]})]},s.index))}),e.jsxs("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10},children:[e.jsxs("button",{type:"button",className:"obs-brass-btn",disabled:r.sys4OrrerySolved,onClick:()=>T("A"),children:[e.jsx("span",{children:o("HEBEL A ZIEHEN","PULL LEVER A")}),e.jsx("small",{children:o("Merkur +90° & Venus +90°","Mercury +90° & Venus +90°")})]}),e.jsxs("button",{type:"button",className:"obs-brass-btn",disabled:r.sys4OrrerySolved,onClick:()=>T("B"),children:[e.jsx("span",{children:o("HEBEL B ZIEHEN","PULL LEVER B")}),e.jsx("small",{children:o("Nur Venus +90°","Venus +90° only")})]})]}),e.jsx("div",{className:`obs-info-bar ${r.sys4OrrerySolved?"is-ok":"is-cyan"}`,children:e.jsx("span",{children:r.sys4OrrerySolved?o("✓ ALLE 4 PLANETEN IN KONJUNKTION — SYSTEM 4 GELÖST!","✓ ALL 4 PLANETS ALIGNED — SYSTEM 4 SOLVED!"):o("ZIELWINKEL FÜR ARCHIV (S2): Mars = 270° · Jupiter = 0° (Frag S2 nach Merkur & Venus!)","TARGETS FOR ARCHIVE (P2): Mars = 270° · Jupiter = 0° (Ask P2 for Mercury & Venus!)")})})]})]}),e.jsxs("div",{className:"abyss-panel",style:{left:642,top:58,width:586,height:644},children:[e.jsxs("div",{className:"abyss-title-bar",children:[e.jsx("span",{children:o("SYS 5 · STERNENKATALOG & SAFE","SYS 5 · STAR CATALOG & SAFE")}),e.jsxs("span",{style:{display:"flex",alignItems:"center",gap:8},children:[e.jsx("span",{className:"abyss-pill",children:r.sys5MirrorSolved?o("SPIEGEL GELÖST","MIRROR SOLVED"):r.sys5SafeSolved?o("SAFE OFFEN","SAFE OPEN"):o("GESPERRT","LOCKED")}),e.jsx("span",{className:`mini-led ${r.sys5MirrorSolved?"led-green":r.sys5SafeSolved?"led-amber":"led-red"}`})]})]}),e.jsxs("div",{className:"obs-body",children:[e.jsx("div",{className:"obs-info-bar is-amber",children:e.jsx("span",{children:o("Archiv (S2) schlägt 4 Pendel-Gruppen (I–IV). Ordne jede Pulszahl im Katalog einer Ziffer zu!","Archive (P2) rings 4 pendulum groups (I–IV). Match each pulse count in the catalog to a digit!")})}),e.jsx("div",{style:{display:"flex",flexDirection:"column",gap:6},children:te.map(s=>e.jsxs("div",{className:"obs-catalog-row",children:[e.jsxs("span",{style:{color:"#67e8f9",fontWeight:700},children:[s.pulses," ",s.pulses===1?o("Puls","Pulse"):o("Pulse","Pulses")]}),e.jsxs("span",{style:{color:"#e2e8f0"},children:[A==="en"?s.objectEn:s.objectDe," ",e.jsxs("small",{style:{color:"#94a3b8"},children:["(",s.sector,")"]})]}),e.jsx("span",{style:{textAlign:"center",color:"#fde047",fontWeight:700,fontSize:16,background:"rgba(245,158,11,0.16)",border:"1px solid #d97706",borderRadius:4,padding:"2px 0"},children:s.codeDigit})]},s.pulses))}),r.sys5SafeSolved?e.jsxs("div",{className:"obs-plaque-reveal",children:[e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:8,color:"#4ade80",fontFamily:"var(--font-display)",fontSize:15},children:[e.jsx(xe,{size:18}),e.jsx("span",{children:o("KATALOG-TRESOR GEÖFFNET · SPIEGEL-PLAKETTE","CATALOG SAFE OPENED · MIRROR PLAQUE")})]}),e.jsx("div",{className:"obs-plaque-word",children:ne}),e.jsx("p",{style:{fontFamily:"var(--font-mono)",fontSize:12,color:"#e0e7ff",maxWidth:460,lineHeight:1.45},children:r.sys5MirrorSolved?o("✓ Archiv (S2) hat das Spiegelwort entschlüsselt — System 5 gelöst!","✓ Archive (P2) decoded the mirror word — System 5 solved!"):o("Lies diese Gravur („PLNVG“) dem Archiv (S2) vor! S2 spiegelt sie mit der Atbash-Tabelle (A↔Z) ins 5-Buchstaben-Schloss.",'Read this engraving ("PLNVG") to Archive (P2)! P2 mirrors it using the Atbash table (A↔Z) into the 5-letter lock.')})]}):e.jsxs("div",{style:{flex:1,background:"rgba(8, 10, 26, 0.85)",border:"1.5px solid rgba(129, 140, 248, 0.45)",borderRadius:8,padding:"12px 14px",display:"flex",flexDirection:"column",justifyContent:"space-between",gap:10},children:[e.jsxs("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between"},children:[e.jsxs("span",{style:{fontFamily:"var(--font-display)",fontSize:14,color:"#fde68a",display:"flex",alignItems:"center",gap:6},children:[e.jsx(ce,{size:15})," ",o("KATALOG-TRESOR (4 ZIFFERN)","CATALOG SAFE (4 DIGITS)")]}),e.jsx("div",{className:"abyss-slots-row",children:[0,1,2,3].map(s=>e.jsx("div",{className:"abyss-char-slot",style:{width:42,height:38},children:r.catalogSafeInput[s]??"·"},s))})]}),e.jsx("div",{className:"log-numpad-row",children:["1","2","3","4","5","6","7","8","9","0"].map(s=>e.jsx("button",{type:"button",className:"abyss-az-key",style:{width:"100%",height:42},onClick:()=>{c.playTypewriterKey(),n({type:"PRESS_CATALOG_DIGIT",digit:s,by:"p1"})},children:s},s))}),e.jsxs("div",{style:{display:"flex",gap:8},children:[e.jsxs("button",{type:"button",className:"industrial-btn sm-btn",onClick:()=>{c.playTypewriterKey(),n({type:"BACKSPACE_CATALOG",by:"p1"})},children:[e.jsx(be,{size:14})," ",o("ZURÜCK","DEL")]}),e.jsx("button",{type:"button",className:"industrial-btn sm-btn",onClick:()=>{c.playTypewriterKey(),n({type:"CLEAR_CATALOG",by:"p1"})},children:"CLR"}),e.jsx("button",{type:"button",className:"industrial-btn amber-btn sm-btn",style:{flex:1},onClick:()=>{r.catalogSafeInput==="6285"?c.playHeavyUnlock():c.playError(),n({type:"SUBMIT_CATALOG_SAFE",by:"p1"})},children:o("TRESOR ÖFFNEN","UNLOCK SAFE")})]}),U&&e.jsx("div",{className:"obs-info-bar is-err",style:{justifyContent:"center"},children:o("Falscher Katalog-Code! Zählt die 4 Pendel-Gruppen neu.","Wrong catalog code! Recount the 4 pendulum chime groups.")})]})]})]})]})]})};export{ge as OBS_SCOPED_STYLES,Ae as Player1Observatory};
