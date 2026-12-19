// Keep the reader's own fields and handlers. Only the controls around them change.
window.GuideComposer = function ({field, tools, send, hint, extra, label, action, toolsLabel}) {
 const dock=document.createElement('div')
 dock.className='gs-ui gs-dock'
 const bar=field.form||document.createElement('div')
 bar.classList.add('gs-bar')
 const icon=path=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
 const more=document.createElement('button')
 more.type='button'
 more.className='gs-more'
 more.title=toolsLabel
 more.setAttribute('aria-label',toolsLabel)
 more.setAttribute('aria-controls',tools.id)
 more.innerHTML=icon('M4 12h16M12 4v16')
 field.rows=1
 field.placeholder='Ask for a section, feature or change…'
 field.setAttribute('aria-label',label)
 send.classList.add('gs-go')
 send.title=action
 send.setAttribute('aria-label',action)
 send.innerHTML=icon('M12 20V4M5 11l7-7 7 7')
 tools.classList.add('gs-tray')
 hint.classList.add('gs-hint')
 dock.append(tools,hint)
 if(extra)dock.append(extra)
 bar.replaceChildren(more,field,send)
 dock.append(bar)
 document.body.append(dock)

 function toggle(open){
  tools.hidden=!open
  more.setAttribute('aria-expanded',String(open))
  if(open&&extra)extra.hidden=true
 }
 toggle(false)
 more.onclick=()=>{
  toggle(tools.hidden)
  if(!tools.hidden){
   const controls=tools.querySelectorAll('button,input,textarea,select')
   Array.from(controls).find(el=>!el.disabled&&el.getClientRects().length)?.focus()
  }
 }
 function close(){
  toggle(false)
  if(extra)extra.hidden=true
 }
 document.addEventListener('pointerdown',e=>{if(!dock.contains(e.target))close()})
 dock.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   e.stopPropagation()
   if(!tools.hidden||extra&&!extra.hidden){close();more.focus()}
   else e.target.blur()
  }
 })
 field.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
   e.preventDefault()
   if(!e.repeat)send.click()
  }
 })
 send.addEventListener('click',()=>toggle(false),true)
 function fit(){
  field.style.height='auto'
  field.style.height=Math.min(128,field.scrollHeight)+'px'
 }
 field.addEventListener('input',fit)
 field.addEventListener('focus',fit)
 window.addEventListener('resize',fit)
 window.addEventListener('hashchange',()=>{close();fit()})
 fit()
 const resize=new ResizeObserver(()=>{
  document.documentElement.style.setProperty('--dock-height',dock.offsetHeight+'px')
 })
 resize.observe(dock)
 return {toggle,fit}
}

// Saved requests are separate from the unfinished text for each topic.
// The Designer uses the same tray, with its own chat and scope controls.
window.GuideComposer.history = function (tools,storageKey,actions) {
 const list=document.createElement('section')
 list.className='gs-history'
 list.setAttribute('aria-label','Saved requests')
 tools.append(list)
 let records=[]
 try{
  const items=JSON.parse(localStorage.getItem(storageKey))
  if(Array.isArray(items))records=items.filter(r=>r&&typeof r.text==='string'&&typeof r.topic==='string'&&
   typeof r.page==='string'&&/^[a-f0-9-]{36}$/.test(r.id))
 }catch{}
 let temporary=false
 function draw(){
  list.replaceChildren()
  list.hidden=!records.length&&!temporary
  if(records.length){
   const heading=document.createElement('h3')
   heading.textContent='Saved requests'
   list.append(heading)
  }
  if(temporary)list.append('Storage unavailable. Changes will only last until this page closes.')
  for(const record of records){
   const row=document.createElement('div'),title=document.createElement('small')
   const body=document.createElement('div'),buttons=document.createElement('div')
   row.className='gs-saved'
   title.textContent=record.topic
   body.textContent=record.text
   buttons.className='gs-row'
   function button(name,act){
    const b=document.createElement('button')
    b.type='button'
    b.textContent=name
    b.onclick=()=>act(record)
    buttons.append(b)
   }
   for(const [name,act] of Object.entries(actions))button(name,act)
   button('Dismiss',()=>{
    records=records.filter(r=>r.id!==record.id)
    persist()
   })
   row.append(title,body,buttons)
   list.append(row)
  }
 }
 function persist(){
  try{localStorage.setItem(storageKey,JSON.stringify(records));temporary=false}
  catch{temporary=true}
  draw()
 }
 draw()
 return {
  find:id=>records.find(r=>r.id===id),
  add(record){
   if(!records.some(r=>r.id===record.id)){
    records.unshift(record)
    persist()
   }
   return !temporary
  }
 }
}

// Also mount on compatible project-owned readers that predate the floating bar.
;(()=>{
 if(!window.APP_GUIDE||document.querySelector('.gs-dock'))return
 const field=document.querySelector('#workspace form #change')
 const form=field?.form
 const tools=document.querySelector('#workspace #actions')
 const send=form?.querySelector('button.primary')
 const hint=form?.querySelector('.actions')
 const status=hint?.querySelector('#status')
 const extra=form?.querySelector('#copy')
 const presets=tools?.querySelector('#presets')
 if(!field||!send||!status||!extra||!presets)return
 // A dismissed copy panel should no longer tell the reader to copy visible text.
 new MutationObserver(()=>{
  if(extra.hidden&&status.textContent==='Copy this request into a project chat.')
   status.textContent='Open + to review a saved request.'
 }).observe(extra,{attributes:true,attributeFilter:['hidden']})
 const composer=window.GuideComposer({
  field,tools,send,hint,extra,label:'Ask App Studio',
  action:'Propose change',toolsLabel:'Quick requests and saved drafts'
 })
 presets.addEventListener('click',e=>{
  if(e.target.closest('button')){composer.toggle(false);composer.fit()}
 })
 // Show the resting hint only while composing. Keep errors and chat status visible.
 function syncHint(){
  hint.classList.toggle('gs-idle',['Review the draft before sending.','Draft ready for review',
   'Open + to review a saved request.'].includes(status.textContent))
 }
 new MutationObserver(syncHint).observe(status,{childList:true,characterData:true,subtree:true})
 syncHint()

 // The classic Guide reader owns the current entry, unsent text and chat ID.
 // Leave custom readers with different request handlers alone.
 if(typeof requestID!=='function'||typeof key!=='function'||typeof entry==='undefined'||!entry||
    typeof state!=='function'||typeof save!=='function'||typeof hosted!=='boolean'||
    typeof request!=='string'||typeof data==='undefined'||data!==window.APP_GUIDE)return
 const history=window.GuideComposer.history(tools,key('settings/requests'),{
  'Build it':record=>present(record,true),
  'Edit copy':editCopy,
  'Review draft':record=>present(record,false)
 })
 function present(record,build){
  composer.toggle(false)
  const id=build?requestID():record.id
  const instruction=build?
   'Build it. Implement only the reviewed request '+record.id+'. Verify the selected app targets and document the results in App Studio.':
   'Inspect the relevant implementation. Update only the proposal in Guide/design.js with alternatives, edge cases and acceptance checks. Preserve decisions, IDs and evidence. Leave the application unchanged and wait for me to say “Build it”.'
  const text=['App Studio request '+id+'.',data.name+' / '+record.topic+' ('+record.page+')',record.text,
   instruction,'[End '+id+']'].join('\n\n')
  if(hosted)parent.postMessage({kind:'studio:draft',id,title:(build?'Build · ':'')+record.topic,text},'*')
  else{
   extra.hidden=false;extra.value=text;extra.select()
   status.textContent='Copy this request into a project chat.'
  }
 }
 function editCopy(record){
  composer.toggle(false)
  function restore(){
   if(entry.id!==record.page){status.textContent='This request’s topic is no longer available.';return}
   if(field.value){
    status.textContent='Finish your current draft before editing a saved copy.'
   }else{
    field.value=record.text
    field.dispatchEvent(new Event('input',{bubbles:true}))
   }
   field.focus()
  }
  if(entry.id===record.page)return restore()
  window.addEventListener('hashchange',restore,{once:true})
  location.hash=record.page
 }
 function archive(){
  const text=field.value.trim()
  if(!text||!request)return
  const record={id:request,text,topic:entry.title,page:entry.id}
  const persisted=history.add(record)
  field.value=''
  composer.fit()
  field.blur()
  state()
  save()
  if(!persisted)status.textContent='Request saved under + for this session only.'
  return record
 }
 // Older readers kept submitted text and its request ID together. A draft
 // without an ID is still being written and must stay in the field.
 archive()
 window.addEventListener('hashchange',archive)
 send.onclick=e=>{
  e.preventDefault()
  if(!field.value.trim())return
  request=requestID()
  present(archive(),false)
 }
})()
