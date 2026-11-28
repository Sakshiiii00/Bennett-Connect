const reminderKinds=['Assignment','Viva','Hackathon','Project','Other'];
const academicKinds=['Assignment','Viva','Project'];
const dateFormat=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});

export function createPlanner({state,esc,icon,read,api,modal,closeModal,renderPage,toast,rooms,opps}){
  const key='planner-demo-v1';
  const owner=()=>state.user?.id || ('demo-'+state.role);
  const doneKey=()=>'planner-done-'+owner();
  const roomName=id=>rooms().find(room=>room.id===id)?.name || 'Your group';
  function demoItems(){
    let rows=read(key,null);
    if(rows)return rows;
    const next=days=>{const d=new Date();d.setUTCDate(d.getUTCDate()+days);d.setUTCHours(11,0,0,0);return d.toISOString();};
    rows=[
      {id:'demo-assignment',room_id:'r2',kind:'Assignment',title:'Submit your model evaluation notebook',due_at:next(1),details:'Include your confusion matrix and a short interpretation.'},
      {id:'demo-viva',room_id:'r1',kind:'Viva',title:'Time Series viva',due_at:next(3),details:'Revise stationarity and autocorrelation.'},
    ];
    localStorage.setItem('bc:'+key,JSON.stringify(rows));
    return rows;
  }
  const all=()=>state.user?(state.live.reminders||[]):demoItems().filter(r=>r.room_id?state.joined.includes(r.room_id):r.owner_id===owner());
  const ordered=rows=>[...rows].sort((a,b)=>Date.parse(a.due_at)-Date.parse(b.due_at));
  function dateLabel(r){
    const late=Date.parse(r.due_at)<Date.now();
    return (late?'Past due · ':'')+dateFormat.format(new Date(r.due_at))+' IST';
  }
  function item(r){
    const glyph={Assignment:'book',Viva:'mic',Hackathon:'code',Project:'briefcase',Other:'calendar'}[r.kind];
    return `<button class="agenda-row" data-action="reminder-details" data-id="${esc(r.id)}"><span class="agenda-icon kind-${r.kind.toLowerCase()}">${icon(glyph)}</span><span><small>${esc(r.kind)} · ${esc(r.room_id?roomName(r.room_id):'Personal')}</small><strong>${esc(r.title)}</strong><time datetime="${esc(r.due_at)}">${esc(dateLabel(r))}</time></span></button>`;
  }
  function panel(){
    const finished=read(doneKey(),[]);
    const rows=ordered(all().filter(r=>!finished.includes(r.id)));
    return `<section class="rail-card agenda" id="reminders" aria-label="Reminders"><div class="section-head"><h2>${icon('calendar')} Reminders</h2><button class="icon-btn" data-action="personal-reminder" aria-label="Add personal reminder">${icon('plus')}</button></div>${rows.slice(0,4).map(item).join('')||'<p class="quiet">You’re all caught up. Add your next deadline here.</p>'}<button class="rail-link" data-action="all-reminders">View all reminders ${icon('arrow')}</button></section>`;
  }
  function roomStrip(room){
    if(room.kind==='Direct')return '';
    const rows=ordered(all().filter(r=>r.room_id===room.id));
    const teacher=state.role==='teacher';
    if(!rows.length&&!teacher)return '';
    return `<div class="room-planner"><div><strong>${icon('calendar')} Group deadlines</strong>${teacher?`<button class="small-primary" data-action="group-reminder" data-id="${esc(room.id)}">${icon('plus')} Assignment or viva</button>`:''}</div>${rows.length?`<button class="text-btn" data-action="room-reminders" data-id="${esc(room.id)}">${esc(rows.find(r=>Date.parse(r.due_at)>=Date.now())?.title||rows.at(-1).title)} · View all (${rows.length})</button>`:'<small>Publish a deadline for this group.</small>'}</div>`;
  }
  function editor(room=null,opportunity=null){
    const kinds=room?academicKinds:reminderKinds;
    const selected=room?'Assignment':opportunity?'Hackathon':'Project';
    modal(room?'Post a group deadline':opportunity?'Track this hackathon':'Add a personal reminder',`<p class="modal-subtitle">${room?'Members of '+esc(room.name)+' will see this in their reminders.':opportunity?'Enter the event or submission time from your registration.':'Only you will see this reminder.'}</p><form id="planner-form" data-room="${esc(room?.id||'')}" data-opportunity="${esc(opportunity?.id||'')}" data-request="${crypto.randomUUID()}"><label>Type<select name="kind">${kinds.map(k=>`<option ${k===selected?'selected':''}>${k}</option>`).join('')}</select></label><label>Title<input name="title" required maxlength="120" value="${esc(opportunity?.title||'')}" placeholder="e.g. Submit lab notebook"></label><label>Deadline or start time (India time)<input name="due" type="datetime-local" required></label><label>Instructions or notes<textarea name="details" maxlength="2000" rows="3" placeholder="What should you prepare?"></textarea></label><p class="form-error" role="alert"></p><button class="primary full" type="submit">${room?'Publish to group':'Save reminder'}</button></form>`);
  }
  function allDialog(room){
    const rows=ordered(all().filter(r=>!room||r.room_id===room.id));
    const done=read(doneKey(),[]);
    const list=items=>items.map(item).join('')||'<p class="quiet">No reminders here.</p>';
    modal(room?esc(room.name)+' deadlines':'Your reminders',`<div class="agenda-list">${list(rows.filter(r=>!done.includes(r.id)))}${!room&&done.length?`<details><summary>Completed</summary>${list(rows.filter(r=>done.includes(r.id)))}</details>`:''}</div>${room?'':'<button class="secondary" data-action="personal-reminder">Add reminder</button>'}`);
  }
  async function action(a,d){
    if(a==='all-reminders')allDialog(null);
    else if(a==='room-reminders'){const room=rooms().find(r=>r.id===d.id);if(room)allDialog(room);}
    else if(a==='personal-reminder')editor();
    else if(a==='track-event'){const o=opps().find(o=>o.id===d.id);if(o){const previous=all().find(r=>r.opportunity_id===o.id&&!r.room_id);if(previous)await action('reminder-details',{id:previous.id});else editor(null,o);}}
    else if(a==='group-reminder'){const room=rooms().find(r=>r.id===d.id);if(state.role==='teacher'&&room&&room.kind!=='Direct')editor(room);}
    else if(a==='reminder-details'){
      const r=all().find(r=>r.id===d.id);if(!r)return true;
      const done=read(doneKey(),[]).includes(r.id);
      modal(esc(r.title),`<p class="outline-badge">${esc(r.kind)}</p><h3>${esc(dateLabel(r))}</h3><p>${esc(r.room_id?roomName(r.room_id):'Personal reminder')}</p><p class="reminder-notes">${esc(r.details||'')}</p><div class="modal-actions">${r.room_id?`<button class="secondary" data-action="open-reminder-room" data-id="${esc(r.room_id)}">Open group</button>`:''}<button class="primary" data-action="toggle-reminder" data-id="${esc(r.id)}">${done?'Mark as upcoming':'Mark as done'}</button></div>`);
    }else if(a==='toggle-reminder'){
      const done=read(doneKey(),[]);localStorage.setItem('bc:'+doneKey(),JSON.stringify(done.includes(d.id)?done.filter(x=>x!==d.id):[...done,d.id]));closeModal();renderPage();
    }else return false;
    return true;
  }
  async function submit(form,d){
    if(form.id!=='planner-form')return false;
    const room=form.dataset.room||null;
    if(room&&(state.role!=='teacher'||!rooms().some(r=>r.id===room&&r.kind!=='Direct')))throw new Error('Choose a group you teach.');
    const due=new Date(d.due+':00+05:30');
    if(!d.title.trim()||!Number.isFinite(due.getTime())||due.getTime()<=Date.now())throw new Error('Add a title and choose a future date and time.');
    if(!(room?academicKinds:reminderKinds).includes(d.kind))throw new Error('Choose a reminder type.');
    const record={id:form.dataset.request,room_id:room,kind:d.kind,title:d.title.trim(),details:d.details.trim(),due_at:due.toISOString(),opportunity_id:form.dataset.opportunity||null};
    if(state.user){await api('reminders',record);state.live.reminders=await api('reminders');}
    else{
      const rows=demoItems();
      if(!rows.some(r=>r.id===record.id))rows.push({...record,owner_id:owner()});
      localStorage.setItem('bc:'+key,JSON.stringify(rows));
    }
    closeModal();renderPage();toast(room?'Published to the group and its members’ reminders.':'Personal reminder saved.');
    return true;
  }
  return {panel,roomStrip,action,submit};
}
