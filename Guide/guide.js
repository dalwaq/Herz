'use strict'
// The Guide remains usable when opened directly from disk.
const data=window.APP_GUIDE
const byId=id=>document.getElementById(id)
const article=document.querySelector('article'),nav=document.querySelector('nav')
const change=byId('change'),statusLine=byId('status')
const hosted=parent!==window&&location.hostname==='127.0.0.1'&&/^\/[a-f0-9]{48}\//.test(location.pathname)
const element=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text})
const key=id=>'app-guide/'+data.id+'/'+id
let entry,request='',states=[]
function read(id){try{return JSON.parse(localStorage.getItem(key(id)))||{}}catch{return {}}}
function save(){
 try{localStorage.setItem(key(entry.id),JSON.stringify({text:change.value,request}))}
 catch{statusLine.textContent='Draft storage unavailable. Keep this page open.'}
}
const defaults=[
 {name:'Map this flow',prompt:'Inspect the actual code and document this journey, including its starting point, state changes and recovery paths. Identify gaps in the documentation.'},
 {name:'Compare designs',prompt:'Propose two screen layouts with clear tradeoffs. Use existing local examples, label all mockups and avoid paid generation.'},
 {name:'Check accessibility',prompt:'Propose an accessibility check for this journey. Include focus, assistive technology, contrast, text scaling and reduced motion.'},
 {name:'Plan a replay',prompt:'Draft a reproducible capture plan using local test data and expected results. Identify devices, viewports and any unavailable tools.'}
]
const actionKey=key('settings/actions')
let actions=defaults
if(!hosted)try{actions=JSON.parse(localStorage.getItem(actionKey))||defaults}catch{}
function presets(){
 const list=byId('presets')
 list.replaceChildren()
 for(const item of actions){
  const b=element('button',item.name)
  b.title=item.prompt
  b.onclick=()=>{
   change.value+=(change.value.trim()?'\n':'')+item.prompt
   change.oninput();change.focus()
  }
  list.append(b)
 }
}
function edit(items){
 const rows=byId('rows')
 rows.replaceChildren();byId('error').textContent=''
 function row({name,prompt}){
  const block=element('div',''),title=element('input',''),text=element('textarea',''),remove=element('button','Remove')
  title.value=name;title.placeholder='Button name';title.maxLength=52;title.setAttribute('aria-label','Button name')
  text.value=prompt;text.placeholder='Request text';text.maxLength=5000;text.setAttribute('aria-label','Request text')
  remove.onclick=()=>block.remove()
  block.append(title,remove,text);rows.append(block)
 }
 items.forEach(row)
 byId('create').onclick=()=>{row({name:'',prompt:''});rows.lastChild.firstChild.focus()}
 byId('editor').hidden=false
 byId('presets').hidden=true
 byId('customize').hidden=true
}
byId('customize').onclick=()=>edit(actions)
byId('defaults').onclick=()=>edit(defaults)
byId('cancel').onclick=()=>{
 byId('editor').hidden=true;byId('presets').hidden=false;byId('customize').hidden=false
}
byId('save').onclick=()=>{
 const next=Array.from(byId('rows').children,r=>({name:r.firstChild.value.trim(),prompt:r.lastChild.value.trim()}))
 if(next.length>32){byId('error').textContent='Keep up to 32 quick requests.';return}
 if(next.some(a=>!a.name||!a.prompt)||new Set(next.map(a=>a.name)).size!==next.length){
  byId('error').textContent='Give each action a distinct name and a request.';return
 }
 if(hosted){parent.postMessage({kind:'app:save-actions',actions:next},'*');return}
 try{localStorage.setItem(actionKey,JSON.stringify(next))}
 catch{byId('error').textContent='Local storage is unavailable. Your changes are still here.';return}
 actions=next;presets();byId('cancel').click()
}
presets()
const overview={id:'overview',title:'Overview',summary:data.intro,content:data.overview}
const pages=new Map(data.entries.map(e=>[e.id,e])),areas=new Map(),index=new Map()
const expanded=new Set()
const normalize=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
// Accept common plural variants without a vocabulary specific to any product.
// Treat common UI phrases as a unit before filtering short words such as "in".
const phraseText=s=>normalize(s).replace(/\b(?:log|sign) ?(in|out)\b/g,'sign$1')
const terms=s=>phraseText(s).replace(/\b([a-z]{3,})ies\b/g,'$1y').replace(/\b([a-z]{2,}[a-rt-z])s\b/g,
 (word,base)=>/(?:ous|us|ss|is)$/.test(word)?word:base)
const chapters=data.chapters
const homes=new Map(),children=new Map(),mapIssues=new Set()
const groups=e=>chapters?(homes.get(e.parent||e.id)||[]):e.groups||[e.group]
const make=(tag,cls,text='')=>Object.assign(element(tag,text),{className:cls})
const link=(e,cls='topic')=>Object.assign(make('a',cls,e.title),{href:'#'+e.id})
const search=byId('search')
function append(map,key,value){
 if(!map.has(key))map.set(key,[])
 map.get(key).push(value)
}
// A chapter is an authored sequence. Secondary pages inherit their parent's
// breadcrumbs without being promoted to the sidebar.
for(const {title,topics} of chapters||[]){
 if(!topics.length||areas.has(title))mapIssues.add('Check chapter '+title)
 for(const id of topics){
  const e=pages.get(id)
  if(!e||e.parent||homes.get(id)?.includes(title)){
   mapIssues.add('Check chapter link '+title+' / '+id)
   continue
  }
  append(areas,title,e)
  append(homes,id,title)
 }
}
for(const e of data.entries){
 if(!chapters)for(const name of groups(e))append(areas,name,e)
 if(e.parent)append(children,e.parent,e)
 const phrases=[e.title,...(e.keywords||[]),...(e.goals||[])]
 const labels=phrases.map(terms)
 const body=terms((e.content||'').replace(/<[^>]*>/g,' '))
 index.set(e,{labels,areas:groups(e).map(terms),body,surface:new Set(phraseText(phrases.join(' ')).split(' '))})
}
if(areas.size===1)expanded.add(areas.keys().next().value)

// Rank the closest title or alias and reward coverage across fields. Ignore
// the review data entirely. The English helpers below only expand free text,
// leaving exact product names, acronyms and non-Latin search available.
const filler=new Set('a actually also else an and another are as at be been being by can could did do does for from had has have here how i if in into is it me my myself of on one or our s so that the them they this to us was we were what when where which who why will with would you your'.split(' '))
const concepts=[
 'show see view display reveal', 'hide hidden conceal', 'create generate make produce',
 'performance faster speed', 'give grant issue', 'add insert', 'remove delete erase', 'save store record', 'edit modify change update',
 'return restore reinstate reactivate', 'previous prior past history earlier before already', 'finish complete finalize',
 'task todo', 'total sum amount', 'count number', 'download export', 'print printable printing',
 'entry admission pass entrance door gate', 'reject decline deny refuse', 'approve confirm accept agree',
 'poster flyer flier leaflet', 'sync synchronize synchronization', 'fit suit suitable', 'all every', 'right correct proper',
 'repeat again duplicate reuse', 'pay paid payment', 'send sent submit',
 'date day monday tuesday wednesday thursday friday saturday sunday',
 'move reschedule postpone', 'buy bought purchase', 'ask request inquire enquire inquiry enquiry', 'run ran running',
 'reply answer respond response', 'message conversation chat thread', 'find search locate',
 'cheap cheaper lower less', 'negotiate bargain counteroffer',
 'publish published publishing', 'begin become', 'staff team teammate', 'manage manager',
 'cancel cancellation cancelled canceled', 'reimburse refund', 'schedule calendar timetable'
]
function stem(w){
 if(w.length<=4||!/^[a-z]+$/.test(w))return w
 const root=w.replace(/(ing|ed|ion|ance|ence)$/,'').replace(/^([a-z]{4,})ly$/,'$1')
 return root.length<3?w:root.replace(/e$/,'')
}
const roots=new Map()
for(const group of concepts){
 const [base,...rest]=group.split(' ').map(stem)
 for(const key of [base,...rest])roots.set(key,base)
}
// Interpret the verb together with its complement. For example, making
// a document public has a different purpose from making a document.
// Keep the intervening words and bound the match to a short phrase.
function tokens(text){
 const all=text
  .replace(/\bapply to (\w+)\b/g,'apply begin $1')
  .replace(/\b(?:what|which) (?:else )?is on\b/g,'upcoming')
  .replace(/\b(?:keep|leave) ((?:\S+ ){1,6})free for\b/g,'reserve $1')
  .replace(/\b(?:for|so) (?:everyone|anyone|all) (?:to|can) see\b/g,'public')
  .replace(/\bcoming up\b/g,'upcoming')
  .replace(/\b(?:get|save|keep) (?:a |an )?(?:printable |printed |local |offline )?copy of\b/g,'download')
  .replace(/\b(?:get|save) ((?:\S+ ){1,8}?)for print(?:ing)?\b/g,'download $1 print')
  .replace(/\b(?:someone|somebody|another person)\b/g,'person')
  .replace(/\b(?:visible|open) to (?:everyone|all|anyone)\b/g,'public')
  .replace(/\b(?:make|put|place|set|list) ((?:\S+ ){1,8}?)(?:live|public|on sale|online)\b/g,'publish $1')
  .replace(/\b(?:go|going|went) live\b/g,'publish')
  .replace(/\b\w+ (?:the same|another identical) ((?:\S+ ){1,8}?)(?:again|once more)\b/g,'repeat $1')
  .replace(/\b(?:how much|what amount) ((?:\S+ ){0,6}?)(?:get|give|pay|receive) back\b/g,'refund $1')
  .replace(/\b(?:ask|contact) ((?:\S+ ){1,6}?)(?:if|whether|to|for)\b/g,'send request $1')
  .replace(/\b(?:start|begin) ([a-z]{3,})ing\b/g,'begin $1')
  .replace(/\bhow many\b/g,'count').replace(/\bhow much\b/g,'total')
  .replace(/\bbring back\b/g,'return').replace(/\bto do\b/g,'todo')
  .replace(/\bhow (?:do i |can i |to )?get (?:there|to)\b/g,'direction')
  .split(' ').filter(Boolean)
 const useful=all.filter(w=>!filler.has(w))
 return new Set((useful.length?useful:all).map(stem).map(w=>roots.get(w)||w))
}
const frequency=new Map()
for(const [e,record] of index){
 record.names=record.labels.map(tokens)
 record.context=tokens([...record.areas,terms(pages.get(e.parent)?.title||'')].join(' '))
 record.summary=tokens(terms(e.summary||''))
 record.text=tokens(record.body)
 record.keys=new Set(record.names.flatMap(label=>[...label]))
 for(const w of new Set([...record.keys,...record.summary]))frequency.set(w,(frequency.get(w)||0)+1)
}
// Temper the influence of rare words, including incidental names and acronyms.
const weight=w=>Math.sqrt(1+Math.log((1+index.size)/(1+(frequency.get(w)||0))))
const destructive=['remove','cancel','terminate','end','revoke','reset','disconnect'].map(stem)
function resultsFor(query){
 const q=terms(query),words=[...tokens(q)]
 if(!words.length)return []
 // Score action and object together. Common words in a particular product
 // carry less information than a distinguishing verb, state or object.
 const [lead,subject]=words
 // "Next" modifies the subject in a lookup. It can also be the actual
 // name of a control, in which case an exact match still takes priority.
 const weights=words.map(w=>w==='next'&&lead===w?weight(w)*0.2:weight(w))
 const status=/^(?:has|have|is|was|are|were|did|had)\b/.test(q)
 const lookup=/^(?:what|which)\b/.test(q)
 const command=!status&&lead!=='previous'&&lead!=='show'&&lead!=='find'&&!/^(who|what|which|when|where|why)\b/.test(q)
 const total=weights.reduce((sum,w)=>sum+w,0)
 const literal=phraseText(query).split(' ').filter(w=>w&&!filler.has(w))
 const matches=[]
 for(const [e,{labels,areas:sections,names,context,summary,text,keys,surface}] of index){
  const chapter=sections.indexOf(q)
  const home=chapter>=0&&areas.get(groups(e)[chapter])?.[0]===e
  const exact=labels[0]===q?5:q==='open '+labels[0]?4.5:labels.includes(q)?4:home?3:chapter>=0?1:0
  const points=words.map(w=>names[0].has(w)?5:keys.has(w)?4:summary.has(w)?2.5:
   w.length>=3&&[...keys].some(t=>t.startsWith(w))?2:context.has(w)?1:text.has(w)?0.7:0)
  const hits=points.filter(Boolean).length
  if(!exact&&!hits)continue
  // A lookup often ends with the object being inspected.
  const topic=lookup&&names[0].has(words.at(-1))&&keys.has(lead)
  // A leading action with a matching object distinguishes commands such
  // as importing a file and exporting one. Questions can instead ask about
  // the history of that action, so avoid the command bonus for those.
  let phrase=0,pair=false,action=0
  for(const [n,label] of [...names,summary].entries()){
   let common=0,value=0
   for(const [i,w] of words.entries())if(label.has(w)){common++;value+=weights[i]}
   if(!common)continue
   if(common>=2)pair=true
   phrase=Math.max(phrase,value/total*(1+common/label.size)*(common>=2?2:1))
   // A status question needs a label describing how to check the result.
   // Prefer an action and object in the title over scattered alias hits.
   const first=label.values().next().value
   if(topic&&label.has(lead)&&first==='show')action=Math.max(action,4)
   if(status&&label!==summary&&common>=2&&/^(?:check|read|find|show|track|monitor)$/.test(first)){
    const decision=['status','review','reject','check'].some(t=>label.has(t))
    action=Math.max(action,decision?30:19)
   }
   // A generic lookup verb is evidence only with the requested object.
   if(lead==='find'&&first===lead&&subject&&[...label][1]===subject)action=Math.max(action,12)
   // A past participle such as "archived" usually describes a state.
   // Do not turn it into an imperative just because the stems match.
   if(command&&first===lead&&!/^[a-z]{3,}ed\b/.test(labels[n]||'')){
    if(label===names[0]&&common>=2&&points[1])action=18
    if(common>=2)action=Math.max(action,label.has(subject)?13:6)
    if(keys.has(subject))action=Math.max(action,10)
    if(label===names[0]&&words.slice(1).some(w=>keys.has(w)))action=Math.max(action,13)
   }
  }
  if((lead==='total'||lead==='count')&&keys.has(subject))action=Math.max(action,8)
  // An exact control label can name the action without its object.
  if(command&&keys.has(subject)&&(labels.includes(lead)||labels.includes(literal[0])))action=Math.max(action,22)
  if(lookup&&names[0].has('date')&&words.at(-1)==='date')action=Math.max(action,13)
  if(lead==='find'&&names[0].has(lead)&&keys.has(subject))action=Math.max(action,20)
  const person=command&&subject==='person'&&names[0].has(lead)&&keys.has('account')
  if(person)action=Math.max(action,28)
  const strong=points.some(p=>p>=2)
  if(!exact&&!pair&&!person&&hits*2<words.length&&!points.some((p,i)=>p>=4&&frequency.get(words[i])<=Math.max(2,index.size*.05)))continue
  const relevance=points.reduce((sum,v,i)=>sum+v*weights[i],0)/total
  const missingAction=destructive.some(w=>names[0].has(w)&&!words.includes(w))
  const literalMatch=literal.length>1&&literal.every(w=>surface.has(w))
  // A short title can be only the start of a longer, different request.
  if((!person&&hits*2<words.length)||(words.includes('previous')&&!keys.has('previous')))action/=3
  const title=names[0]
  const titleHits=words.filter(w=>title.has(w)).length
  // A lookup about past decisions should favor history. A question about
  // which options fit is a comparison, even without the word "compare".
  let intent=0
  if(words.includes('previous')&&title.has('previous')&&titleHits>=2)intent+=16
  if(lookup&&/\b(was|were|did|had)\b/.test(q)&&keys.has('previous')&&pair)intent+=12
  if(lookup&&words.includes('fit')&&keys.has(stem('compare'))&&pair)intent+=28
  // Setup and wayfinding often use a different verb from the destination.
  if(lead==='begin'&&keys.has('apply')&&keys.has(subject))intent+=12
  if(lead==='sync'&&title.has('sync')&&keys.has('connect'))intent+=12
  if(lead===stem('direction')&&title.has(lead)&&!e.parent&&/\bget (there|to)\b/.test(q))intent+=36
  if(command&&subject&&title.has(subject)){
   // Mentioning a prerequisite in the title does not mean the page does it.
   const primary=labels[0].split(/\b(?:after|without)\b/)[0]
   if(primary!==labels[0]&&!words.includes('previous')&&!tokens(primary).has(subject))intent-=28
   if(points.every(v=>v>=4)&&pair&&words.length>2&&action)intent+=4
   if(title.has(lead)&&titleHits>=2&&hits*2>words.length)intent+=3
   if(hits===words.length&&action&&points[0]>=4)intent+=2
   // The page may use a different verb for the same object. Require all
   // the remaining terms in labels and never infer a destructive action.
   if(pair&&points[0]&&points[0]<4&&[...title][1]===subject&&
      points.slice(1).every(v=>v>=4)&&!destructive.some(w=>title.has(w)))intent+=24
  }
  // If the only signal is an alias, favor a search or browse page.
  if(!pair&&words.length>1&&title.has('find')&&points.includes(4)&&!points[0]&&!words.includes('date'))intent+=6
  if(literalMatch&&words.length===2&&title.has(subject)&&!command)intent+=5
  const score=exact*1000+intent+(topic?7:0)+(literalMatch?5:0)+phrase*5+relevance*6+action-
   (missingAction?12:0)-(strong?0:10)
  matches.push({e,score})
 }
 return matches.sort((a,b)=>b.score-a.score).map(m=>m.e)
}
/* Lucide v0.511.0 · navigation icons
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
*/
const navIcons=new Map([
 ['accessibility','<circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/>'],
 ['alarm-clock','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/><path d="M6.38 18.7 4 21"/><path d="M17.64 18.67 20 21"/>'],
 ['archive','<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>'],
 ['armchair','<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M5 18v2"/><path d="M19 18v2"/>'],
 ['arrow-left-right','<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>'],
 ['badge-check','<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>'],
 ['ban','<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>'],
 ['banknote','<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>'],
 ['bell','<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>'],
 ['bluetooth','<path d="m7 7 10 10-5 5V2l5 5L7 17"/>'],
 ['book','<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/>'],
 ['book-open','<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'],
 ['bookmark','<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>'],
 ['bot','<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>'],
 ['boxes','<path d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z"/><path d="m7 16.5-4.74-2.85"/><path d="m7 16.5 5-3"/><path d="M7 16.5v5.17"/><path d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z"/><path d="m17 16.5-5-3"/><path d="m17 16.5 4.74-2.85"/><path d="M17 16.5v5.17"/><path d="M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z"/><path d="M12 8 7.26 5.15"/><path d="m12 8 4.74-2.85"/><path d="M12 13.5V8"/>'],
 ['briefcase','<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>'],
 ['brush','<path d="m11 10 3 3"/><path d="M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z"/><path d="M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031"/>'],
 ['building-2','<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>'],
 ['calendar-check','<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>'],
 ['calendar-clock','<path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><path d="M17.5 17.5 16 16.3V14"/><circle cx="16" cy="16" r="6"/>'],
 ['calendar-days','<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>'],
 ['calendar-heart','<path d="M3 10h18V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7"/><path d="M8 2v4"/><path d="M16 2v4"/><path d="M21.29 14.7a2.43 2.43 0 0 0-2.65-.52c-.3.12-.57.3-.8.53l-.34.34-.35-.34a2.43 2.43 0 0 0-2.65-.53c-.3.12-.56.3-.79.53-.95.94-1 2.53.2 3.74L17.5 22l3.6-3.55c1.2-1.21 1.14-2.8.19-3.74Z"/>'],
 ['calendar-plus','<path d="M16 19h6"/><path d="M16 2v4"/><path d="M19 16v6"/><path d="M21 12.598V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.5"/><path d="M3 10h18"/><path d="M8 2v4"/>'],
 ['calendar-sync','<path d="M11 10v4h4"/><path d="m11 14 1.535-1.605a5 5 0 0 1 8 1.5"/><path d="M16 2v4"/><path d="m21 18-1.535 1.605a5 5 0 0 1-8-1.5"/><path d="M21 22v-4h-4"/><path d="M21 8.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4.3"/><path d="M3 10h4"/><path d="M8 2v4"/>'],
 ['calendar-x','<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m14 14-4 4"/><path d="m10 14 4 4"/>'],
 ['camera','<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>'],
 ['chart-column','<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>'],
 ['chart-no-axes-combined','<path d="M12 16v5"/><path d="M16 14v7"/><path d="M20 10v11"/><path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"/><path d="M4 18v3"/><path d="M8 14v7"/>'],
 ['chart-pie','<path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"/><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>'],
 ['circle-check','<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'],
 ['circle-help','<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>'],
 ['circle-pause','<circle cx="12" cy="12" r="10"/><line x1="10" x2="10" y1="15" y2="9"/><line x1="14" x2="14" y1="15" y2="9"/>'],
 ['circle-play','<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>'],
 ['circle-user-round','<path d="M18 20a6 6 0 0 0-12 0"/><circle cx="12" cy="10" r="4"/><circle cx="12" cy="12" r="10"/>'],
 ['circle-x','<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>'],
 ['clipboard-check','<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>'],
 ['clipboard-pen','<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5.5"/><path d="M4 13.5V6a2 2 0 0 1 2-2h2"/><path d="M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>'],
 ['cloud','<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>'],
 ['code','<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>'],
 ['columns-2','<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 3v18"/>'],
 ['compass','<path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/><circle cx="12" cy="12" r="10"/>'],
 ['contact','<path d="M16 2v2"/><path d="M7 22v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/><path d="M8 2v2"/><circle cx="12" cy="11" r="3"/><rect x="3" y="4" width="18" height="18" rx="2"/>'],
 ['copy','<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'],
 ['cpu','<path d="M12 20v2"/><path d="M12 2v2"/><path d="M17 20v2"/><path d="M17 2v2"/><path d="M2 12h2"/><path d="M2 17h2"/><path d="M2 7h2"/><path d="M20 12h2"/><path d="M20 17h2"/><path d="M20 7h2"/><path d="M7 20v2"/><path d="M7 2v2"/><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/>'],
 ['credit-card','<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>'],
 ['database','<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>'],
 ['download','<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>'],
 ['ellipsis','<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'],
 ['eye','<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>'],
 ['factory','<path d="M12 16h.01"/><path d="M16 16h.01"/><path d="M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><path d="M8 16h.01"/>'],
 ['file-code-2','<path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m5 12-3 3 3 3"/><path d="m9 18 3-3-3-3"/>'],
 ['file-pen','<path d="M12.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v9.5"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>'],
 ['file-search','<path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M4.268 21a2 2 0 0 0 1.727 1H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3"/><path d="m9 18-1.5-1.5"/><circle cx="5" cy="14" r="3"/>'],
 ['file-text','<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>'],
 ['files','<path d="M20 7h-3a2 2 0 0 1-2-2V2"/><path d="M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z"/><path d="M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8"/>'],
 ['flag','<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>'],
 ['folder','<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>'],
 ['folder-open','<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>'],
 ['folder-search','<path d="M10.7 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v4.1"/><path d="m21 21-1.9-1.9"/><circle cx="17" cy="17" r="3"/>'],
 ['gauge','<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>'],
 ['gift','<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>'],
 ['git-branch','<line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>'],
 ['git-compare','<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><path d="M11 18H8a2 2 0 0 1-2-2V9"/>'],
 ['globe','<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'],
 ['hammer','<path d="m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9"/><path d="m18 15 4-4"/><path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"/>'],
 ['headset','<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M21 16v2a4 4 0 0 1-4 4h-5"/>'],
 ['heart','<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'],
 ['history','<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>'],
 ['house','<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'],
 ['id-card','<path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/>'],
 ['image','<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'],
 ['images','<path d="M18 22H4a2 2 0 0 1-2-2V6"/><path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18"/><circle cx="12" cy="8" r="2"/><rect width="16" height="16" x="6" y="2" rx="2"/>'],
 ['import','<path d="M12 3v12"/><path d="m8 11 4 4 4-4"/><path d="M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4"/>'],
 ['inbox','<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>'],
 ['key-round','<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>'],
 ['laptop','<path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"/><path d="M20.054 15.987H3.946"/>'],
 ['layers','<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>'],
 ['layout-grid','<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'],
 ['life-buoy','<circle cx="12" cy="12" r="10"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/><circle cx="12" cy="12" r="4"/>'],
 ['link','<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'],
 ['list-checks','<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>'],
 ['lock','<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'],
 ['log-in','<path d="m10 17 5-5-5-5"/><path d="M15 12H3"/><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>'],
 ['mail','<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>'],
 ['mail-open','<path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"/><path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"/>'],
 ['map','<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>'],
 ['map-pin','<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'],
 ['megaphone','<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>'],
 ['message-circle','<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'],
 ['message-square','<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'],
 ['messages-square','<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>'],
 ['mic','<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>'],
 ['minus','<path d="M5 12h14"/>'],
 ['monitor','<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>'],
 ['music','<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'],
 ['network','<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>'],
 ['notebook-pen','<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>'],
 ['package','<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/>'],
 ['palette','<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>'],
 ['panels-top-left','<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>'],
 ['pen-tool','<path d="M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z"/><path d="m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18"/><path d="m2.3 2.3 7.286 7.286"/><circle cx="11" cy="11" r="2"/>'],
 ['phone','<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>'],
 ['plus','<path d="M5 12h14"/><path d="M12 5v14"/>'],
 ['presentation','<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>'],
 ['printer','<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>'],
 ['puzzle','<path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z"/>'],
 ['qr-code','<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>'],
 ['radio','<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>'],
 ['receipt','<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>'],
 ['refresh-cw','<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>'],
 ['reply','<path d="M20 18v-2a4 4 0 0 0-4-4H4"/><path d="m9 17-5-5 5-5"/>'],
 ['rocket','<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>'],
 ['route','<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>'],
 ['scale','<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>'],
 ['search','<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>'],
 ['send','<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>'],
 ['server','<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>'],
 ['settings','<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'],
 ['share-2','<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>'],
 ['shield','<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'],
 ['shield-check','<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>'],
 ['shopping-cart','<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>'],
 ['sliders-horizontal','<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>'],
 ['smartphone','<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>'],
 ['sparkles','<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>'],
 ['star','<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>'],
 ['tags','<path d="m15 5 6.3 6.3a2.4 2.4 0 0 1 0 3.4L17 19"/><path d="M9.586 5.586A2 2 0 0 0 8.172 5H3a1 1 0 0 0-1 1v5.172a2 2 0 0 0 .586 1.414L8.29 18.29a2.426 2.426 0 0 0 3.42 0l3.58-3.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="6.5" cy="9.5" r=".5" fill="currentColor"/>'],
 ['target','<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'],
 ['terminal','<path d="M12 19h8"/><path d="m4 17 6-6-6-6"/>'],
 ['ticket','<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>'],
 ['timer','<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>'],
 ['trash-2','<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>'],
 ['truck','<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>'],
 ['undo-2','<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>'],
 ['upload','<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>'],
 ['user-round','<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>'],
 ['user-round-pen','<path d="M2 21a8 8 0 0 1 10.821-7.487"/><path d="M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/><circle cx="10" cy="8" r="5"/>'],
 ['users','<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>'],
 ['video','<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>'],
 ['wallet','<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>'],
 ['wifi','<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>'],
 ['workflow','<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>'],
 ['wrench','<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'],
 ['zoom-in','<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>'],
])

const chapterIcons=new Map((chapters||[]).map(ch=>[ch.title,ch.icon]))
// Only bundled geometry can reach the SVG. Project data selects a name.
function navIcon(name,fallback='file-text'){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24')
 svg.setAttribute('aria-hidden','true')
 svg.setAttribute('focusable','false')
 svg.innerHTML=navIcons.get(name)||navIcons.get(fallback)
 return svg
}
let area=''
function drawer(open){
 document.body.classList.toggle('open',open)
 byId('menu').setAttribute('aria-expanded',String(open))
 byId('shade').hidden=!open
}
byId('menu').onclick=()=>{drawer(true);search.focus()}
byId('shade').onclick=()=>drawer(false)
function navigation(){
 const q=normalize(search.value)
 const top=link(overview,'home')
 top.prepend(navIcon('house'))
 if(entry===overview)top.setAttribute('aria-current','page')
 nav.replaceChildren(top)
 if(q){
  const results=resultsFor(q)
  if(!results.length){nav.append(element('p','No matching features'));return}
  function result(e){
   const a=link(e)
   a.replaceChildren(navIcon(e.icon),element('span',e.title),element('small',groups(e).join(' · ')))
   a.onclick=()=>{area=groups(e).find(g=>terms(g)===terms(q))||groups(e)[0]}
   nav.append(a)
  }
  results.forEach(result)
  // When a phrase identifies one step, offer its linked next steps too.
  if(results.length===1){
   const words=terms(q).split(' ')
   const overlap=e=>words.filter(w=>index.get(e).labels.some(s=>s.includes(w))).length
   const next=(results[0].related||[]).map(id=>pages.get(id)).filter(Boolean).sort((a,b)=>overlap(b)-overlap(a))
   if(next.length){nav.append(element('h4','Related topics'));next.forEach(result)}
  }
  return
 }
 for(const [name,items] of areas){
  const block=element('details','')
  block.open=expanded.has(name)
  block.ontoggle=()=>{if(block.isConnected)block.open?expanded.add(name):expanded.delete(name)}
  const summary=element('summary',name)
  summary.prepend(navIcon(chapterIcons.get(name),'layers'))
  summary.append(element('small',String(items.length)))
  block.append(summary)
  for(const e of items){
   const a=link(e)
   a.prepend(navIcon(e.icon))
   a.onclick=()=>{area=name}
   if(area===name){
    if(e===entry)a.setAttribute('aria-current','page')
    if(e.id===entry.parent)a.setAttribute('aria-current','location')
   }
   block.append(a)
  }
  nav.append(block)
 }
}
search.oninput=()=>{navigation();nav.scrollTop=0}
search.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing&&normalize(search.value)){
  e.preventDefault()
  nav.querySelector('.topic')?.click()
 }
}
document.addEventListener('keydown',e=>{
 if(byId('dev').open)return
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
  e.preventDefault();if(matchMedia('(max-width:760px)').matches)drawer(true)
  search.focus();search.select()
 }
 if(e.key==='Escape'){
  if(search.value){search.value='';navigation()}
  else{drawer(false);search.blur()}
 }
})
function state(){
 const item=states.find(s=>s.id===request)
 byId('review').hidden=!item
 statusLine.textContent=item?'Chat · '+item.status:request?'Draft ready for review':'Review the draft before sending.'
}
// Go checks all generated markup before saving. Keep the same inert subset
// when displaying later edits to a project-owned design.
function authored(content){
 const template=document.createElement('template')
 template.innerHTML=content
 const tags='h2 h3 h4 p strong b em i small br ul ol li dl dt dd table thead tbody tr th td caption blockquote aside section div span figure figcaption details summary a'.split(' ')
 for(const el of template.content.querySelectorAll('*')){
  if(!tags.includes(el.localName)||el.namespaceURI!=='http://www.w3.org/1999/xhtml'){el.remove();continue}
  for(const a of [...el.attributes]){
   if(a.name==='class'&&['grid','timeline','steps','example','callout','tabs','sequence','metrics','compare','flow'].includes(a.value))continue
   if(a.name==='href'&&el.localName==='a'&&a.value.startsWith('#')&&(a.value==='#overview'||pages.has(a.value.slice(1))))continue
   el.removeAttribute(a.name)
  }
 }
 for(const table of template.content.querySelectorAll('table')){
  const box=make('div','tableWrap');box.tabIndex=0;table.replaceWith(box);box.append(table)
 }
 for(const box of template.content.querySelectorAll('.tabs,.sequence')){
  const panels=[...box.children]
  if(panels.length<2||!panels.every(p=>p.matches('details')&&p.firstElementChild?.matches('summary')))continue
  const bar=make('div','choices')
  const sequence=box.classList.contains('sequence')
  const counter=element('span',''),back=element('button','Previous'),next=element('button','Next')
  let current=0
  const show=i=>{
   current=i
   panels.forEach((p,j)=>{p.hidden=j!==i;p.open=true;bar.children[j].setAttribute('aria-pressed',String(j===i))})
   counter.textContent=(i+1)+' of '+panels.length+' · '+bar.children[i].textContent
   back.disabled=i===0;next.disabled=i===panels.length-1
  }
  panels.forEach((p,i)=>{
   const title=p.firstElementChild
   const b=element('button',title.textContent)
   b.onclick=()=>show(i);bar.append(b);title.hidden=true
  })
  if(sequence){
   const controls=make('div','sequenceControls')
   back.onclick=()=>show(current-1);next.onclick=()=>show(current+1)
   counter.setAttribute('aria-live','polite')
   controls.append(back,counter,next);box.append(controls)
  }
  box.prepend(bar);show(0)
 }
 return template.content
}
function directory(){
 const tiles=make('div','directory')
 for(const [name,items] of areas){
  const section=make('section','area'),h=element('h3',name)
  h.append(element('small',String(items.length).padStart(2,'0')));section.append(h)
  for(const item of items){
   const a=link(item);a.onclick=()=>{area=name};section.append(a)
  }
  tiles.append(section)
 }
 article.append(tiles)
}
let webPreview=false
function previewEntry(){
 const hero=article.firstElementChild
 hero?.querySelector('[data-preview]')?.remove()
 const route=entry.routes?.find(r=>typeof r==='string'&&/^\/(?![\\/])/.test(r))
 if(!webPreview||!route||!hero)return
 const b=element('button','Preview this screen')
 b.dataset.preview='';b.title=route
 b.onclick=()=>parent.postMessage({kind:'app:preview',route},'*')
 hero.append(b)
}
function render(){
 entry=pages.get(location.hash.slice(1))||overview
 area=entry===overview?'':groups(entry).includes(area)?area:groups(entry)[0]
 if(area)expanded.add(area)
 document.title=data.name+' · '+entry.title
 byId('crumb').textContent=(area||data.name)+'  /  '+entry.title
 const saved=read(entry.id)
 change.value=saved.text||'';request=saved.request||'';byId('copy').hidden=true
 search.value='';drawer(false);navigation();state()
 const hero=make('div',entry===overview?'hero':'intro')
 hero.append(element('small',data.status==='planned'?'Proposed · '+(area||'App Studio'):area||'App Studio'),element('h2',entry===overview?data.name:entry.title),element('p',entry.summary||''))
 article.replaceChildren(hero);previewEntry()
 if(entry.content)article.append(authored(entry.content))
 if(entry===overview&&!chapters)directory()
 if(entry.parent&&pages.has(entry.parent)){
  const parentLink=link(pages.get(entry.parent),'owner')
  parentLink.prepend('← ')
  hero.prepend(parentLink)
 }
 const actions=children.get(entry.id)||[]
 if(actions.length){
  const list=make('div','subtopics')
  for(const item of actions){
   const a=link(item,'subtopic')
   a.append(element('small',item.summary));list.append(a)
  }
  article.append(list)
 }
 if(entry.steps?.length){
  const list=element('ol','')
  for(const step of entry.steps)list.append(element('li',step))
  article.append(list)
 }
 const media=element('div','');media.className='pair'
 for(const item of entry.media||[]){
  if(!/^(?!.*\.\.)[\w ./-]+\.(png|webp|jpe?g|mp4|webm|mov)$/i.test(item.path)||item.path.startsWith('/'))continue
  const figure=element('figure',''),view=element(/\.(mp4|webm|mov)$/i.test(item.path)?'video':'img','')
  view.src=item.path;view.controls=true;view.alt=item.label
  figure.append(view,element('figcaption',item.label));media.append(figure)
 }
 article.append(media)
 const related=(entry.related||[]).map(id=>pages.get(id)).filter(e=>e&&e.id!==entry.parent&&!actions.includes(e))
 if(related.length)article.append(element('h3','Related topics'),...related.map(e=>link(e,'related')))
 nav.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(a?.hash&&a.hash===location.hash){e.preventDefault();render()}
})
byId('inspect').onclick=()=>{
 const box=byId('details');box.replaceChildren(element('p',entry.title))
 function add(title,lines){
  if(!lines?.length)return
  const list=element('ul','')
  for(const line of lines)list.append(element('li',line))
  box.append(element('h3',title),list)
 }
 add('Documentation review',reviewIssues)
 if(entry===overview){
  const passed=taskResults.filter(t=>t.passed).length
  add('Independent search checks · '+passed+' of '+taskResults.length+' passed',taskResults.map(t=>(t.passed?'Pass':'Review')+' · “'+t.query+'” → '+t.found+' · '+t.outcome+' ('+t.source+')'))
  add('Source coverage',(data.inventory?.features||[]).map(f=>f.outcome+' → '+(pages.get(f.target)?.title||'Review')+' · '+f.source))
  if(data.inventory?.partial)add('Discovery limits',['The local scan was incomplete. Review unresolved paths and conditional screens.'])
  add('Detected stack',data.inventory?.stacks)
  add('Detected routes',data.inventory?.routes)
  for(const [name,checks] of Object.entries(data.verification||{}))add(name+' · suggested checks',checks)
  add('Delivery',['Record the candidate version, change notes and test evidence for each target.','Confirm destination, recovery plan and approval before deployment. Verify the result separately.'])
 }else{
  add('Locations',entry.routes);add('Source files',entry.sources);add('Suggested checks',entry.checks);add('Evidence',entry.evidence)
 }
 byId('dev').showModal()
}
byId('close').onclick=()=>byId('dev').close()
change.oninput=()=>{request='';byId('copy').hidden=true;state();save()}
byId('review').onclick=()=>{if(hosted)parent.postMessage({kind:'studio:show',id:request},'*')}
function requestID(){
 // An embedded page can have a loopback URL without a secure parent context.
 if(crypto.randomUUID)return crypto.randomUUID()
 const bytes=crypto.getRandomValues(new Uint8Array(16))
 bytes[6]=(bytes[6]&15)|64
 bytes[8]=(bytes[8]&63)|128
 return Array.from(bytes,(v,i)=>([4,6,8,10].includes(i)?'-':'')+v.toString(16).padStart(2,'0')).join('')
}
// composer.js prepares requests and retains their original topic for later review.
window.addEventListener('message',e=>{
 if(!hosted||e.source!==parent)return
 if(e.data?.kind==='studio:states'&&Array.isArray(e.data.updates)){states=e.data.updates;state();if(webPreview!==!!e.data.webPreview){webPreview=!!e.data.webPreview;previewEntry()}}
 if(e.data?.kind==='app:actions'&&Array.isArray(e.data.actions)){
  actions=e.data.actions;presets();byId('cancel').click()
 }
 if(e.data?.kind==='app:actions-error')byId('error').textContent='Cortex could not save your changes. They are still here.'
})
byId('name').textContent=data.name
if(/^#[0-9a-f]{6}$/i.test(data.accent||''))document.documentElement.style.setProperty('--accent',data.accent)
if(data.icon?.startsWith('data:image/png;base64,'))byId('icon').append(Object.assign(element('img',''),{src:data.icon,alt:''}))
else byId('icon').textContent=data.name[0].toUpperCase()
window.onhashchange=render
render()

// Exercise the real index and actual page layout locally. Stage only inert
// fragments, without touching the user's URL, scroll position or drafts.
const taskResults=(data.tasks||[]).map(task=>{
 const hit=resultsFor(task.query)[0]
 return {...task,passed:!!task.target&&hit?.id===task.target,found:hit?.title||'No match'}
})
function reviewGuide(){
 const issues=new Set(mapIssues)
 if(data.version>=3&&data.status==='mapped'&&!taskResults.length)issues.add('No independent search checks were available.')
 for(const t of taskResults){
  if(!t.passed)issues.add('“'+t.query+'” opened '+t.found+'. Expected '+(pages.get(t.target)?.title||'a page covering this task')+'. '+t.outcome)
 }
 // Source coverage is independent of the search index and its task vocabulary.
 for(const f of data.inventory?.features||[]){
  const dest=pages.get(f.target)
  if(!dest||!dest.sources?.includes(f.source))issues.add('Check feature coverage · '+f.outcome+' ('+f.source+')')
 }
 const covered=new Set(data.entries.flatMap(e=>e.routes||[]))
 for(const path of data.inventory?.routes||[])if(!covered.has(path))issues.add('Missing route coverage · '+path)
 const links=new Set([...nav.querySelectorAll('a.topic')].map(a=>a.hash.slice(1)))
 for(const e of data.entries){
  if(!links.has(e.parent||e.id))issues.add('Missing navigation link for '+e.title)
  if((e.related||[]).some(id=>!pages.has(id)))issues.add('Broken related topic on '+e.title)
  if(resultsFor(e.title)[0]!==e)issues.add('Search cannot find '+e.title)
 }
 for(const {label,path} of data.inventory?.navigation||[]){
  if(!resultsFor(label).some(e=>e.routes?.includes(path)))issues.add('Check coverage of '+label+' on '+path)
 }
 const stage=make('div','measure')
 stage.setAttribute('aria-hidden','true')
 stage.inert=true
 for(const e of [overview,...data.entries]){
  const sample=element('article','')
  sample.append(element('h2',e.title),authored(e.content||''))
  for(const detail of sample.querySelectorAll('details')){detail.hidden=false;detail.open=true}
  sample.dataset.page=e.title
  stage.append(sample)
 }
 document.body.append(stage)
 try{
  for(const width of new Set([320,article.clientWidth||900])){
   stage.style.width=width+'px'
   for(const page of stage.children){
    if(page.scrollWidth>page.clientWidth+1)issues.add('Check page width on '+page.dataset.page)
   }
  }
 }finally{stage.remove()}
 if(document.documentElement.scrollWidth>innerWidth+1)issues.add('Check horizontal scrolling')
 return [...issues]
}
const reviewIssues=reviewGuide()
document.documentElement.dataset.guideReview=reviewIssues.length?'issues':'passed'
if(reviewIssues.length){
 const notice=make('button','reviewNotice','Studio needs review · See details')
 notice.onclick=()=>byId('inspect').click()
 document.querySelector('main').prepend(notice)
}
if(hosted)parent.postMessage({kind:'app:review',passed:!reviewIssues.length},'*')
