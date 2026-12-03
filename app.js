(()=>{'use strict';
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
const colors=['#176ea8','#bd6932','#7b54a5','#087d74'];
const state={setup:'auto',mode:'demo',layout:'full',n:1,positions:[],disease:28,g2:[],branches:[],selected:0,phase:[],theta:.10,answers:{}};
const rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)], fmt=(x,d=2)=>Number.isFinite(x)?x.toFixed(d):'−∞';
function node(tag,attrs={},parent){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e}
function tx(parent,x,y,s,attrs={}){const e=node('text',{x,y,fill:'#1c2834','font-size':attrs.size||15,'font-weight':attrs.weight||500,'text-anchor':attrs.anchor||'middle',...attrs},parent);e.textContent=s;return e}
function line(parent,x1,y1,x2,y2,attrs={}){return node('line',{x1,y1,x2,y2,stroke:'#677789','stroke-width':2,...attrs},parent)}
// Rate is the chance of a switch along one sampled chromatid per physical unit.
function rate(x){if(x>=47.5&&x<=52.5)return 0;if(x>=42.5&&x<47.5||x>52.5&&x<=57.5)return .0008;const dist=x<42.5?42.5-x:x-57.5;return .0008+.0272*(1-Math.exp(-dist/10))}
function intervalMu(a,b){let sum=0;const h=.1;for(let x=a;x<b;x+=h){const width=Math.min(h,b-x);sum+=rate(x+width/2)*width}return sum}
function trueTheta(a,b){return (1-Math.exp(-2*intervalMu(a,b)))/2}
function gamete(parent){let origin=Math.random()<.5?0:1,cursor=0;const loci=[state.disease,...state.positions],out=[];for(const locus of loci){for(let x=cursor+.1;x<locus;x+=.2)if(Math.random()<rate(x)*.2)origin=1-origin;out.push(parent[origin]);cursor=locus}return {d:out[0].d,m:state.positions.map((_,i)=>out[i+1].m[i])}}
function allelePair(i,child){return child.m[i].join(',')}
function makeMarkerFields(){const c=$('marker-positions');c.replaceChildren();for(let i=0;i<Number($('marker-count').value);i++){const label=document.createElement('label');label.className='field';label.textContent=`Marker M${i+1} position`;const input=document.createElement('input');input.type='number';input.min=0;input.max=100;input.step=.5;input.value=[34,45,70,88][i];input.id=`marker-pos-${i}`;label.append(input);c.append(label)}}
function positionsFromControls(){const n=Number($('marker-count').value);if(state.setup==='auto'){const disease=rand(10,55);const max=98-disease;const pos=[];const fractions=[.10,.28,.55,.87];for(let i=0;i<n;i++)pos.push(Math.min(98,disease+Math.max(2.5,(max*.83)*fractions[i]+rand(-1.2,1.2))));return {disease,positions:pos}}const disease=Number($('disease-position').value);const positions=Array.from({length:n},(_,i)=>Number($(`marker-pos-${i}`).value));if(!Number.isFinite(disease)||disease<0||disease>85||positions.some((x,i)=>!Number.isFinite(x)||x<=disease||x>100||(i>0&&x<=positions[i-1])))throw Error('Set the disease locus from 0–85 and enter strictly increasing marker positions to its right.');return {disease,positions}}
function makeFamily(){const p=positionsFromControls();state.disease=p.disease;state.positions=p.positions;state.n=p.positions.length;state.phase=state.positions.map(()=>Math.random()<.5?0:1);const founder=[{d:'D',m:state.phase.map((v,i)=>markerAlleles(i)[v])},{d:'d',m:state.phase.map((v,i)=>markerAlleles(i)[1-v])}];const spouse=[{d:'d',m:state.positions.map((_,i)=>markerAlleles(i)[2])},{d:'d',m:state.positions.map((_,i)=>markerAlleles(i)[2])}];const count=Number($('g2-count').value),count3=Number($('g3-count').value);let family;for(let attempt=0;attempt<500;attempt++){family=Array.from({length:count},(_,j)=>{const g=gamete(founder);return {id:`II-${j+1}`,sex:j%2?'M':'F',affected:g.d==='D',m:g.m.map((a,i)=>[a,spouse[0].m[i]]),inherited:g}});if(family.filter(c=>c.affected).length>=2)break}if(family.filter(c=>c.affected).length<2)throw Error('Could not draw two affected branches; please generate again.');const affected=family.map((c,i)=>c.affected?i:-1).filter(i=>i>=0);const targets=[Math.floor(count*.25),Math.floor(count*.75)];const first=affected.reduce((best,i)=>Math.abs(i-targets[0])<Math.abs(best-targets[0])?i:best,affected[0]);const second=affected.filter(i=>i!==first).reduce((best,i)=>Math.abs(i-targets[1])<Math.abs(best-targets[1])?i:best,affected.find(i=>i!==first));const branchIds=[first,second].sort((a,b)=>a-b);state.g2=family;state.branches=branchIds.map((idx,k)=>{const parent=family[idx],parentChrom=[{d:'D',m:parent.m.map((pair,i)=>parent.inherited.m[i])},{d:'d',m:parent.m.map(pair=>pair[1])}];const kids=Array.from({length:count3},(_,j)=>{const g=gamete(parentChrom);return {id:`III-${k+1}.${j+1}`,sex:j%2?'M':'F',affected:g.d==='D',m:g.m.map((a,i)=>[a,markerAlleles(i)[3]]),inherited:g}});return {parentIndex:idx,kids}});state.selected=0;state.answers={}}
function markerAlleles(i){const n=4*i+1;return [String(n),String(n+1),String(n+2),String(n+3)]}
function transmissions(i,phaseChoice=state.phase[i]){const a=markerAlleles(i)[phaseChoice],rows=[];for(const child of state.g2)rows.push({id:child.id,parent:'I-1',d:child.inherited.d,m:child.inherited.m[i],kind:(child.inherited.d==='D')===(child.inherited.m[i]===a)?'P':'R'});for(const b of state.branches){const parent=state.g2[b.parentIndex],assoc=parent.inherited.m[i];for(const child of b.kids)rows.push({id:child.id,parent:parent.id,d:child.inherited.d,m:child.inherited.m[i],kind:(child.inherited.d==='D')===(child.inherited.m[i]===assoc)?'P':'R'})}return rows}
function counts(i){const rows=transmissions(i);return {N:rows.filter(r=>r.kind==='P').length,R:rows.filter(r=>r.kind==='R').length}}
function lod(N,R,t){const n=N+R;if(t===0)return R? -Infinity:N*Math.log10(2);if(t===.5)return 0;return N*Math.log10(2*(1-t))+R*Math.log10(2*t)}
function mle(N,R){return Math.min(.5,R/(N+R))}
function chromosome(){const root=$('chromosome');root.replaceChildren();const x=p=>48+p*8.05;node('title',{},root).textContent='Chromosome with disease locus and marker positions';node('rect',{x:x(0),y:49,width:x(100)-x(0),height:18,rx:9,fill:'#8fa7ba'},root);node('rect',{x:x(42.5),y:47,width:x(5)-x(0),height:22,fill:'#a9a5b8'},root);node('rect',{x:x(47.5),y:44,width:x(5)-x(0),height:28,fill:'#4b546d'},root);node('rect',{x:x(52.5),y:47,width:x(5)-x(0),height:22,fill:'#a9a5b8'},root);tx(root,x(50),38,'CEN',{size:12,weight:800});tx(root,x(45),90,'periCEN',{size:11});tx(root,x(55),90,'periCEN',{size:11});for(const [j,p] of [[-1,state.disease],...state.positions.map((v,i)=>[i,v])]){const c=j<0?'#b63e43':colors[j];line(root,x(p),40,x(p),81,{stroke:c,'stroke-width':3});tx(root,x(p),j%2===0?106:123,j<0?'D':`M${j+1}`,{size:14,weight:800,fill:c})}tx(root,x(0),100,'0',{size:11});tx(root,x(100),100,'100',{size:11})}
function rateChart(){const root=$('rate-chart');root.replaceChildren();node('title',{},root).textContent='Simulated crossover-switch rate, zero in CEN and low in periCEN';const x=p=>48+p*8.05,y=r=>142-r/.03*104;line(root,48,142,853,142);line(root,48,25,48,142);for(const v of [0,.01,.02,.03])tx(root,42,y(v)+4,`${(v*100).toFixed(0)}%`,{size:11,anchor:'end'});for(const p of [0,25,50,75,100])tx(root,x(p),160,String(p),{size:11});tx(root,450,173,'Physical position',{size:12});let d='';for(let p=0;p<=100;p+=.25)d+=`${p===0?'M':'L'}${x(p).toFixed(2)},${y(rate(p)).toFixed(2)} `;node('path',{d,fill:'none',stroke:'#087d74','stroke-width':3},root);for(const p of [state.disease,...state.positions])line(root,x(p),38,x(p),142,{stroke:'#b8c5d0','stroke-dasharray':'3 4','stroke-width':1})}
function person(root,x,y,id,sex,affected,genotype,opts={}){
 const g=node('g',{},root);
 if(sex==='F')node('circle',{cx:x,cy:y,r:17,fill:affected?'#1c2834':'#fff',stroke:'#1c2834','stroke-width':2},g);
 else node('rect',{x:x-17,y:y-17,width:34,height:34,fill:affected?'#1c2834':'#fff',stroke:'#1c2834','stroke-width':2},g);
 if(opts.side){const labelX=x+(opts.side==='left'?-36:36),anchor=opts.side==='left'?'end':'start';tx(g,labelX,y+7,id,{size:24,weight:700,anchor});tx(g,labelX,y+39,genotype,{size:28,weight:700,anchor,fill:'#265b86'})}
 else{const offset=opts.labelOffset||0;tx(g,x,y+49+offset,id,{size:24,weight:700});tx(g,x,y+82+offset,genotype,{size:28,weight:700,fill:'#265b86'})}
 if(opts.branch)tx(g,x+25,y-27,opts.branch,{size:12,weight:700,anchor:'start',fill:'#087d74'});
}
function drawStackedPedigree(root){
 root.setAttribute('viewBox','0 0 1300 1100');root.style.minWidth='0';root.style.maxWidth='950px';root.replaceChildren();
 node('title',{},root).textContent='Three-generation pedigree with two generation III branches shown on separate rows';
 node('desc',{},root).textContent='The selected affected generation II parent is repeated above each generation III branch. The repeated symbol represents the same person, not another individual.';
 const i=state.selected,g2=state.g2,n=g2.length,rows=transmissions(i),byId=new Map(rows.map(r=>[r.id,r]));
 const gen2Span=Math.min(800,(n-1)*100),xs=Array.from({length:n},(_,j)=>650-gen2Span/2+j*gen2Span/(n-1));
 tx(root,35,66,'I',{size:18,weight:800});tx(root,35,215,'II',{size:18,weight:800});
 line(root,620,60,680,60);line(root,650,60,650,125);line(root,xs[0],125,xs[n-1],125);
 for(const x of xs)line(root,x,125,x,178);
 person(root,620,60,'I-1','F',true,`${markerAlleles(i)[0]},${markerAlleles(i)[1]}`,{side:'left'});
 person(root,680,60,'I-2','M',false,`${markerAlleles(i)[2]},${markerAlleles(i)[2]}`,{side:'right'});
 for(const [j,c] of g2.entries()){
  const branchIndex=state.branches.findIndex(b=>b.parentIndex===j);
  person(root,xs[j],195,c.id,c.sex,c.affected,allelePair(i,c),{branch:branchIndex>=0?`branch ${branchIndex+1}`:false});
  if(state.mode==='demo'){
   const kind=byId.get(c.id).kind;
   tx(root,xs[j],j%2?346:321,kind==='P'?'parental':'recombinant',{size:22,weight:700,fill:kind==='P'?'#087d74':'#b63e43'});
  }
 }
 for(let k=0;k<2;k++){
  const b=state.branches[k],parent=g2[b.parentIndex],pairY=k===0?435:795,childY=k===0?535:895;
  const barY=childY-37,childSpan=Math.min(700,(b.kids.length-1)*100),childXs=b.kids.map((_,j)=>650-childSpan/2+j*childSpan/(b.kids.length-1));
  const bandY=k===0?375:735;
  node('rect',{x:180,y:bandY,width:940,height:340,rx:11,fill:'#f6fafb',stroke:'#dce7ed'},root);
  tx(root,210,bandY+24,`Branch ${k+1}: ${parent.id} × II-S${k+1}`,{size:16,weight:700,anchor:'start'});
  tx(root,35,childY+18,'III',{size:18,weight:800});
  line(root,620,pairY,680,pairY);line(root,650,pairY,650,barY);
  line(root,childXs[0],barY,childXs[childXs.length-1],barY);
  for(const childX of childXs)line(root,childX,barY,childX,childY-17);
  person(root,620,pairY,parent.id,parent.sex,true,allelePair(i,parent),{side:'left'});
  person(root,680,pairY,`II-S${k+1}`,parent.sex==='F'?'M':'F',false,`${markerAlleles(i)[3]},${markerAlleles(i)[3]}`,{side:'right'});
  for(const [j,child] of b.kids.entries()){
   person(root,childXs[j],childY,child.id,child.sex,child.affected,allelePair(i,child),{labelOffset:j%2?21:0});
   if(state.mode==='demo'){
    const kind=byId.get(child.id).kind;
    tx(root,childXs[j],childY+(j%2?158:133),kind==='P'?'parental':'recombinant',{size:22,weight:700,fill:kind==='P'?'#087d74':'#b63e43'});
   }
  }
 }
}
function drawFullPedigree(root){
 const i=state.selected,g2=state.g2,n=g2.length,rows=transmissions(i),byId=new Map(rows.map(r=>[r.id,r]));
 const childCount=state.branches[0].kids.length,laneSpan=Math.max(400,(childCount-1)*100);
 const width=Math.max(1300,2*laneSpan+500,150*(n-1)+300),center=width/2;
 root.setAttribute('viewBox',`0 0 ${width} 650`);
 root.style.minWidth=width>1300?`${Math.round(width*950/1300)}px`:'0';
 root.style.maxWidth=width>1300?'none':'950px';
 root.replaceChildren();
 node('title',{},root).textContent='Fully connected three-generation pedigree';
 node('desc',{},root).textContent='Affected generation II parents are placed near their generation III branches. IDs identify the individuals; their left-to-right order may differ from numerical ID order.';
 const order=Array(n).fill(null),leftSlot=Math.round((n-1)*.27),rightSlot=Math.round((n-1)*.73);
 order[leftSlot]=state.branches[0].parentIndex;order[rightSlot]=state.branches[1].parentIndex;
 const remaining=g2.map((_,j)=>j).filter(j=>!state.branches.some(b=>b.parentIndex===j));
 let next=0;for(let j=0;j<n;j++)if(order[j]===null)order[j]=remaining[next++];
 const xByIndex=Array(n);order.forEach((original,slot)=>{xByIndex[original]=150+slot*(width-300)/(n-1)});
 tx(root,35,67,'I',{size:18,weight:800});tx(root,35,230,'II',{size:18,weight:800});tx(root,35,493,'III',{size:18,weight:800});
 line(root,center-30,60,center+30,60);line(root,center,60,center,130);line(root,150,130,width-150,130);
 for(const x of xByIndex)line(root,x,130,x,193);
 person(root,center-30,60,'I-1','F',true,`${markerAlleles(i)[0]},${markerAlleles(i)[1]}`,{side:'left'});
 person(root,center+30,60,'I-2','M',false,`${markerAlleles(i)[2]},${markerAlleles(i)[2]}`,{side:'right'});
 for(const [j,c] of g2.entries()){
  const branchIndex=state.branches.findIndex(b=>b.parentIndex===j),x=xByIndex[j];
  person(root,x,210,c.id,c.sex,c.affected,allelePair(i,c),{branch:branchIndex>=0?`branch ${branchIndex+1}`:false});
  if(state.mode==='demo'){
   const kind=byId.get(c.id).kind;
   tx(root,x-(branchIndex>=0?57:0),j%2?365:340,kind==='P'?'parental':'recombinant',{size:22,weight:700,fill:kind==='P'?'#087d74':'#b63e43'});
  }
 }
 for(let k=0;k<2;k++){
  const b=state.branches[k],parent=g2[b.parentIndex],x=xByIndex[b.parentIndex],partnerX=x+50;
  const laneCenter=width*(k===0?.25:.75),childXs=b.kids.map((_,j)=>laneCenter-laneSpan/2+j*laneSpan/(b.kids.length-1));
  line(root,x,210,partnerX,210);line(root,x+25,210,x+25,390);
  line(root,childXs[0],390,childXs[childXs.length-1],390);
  for(const childX of childXs)line(root,childX,390,childX,458);
  person(root,partnerX,210,`II-S${k+1}`,parent.sex==='F'?'M':'F',false,`${markerAlleles(i)[3]},${markerAlleles(i)[3]}`,{side:'right'});
  for(const [j,child] of b.kids.entries()){
   person(root,childXs[j],475,child.id,child.sex,child.affected,allelePair(i,child));
   if(state.mode==='demo'){
    const kind=byId.get(child.id).kind;
    tx(root,childXs[j],j%2?625:600,kind==='P'?'parental':'recombinant',{size:22,weight:700,fill:kind==='P'?'#087d74':'#b63e43'});
   }
  }
 }
}
function pedigree(){const root=$('pedigree');if(state.layout==='full')drawFullPedigree(root);else drawStackedPedigree(root)}
function tabs(){const box=$('marker-tabs');box.replaceChildren();for(let i=0;i<state.n;i++){const b=document.createElement('button');b.textContent=`M${i+1}`;b.className=i===state.selected?'active':'';b.setAttribute('aria-pressed',String(i===state.selected));b.onclick=()=>{state.selected=i;render()};box.append(b)}}
function demo(){const i=state.selected,{N,R}=counts(i),total=N+R,t=state.theta,L=lod(N,R,t),best=mle(N,R);const a=markerAlleles(i),assoc=a[state.phase[i]],other=a[1-state.phase[i]];const p=(1-t)/2,q=t/2;const shown=(v)=>v===0?'0':v.toFixed(3);$('demo-analysis').innerHTML=`<p>For M${i+1}, founder I-1 has phase <strong>D–${assoc} / d–${other}</strong>. Each affected branch parent inherited its D-associated marker allele from I-1. The other marker allele came from an unaffected spouse.</p><div class="analysis-grid"><div class="stat"><strong>${total}</strong><span>informative transmissions</span></div><div class="stat"><strong>${N}</strong><span>parental gametes</span></div><div class="stat"><strong>${R}</strong><span>recombinant gametes</span></div><div class="stat"><strong>${fmt(L)}</strong><span>LOD at θ = ${fmt(t)}</span></div></div><div class="formula"><strong>Specific gamete probabilities</strong><br>D–associated marker and d–other: (1 − θ)/2 = ${shown(p)} each.<br>D–other and d–associated marker: θ/2 = ${shown(q)} each.<br>With independent assortment, each specified gamete has probability 0.25.<br><code>LOD(${fmt(t)}) = log₁₀{ [((1 − θ)/2)^${N} (θ/2)^${R}] / (0.25)^${total} }</code><br><code>= ${N} log₁₀[2(1 − θ)] + ${R} log₁₀(2θ) = ${fmt(L)}</code><br>The factors of 1/2 cancel: equivalently, conditional on each child’s disease allele, use (1 − θ) for each parental marker transmission, θ for each recombinant transmission, and 0.5 under no linkage.</div><p>Maximum two-point LOD = <strong>${fmt(lod(N,R,best))}</strong> at θ̂ = <strong>${fmt(best,3)}</strong>. ${best===.5?'This sample has no positive two-point linkage estimate.':''}</p>`}
function problem(){
 const i=state.selected,rows=transmissions(i),a=markerAlleles(i),box=$('problem-analysis');box.replaceChildren();
 const intro=document.createElement('p');
 intro.textContent=`Use each child's phenotype and genotype to infer the affected parent's gamete. Reveal gametes as an intermediate step, then classify the ${rows.length} transmissions.`;
 box.append(intro);
 const label=document.createElement('label');label.className='field';label.textContent='Founder D-associated marker allele ';
 const phase=document.createElement('select');phase.id='phase-choice';
 for(const v of a.slice(0,2)){const o=document.createElement('option');o.value=v;o.textContent=v;phase.append(o)}
 phase.value=state.answers[i]?.phase||a[0];phase.onchange=()=>{saveAnswer();resetFeedback()};label.append(phase);box.append(label);
 const wrap=document.createElement('div');wrap.className='transmissions';
 const table=document.createElement('table');
 table.innerHTML='<thead><tr><th colspan="3">Child</th><th colspan="3">Affected parent</th><th colspan="2">Unaffected parent</th><th rowspan="2">Transmitted gamete</th><th rowspan="2">Your call</th><th rowspan="2">Result after checking</th></tr><tr><th>ID</th><th>Phenotype</th><th>Genotype</th><th>ID</th><th>Phenotype</th><th>Genotype</th><th>ID</th><th>Genotype</th></tr></thead>';
 const body=document.createElement('tbody');
 for(const r of rows){
  const tr=document.createElement('tr');tr.dataset.id=r.id;
  const branch=state.branches.find(b=>b.kids.some(c=>c.id===r.id));
  const child=branch?branch.kids.find(c=>c.id===r.id):state.g2.find(c=>c.id===r.id);
  const affectedParent=branch?state.g2[branch.parentIndex]:null;
  const spouseId=branch?`II-S${state.branches.indexOf(branch)+1}`:'I-2';
  const childGenotype=`${child.affected?'D/d':'d/d'}; ${allelePair(i,child)}`;
  const parentGenotype=branch?`D/d; ${allelePair(i,affectedParent)}`:`D/d; ${a[0]},${a[1]}`;
  const spouseGenotype=branch?`d/d; ${a[3]},${a[3]}`:`d/d; ${a[2]},${a[2]}`;
  for(const value of [r.id,child.affected?'affected':'not affected',childGenotype,r.parent,'affected',parentGenotype,spouseId,spouseGenotype]){
   const td=document.createElement('td');td.textContent=value;tr.append(td);
  }
  const gameteTd=document.createElement('td');gameteTd.className='gamete-cell';
  const show=document.createElement('button');show.type='button';show.className='gamete-toggle';show.dataset.id=r.id;
  const gameteText=document.createElement('span');gameteText.textContent=` ${r.d}–${r.m}`;
  function displayGamete(on){show.dataset.revealed=String(on);show.textContent=on?'Hide':'Show gamete';gameteText.hidden=!on}
  displayGamete(Boolean(state.answers[i]?.revealed?.[r.id]));
  show.onclick=()=>{displayGamete(show.dataset.revealed!=='true');saveAnswer()};
  gameteTd.append(show,gameteText);tr.append(gameteTd);
  const sel=document.createElement('select');sel.setAttribute('aria-label',`${r.id} parental or recombinant`);sel.dataset.id=r.id;sel.onchange=()=>{saveAnswer();resetFeedback()};
  for(const [value,name] of [['','Choose…'],['P','Parental'],['R','Recombinant']]){const o=document.createElement('option');o.value=value;o.textContent=name;sel.append(o)}
  sel.value=state.answers[i]?.calls?.[r.id]||'';
  const callTd=document.createElement('td');callTd.append(sel);tr.append(callTd);const resultTd=document.createElement('td');resultTd.className='feedback-cell';resultTd.textContent='—';tr.append(resultTd);body.append(tr);
 }
 table.append(body);wrap.append(table);box.append(wrap);
 const actions=document.createElement('div');actions.className='actions';
 const showAll=document.createElement('button');showAll.className='secondary';showAll.textContent='Show all gametes';
 showAll.onclick=()=>{for(const b of box.querySelectorAll('.gamete-toggle'))if(b.dataset.revealed!=='true')b.click()};
 const check=document.createElement('button');check.className='primary';check.textContent='Check classifications and calculate LOD';
 const reveal=document.createElement('button');reveal.className='secondary';reveal.textContent='Show solution';
 actions.append(showAll,check,reveal);box.append(actions);
 const answer=document.createElement('div');answer.id='problem-answer';answer.setAttribute('role','status');box.append(answer);
 function saveAnswer(){state.answers[i]={phase:phase.value,calls:Object.fromEntries(Array.from(box.querySelectorAll('tbody select')).map(s=>[s.dataset.id,s.value])),revealed:Object.fromEntries(Array.from(box.querySelectorAll('.gamete-toggle')).map(b=>[b.dataset.id,b.dataset.revealed==='true']))}}
 function resetFeedback(){for(const cell of box.querySelectorAll('.feedback-cell')){cell.className='feedback-cell';cell.textContent='—';cell.closest('tr').classList.toggle('wrong-call',false)}answer.innerHTML='<p>Answers changed. Check classifications again.</p>'}
 check.onclick=()=>{
  const chosen=Array.from(box.querySelectorAll('tbody select'));
  if(chosen.some(s=>!s.value)){answer.innerHTML='<p class="bad">Classify every transmission before checking.</p>';return}
  const selectedPhase=phase.value===a[0]?0:1,correct=transmissions(i);
  const hit=chosen.filter((s,j)=>s.value===correct[j].kind).length,ownR=chosen.filter(s=>s.value==='R').length,ownN=chosen.length-ownR;
  const wrong=chosen.flatMap((s,j)=>s.value===correct[j].kind?[]:[`${correct[j].id}: expected ${correct[j].kind==='P'?'parental':'recombinant'}`]);
  answer.innerHTML=`<div class="callout">Founder phase: <strong>${selectedPhase===state.phase[i]?'correct':`incorrect — expected D–${a[state.phase[i]]}`}</strong>. ${hit}/${chosen.length} gamete calls correct. Your counts: ${ownN} parental, ${ownR} recombinant. LOD(${fmt(state.theta)}) from your counts = <strong>${fmt(lod(ownN,ownR,state.theta))}</strong>.</div><p><strong>${wrong.length?`${wrong.length} calls to correct:`:'All calls correct.'}</strong> ${wrong.join('; ')}</p>`;
  chosen.forEach((s,j)=>{const cell=s.closest('tr').querySelector('.feedback-cell'),ok=s.value===correct[j].kind;cell.className=`feedback-cell ${ok?'correct':'incorrect'}`;cell.textContent=ok?'✓ Correct':`✗ Incorrect — expected ${correct[j].kind==='P'?'parental':'recombinant'}`;s.closest('tr').classList.toggle('wrong-call',!ok)});
 };
 reveal.onclick=()=>{
  const {N,R}=counts(i),truePhase=a[state.phase[i]],L=lod(N,R,state.theta);
  answer.innerHTML=`<div class="formula"><strong>Solution for M${i+1}</strong><br>Founder phase: D–${truePhase} / d–${a[1-state.phase[i]]}.<br>${N} parental and ${R} recombinant transmissions.<br>LOD(${fmt(state.theta)}) = log₁₀{ [((1 − θ)/2)^${N} (θ/2)^${R}] / (0.25)^${N+R} } = <strong>${fmt(L)}</strong>.<br>In the full specified-gamete calculation, each parental gamete has probability (1 − θ)/2, each recombinant has θ/2, and each unlinked gamete has 0.25.</div><p>${transmissions(i).map(r=>`${r.id}: ${r.d}–${r.m}, ${r.kind==='P'?'parental':'recombinant'}`).join(' · ')}</p>`;
 };
}
function curve(){const data=state.positions.map((p,i)=>{const c=counts(i);return {...c,i,hat:mle(c.N,c.R),max:lod(c.N,c.R,mle(c.N,c.R)),truth:trueTheta(state.disease,p)}});const maxY=Math.max(3,...data.map(x=>x.max+1)),minY=-3;const sx=t=>55+t*1540,sy=v=>290-(v-minY)/(maxY-minY)*245;const root=document.createElementNS(NS,'svg');root.setAttribute('viewBox','0 0 900 345');root.setAttribute('class','curve-chart');root.setAttribute('role','img');root.setAttribute('aria-label','LOD score against proposed recombination fraction for every marker');node('title',{},root).textContent='LOD curves for all markers';const X=t=>55+t*1540; // 0.5 maps to 825
for(const v of [-3,0,3,...(maxY>5?[Math.floor(maxY)]:[])])if(v<=maxY){line(root,55,sy(v),825,sy(v),{stroke:v===0?'#92a4b2':'#dfe7ec','stroke-width':v===0?1.5:1});tx(root,46,sy(v)+4,String(v),{size:12,anchor:'end'})}for(const t of [0,.1,.2,.3,.4,.5]){line(root,55+t*1540,290,55+t*1540,295);tx(root,55+t*1540,313,t.toFixed(1),{size:12})}tx(root,440,337,'Proposed θ',{size:13});tx(root,17,19,'LOD',{size:13,anchor:'start'});line(root,X(state.theta),35,X(state.theta),290,{stroke:'#667785','stroke-dasharray':'5 5'});for(const d of data){let path='';for(let step=0;step<=500;step++){const t=step/1000,v=lod(d.N,d.R,t);if(!Number.isFinite(v))continue;const y=sy(Math.max(minY,Math.min(maxY,v)));path+=`${path?'L':'M'}${X(t).toFixed(1)},${y.toFixed(1)} `}node('path',{d:path,fill:'none',stroke:colors[d.i],'stroke-width':d.i===state.selected?3.5:2.3},root);node('circle',{cx:X(d.hat),cy:sy(d.max),r:5,fill:colors[d.i]},root)}const legend=document.createElement('p');legend.className='hint';legend.innerHTML=data.map(d=>`<span style="color:${colors[d.i]};font-weight:800">● M${d.i+1}</span> θ̂ ${fmt(d.hat,3)}, max LOD ${fmt(d.max)} (simulated θ ${fmt(d.truth,3)})`).join('　');const table=document.createElement('table');table.className='results-table';table.innerHTML='<thead><tr><th>Marker</th><th>Parentals</th><th>Recombinants</th><th>θ̂</th><th>Max LOD</th><th>Inferred distance</th></tr></thead><tbody>'+data.map(d=>`<tr><td>M${d.i+1}</td><td>${d.N}</td><td>${d.R}</td><td>${fmt(d.hat,3)}</td><td>${fmt(d.max)}</td><td>${d.hat===.5?'unresolved':`${fmt(-50*Math.log(1-2*d.hat),1)} cM`}</td></tr>`).join('')+'</tbody>';const ranked=data.filter(d=>d.hat<.5).sort((a,b)=>a.hat-b.hat),order=document.createElement('div');order.className='order';order.innerHTML=`<strong>Most plausible order from these two-point estimates:</strong> D → ${ranked.length?ranked.map(d=>`M${d.i+1}`).join(' → '):'no resolved marker'}${ranked.length<data.length?' (markers at θ̂ = 0.5 unresolved)':''}. <span class="hint">Distances use the Haldane conversion −50 ln(1 − 2θ̂) cM. Equal or close estimates cannot establish a firm order; finite samples and multiple crossovers can distort two-point distances.</span>`;const box=$('curve-content');box.replaceChildren(root,legend,table,order)}
function render(){const problemMode=state.mode==='problem';$('manual-fields').hidden=state.setup!=='manual'||problemMode;$('model-content').hidden=problemMode;$('scenario-visibility').textContent=problemMode?'Hidden for students':'Shown';$('scenario-note').textContent=problemMode?'Physical positions and crossover model are concealed for this problem.':'The rate generates the pedigree; the LOD calculation uses observed transmissions and the proposed θ.';$('gamete-total').textContent=`${state.g2.length+state.branches.reduce((n,b)=>n+b.kids.length,0)} informative gametes`;$('pedigree-note').textContent=(problemMode?'Read each affected-parent transmission from the child’s phenotype and marker allele. ':'Parental and recombinant labels refer to the selected marker. ')+(state.layout==='full'?'Generation II siblings are positioned to keep the two connected branches readable; their IDs identify each person.':'Affected generation II parents reappear above their generation III branches; each repeated symbol is the same person.');$('analysis-prompt').textContent=problemMode?'Infer founder phase, then identify parental and recombinant gametes.':'The displayed phase and labels make the LOD calculation explicit.';tabs();pedigree();if(problemMode){$('demo-analysis').hidden=true;$('problem-analysis').hidden=false;$('curve-panel').hidden=true;problem()}else{$('demo-analysis').hidden=false;$('problem-analysis').hidden=true;$('curve-panel').hidden=false;demo();curve()}if(!problemMode){chromosome();rateChart()}}
function setLayout(layout){state.layout=layout;$('full-layout').classList.toggle('active',layout==='full');$('stacked-layout').classList.toggle('active',layout==='stacked');$('full-layout').setAttribute('aria-pressed',String(layout==='full'));$('stacked-layout').setAttribute('aria-pressed',String(layout==='stacked'));render()}
function setSetup(mode){state.setup=mode;$('auto-setup').classList.toggle('active',mode==='auto');$('manual-setup').classList.toggle('active',mode==='manual');$('auto-setup').setAttribute('aria-pressed',String(mode==='auto'));$('manual-setup').setAttribute('aria-pressed',String(mode==='manual'));$('manual-fields').hidden=mode!=='manual'||state.mode==='problem'}
function setMode(mode){state.mode=mode;$('demo-mode').classList.toggle('active',mode==='demo');$('problem-mode').classList.toggle('active',mode==='problem');$('demo-mode').setAttribute('aria-pressed',String(mode==='demo'));$('problem-mode').setAttribute('aria-pressed',String(mode==='problem'));render()}
$('full-layout').onclick=()=>setLayout('full');$('stacked-layout').onclick=()=>setLayout('stacked');$('marker-count').onchange=makeMarkerFields;$('auto-setup').onclick=()=>setSetup('auto');$('manual-setup').onclick=()=>setSetup('manual');$('demo-mode').onclick=()=>setMode('demo');$('problem-mode').onclick=()=>setMode('problem');$('generate').onclick=()=>{try{makeFamily();$('setup-message').textContent=`New pedigree generated with ${state.n} marker${state.n>1?'s':''}.`;render()}catch(e){$('setup-message').textContent=e.message}};function updateTheta(v){const num=Number(v);if(!Number.isFinite(num)||num<0||num>.5)return;state.theta=num;$('theta-range').value=String(num);$('theta-number').value=num.toFixed(2);render()}$('theta-range').oninput=e=>updateTheta(e.target.value);$('theta-number').onchange=e=>updateTheta(e.target.value);$('marker-count').value='1';$('g2-count').value='4';$('g3-count').value='4';makeMarkerFields();makeFamily();render();
})();
