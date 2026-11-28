import {workspaceThemes,teacherSample} from './workspace.js';
import {campusRoomIcons} from './chat.js';

export function createWorkspaceActions({state,workspace,api,esc,icon,modal,closeModal,layout,renderPage,loadLive,loadMessages,act,toast,persist,me}) {
  const $ui=(q,r=document)=>r.querySelector(q);
  let inboxLoaded=false, inboxLoading=false;
  const seenIncoming=new Map();
  const roomFor=id=>workspace.roomList().find(r=>r.id===id);
  const isTeacher=()=>state.role==='teacher';
  const scheduleEditable=room=>room.kind!=='Direct'&&(!['Classes','Labs'].includes(room.kind)||isTeacher()||!state.user);

  function updateCounts(){
    document.querySelectorAll('[data-unread-count]').forEach(node=>{
      const count=node.dataset.unreadCount==='all'?workspace.unreadLabel():workspace.unread();
      node.textContent=count>99?'99+':String(count);
      node.hidden=!count;
    });
  }

  function refreshNotificationModal(){
    if($ui('.messages-notifications'))$ui('.messages-notifications').innerHTML=workspace.notificationContent();
  }

  function notify(title,body,room){
    toast(title+': '+body);
    if(document.hidden&&'Notification' in window&&Notification.permission==='granted'){
      try{
        const notification=new Notification(title,{body,tag:room});
        notification.onclick=()=>{window.focus();act('room',{id:room});};
      }catch{}
    }
  }

  async function syncInbox(){
    if(!state.user||inboxLoading)return;
    inboxLoading=true;
    const uid=state.user.id;
    try{
      const rows=await api('inbox');
      if(state.user?.id!==uid)return;
      let redraw=false,activeChange=false;
      for(const row of rows){
        const current=state.live.rooms.find(r=>r.id===row.id);
        const name=row.kind==='Direct'?(state.live.people.find(p=>p.id===row.peer_id)?.name||current?.name||'Direct conversation'):row.name;
        const latest=row.latest_id;
        const count=latest&&state.lastRead[row.id]===latest?0:Number(row.unread||0);
        const next={...row,name,unread:count,color:'sage',icon:campusRoomIcons[row.kind]||'chat',
          time:row.latest_at?new Date(row.latest_at).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):''};
        if(current){
          redraw ||= current.unread!==count||current.latest_id!==latest;
          Object.assign(current,next);
        }else{
          state.live.rooms.unshift({...next,messages:[]});
          redraw=true;
        }
        const inside=state.page==='messages'&&state.room===row.id&&!document.hidden;
        if(latest&&latest!==seenIncoming.get(row.id)){
          if(inside)activeChange=true;
          else if(inboxLoaded&&count)notify(name,row.preview||'New attachment',row.id);
        }
        if(latest)seenIncoming.set(row.id,latest);
      }
      state.joined=rows.map(r=>r.id);
      inboxLoaded=true;
      updateCounts();
      refreshNotificationModal();
      if(activeChange)await loadMessages();
      else if(redraw&&state.page==='messages'&&document.activeElement?.id!=='message-body')renderPage();
    }finally{inboxLoading=false;}
  }

  async function markSeen(room,msgs){
    const last=msgs.at(-1);
    if(!last||document.hidden||state.lastRead[room.id]===last.id)return;
    await api('inbox/read',{room_id:room.id,message_id:last.id});
    state.lastRead[room.id]=last.id;
    if(room.latest_id&&room.latest_id!==last.id)return;
    room.unread=0;
    const indicator=$ui('[data-action="select-room"][data-id="'+room.id+'"] .unread-pill');
    if(indicator)indicator.hidden=true;
    updateCounts();
    refreshNotificationModal();
  }

  function switchTheme(theme){
    if(!Object.hasOwn(workspaceThemes,theme))return;
    state.theme=theme;
    document.documentElement.dataset.theme=theme;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content',workspaceThemes[theme][1]);
    try{localStorage.setItem('bc:theme',JSON.stringify(theme));}catch{}
  }

  function groupDialog(room){
    const restricted=state.user&&!isTeacher()&&['Classes','Labs'].includes(room?.kind);
    const creates=room?.kind==='Direct'||restricted;
    const members=(state.user?state.live.people:state.demoPeople).filter(p=>p.id!==(state.user?.id||(isTeacher()?teacherSample.id:null)));
    const existing=room?.kind==='Direct'?[room.peer_id]:room?(room.memberIds||state.live.members?.filter(m=>m.room_id===room.id).map(m=>m.user_id)||[]):[];
    const choices=members.filter(p=>!existing.includes(p.id));
    const addExisting=Boolean(room&&!creates);
    const hint=room?.kind==='Direct'?'Starts a new group with this person. The original conversation stays private.':restricted?'Your teacher manages the class roster. You can start a separate group with classmates.':'';
    modal(room?'Add people':'Create a group',`<p class="modal-subtitle">${esc(hint||'Choose the campus members who can open this group.')}</p>
      <form id="group-form" data-room="${esc(room?.id||'')}" data-append="${addExisting}" data-request-id="${crypto.randomUUID()}">
      ${addExisting?'':'<label>Group name<input name="name" required maxlength="70" placeholder="e.g. AI & ML project"></label>'}
      ${choices.length?`<label>Find members<input type="search" id="group-search" placeholder="Search campus members"></label>
      <fieldset class="group-members"><legend>Choose members</legend><div>${choices.map(p=>`<label class="group-option" data-member-name="${esc(p.name.toLowerCase())}"><input type="checkbox" name="member" value="${esc(p.id)}"><span><strong>${esc(p.name)}</strong><small>${esc(p.role)} · ${esc(p.branch)}</small></span></label>`).join('')}</div></fieldset>`:'<p>No other members are available to add.</p>'}
      <p class="form-error" role="alert"></p><button class="primary full" ${choices.length?'':'disabled'} type="submit">${icon('group')} ${addExisting?'Add members':'Create group'}</button></form>`);
  }

  function scheduleDialog(room){
    const editable=scheduleEditable(room);
    const current=room.schedule||'';
    modal(esc(room.name)+' schedule',`<p class="modal-subtitle">${state.user?'Weekly class or group timings.':'Sample timetable for this demo.'}</p>
      ${editable?`<form id="schedule-form" data-room="${esc(room.id)}"><label>Days, time and location<textarea name="schedule" rows="4" maxlength="350" placeholder="Mon & Wed · 10:00–11:00 · A-204">${esc(current)}</textarea></label><p class="form-error" role="alert"></p><button type="submit" class="primary full">Save schedule ${icon('check')}</button></form>`:`<p class="schedule-lines">${esc(current||'Your teacher has not posted the schedule yet.')}</p>`}`);
  }

  async function fileBase64(file){
    const bytes=new Uint8Array(await file.arrayBuffer());
    let text='';
    for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(text);
  }

  async function handleAction(action,data){
    if(action==='theme-picker'){modal('Choose your theme',workspace.themeChoices());return true;}
    if(action==='set-theme'){switchTheme(data.theme);layout();modal('Choose your theme',workspace.themeChoices());return true;}
    if(action==='notifications'){modal('Notifications','<div class="messages-notifications">'+workspace.notificationContent()+'</div>');return true;}
    if(action==='notification-room'){
      closeModal();await act('room',{id:data.id});return true;
    }
    if(action==='demo-notification'&&!state.user){
      const demo=state.rooms.find(r=>r.kind==='Labs')||state.rooms[0];
      if(!demo)return true;
      const body='I’ve added a note for the next lab. Can everyone take a look?';
      demo.messages.push({name:'Rohan Mehta',body,time:'Just now'});
      demo.preview=body;demo.unread=(demo.unread||0)+1;
      persist('rooms');updateCounts();refreshNotificationModal();
      if(state.page==='messages')renderPage();
      notify(demo.name,'New demo message',demo.id);
      return true;
    }
    if(action==='enable-notifications'){
      const permission='Notification' in window?await Notification.requestPermission():'unsupported';
      toast(permission==='granted'?'Desktop alerts are on.':'In-app alerts are still available.');
      return true;
    }
    if(action==='make-group'||action==='add-people'){
      const room=data.id?roomFor(data.id):null;
      if(!data.id||room)groupDialog(room);
      return true;
    }
    if(action==='schedule'){const room=roomFor(data.id);if(room)scheduleDialog(room);return true;}
    if(action==='pick-file'){$ui('#chat-file')?.click();return true;}
    if(action==='discard-file'){delete state.chatFiles[state.room];renderPage();$ui('#message-body')?.focus();return true;}
    return false;
  }

  async function handleForm(form,data){
    if(form.id==='group-form'){
      const room=roomFor(form.dataset.room);
      const picked=[...new FormData(form).getAll('member')];
      if(!picked.length||picked.length>30)throw new Error('Choose between 1 and 30 people.');
      const append=form.dataset.append==='true';
      const name=(data.name||'').trim();
      if(!append&&!name)throw new Error('Enter a group name.');
      const members=[...new Set([...picked,...(room?.kind==='Direct'&&room.peer_id?[room.peer_id]:[])])];
      if(members.length>30)throw new Error('Choose up to 29 more people for this group.');
      let id=room?.id;
      if(state.user){
        if(append)await api('groups/members',{room_id:id,members});
        else ({id}=await api('groups',{name,members,request_id:form.dataset.requestId}));
        await loadLive();
      }else{
        if(append)room.memberIds=[...new Set([...(room.memberIds||[]),...members])];
        else{
          id='group-'+form.dataset.requestId;
          state.rooms.unshift({id,name,kind:'Group',color:'sage',icon:'group',memberIds:members,messages:[],description:'Private campus group.'});
          state.joined.push(id);persist('joined');
        }
        persist('rooms');
      }
      closeModal();
      await act('room',{id});
      toast(append?'Members added.':'Group created.');
      return true;
    }
    if(form.id==='schedule-form'){
      const room=roomFor(form.dataset.room);
      if(!room)return true;
      const schedule=data.schedule.trim();
      if(state.user)await api('rooms/schedule',{room_id:room.id,schedule});
      room.schedule=schedule;
      if(!state.user)persist('rooms');
      closeModal();renderPage();toast('Schedule saved.');
      return true;
    }
    if(form.id==='message-form'){
      const room=roomFor(state.room);
      if(!room)return true;
      const file=state.chatFiles[room.id];
      const body=data.body.trim();
      if(!body&&!file)return true;
      const attachment=file?{name:file.name,bytes:file.size,base64:await fileBase64(file)}:null;
      if(state.user){
        await api(attachment?'attachments':'messages',{room_id:room.id,body,...(attachment||{})});
        delete state.chatFiles[room.id];delete state.messageDrafts[room.id];form.reset();
        await loadMessages();
      }else{
        const message={name:me().name,body,attachment,mine:true,time:new Date().toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})};
        const previousPreview=room.preview;
        room.messages.push(message);
        room.preview='You: '+(body||file.name);
        try{persist('rooms');}catch{
          room.messages.pop();room.preview=previousPreview;
          throw new Error('Demo storage is full. Choose a smaller attachment.');
        }
        delete state.chatFiles[room.id];delete state.messageDrafts[room.id];renderPage();
        const history=$ui('#chat-history');if(history)history.scrollTop=history.scrollHeight;
      }
      return true;
    }
    return false;
  }

  function selectFile(file){
    if(!file)return;
    if(!file.size||file.size>3*1024*1024){toast('Choose a nonempty file up to 3 MB.');return;}
    state.chatFiles[state.room]=file;
    renderPage();$ui('#message-body')?.focus();
  }

  function searchMembers(value){
    const query=value.trim().toLowerCase();
    document.querySelectorAll('[data-member-name]').forEach(label=>{label.hidden=!label.dataset.memberName.includes(query);});
  }

  return {handleAction,handleForm,syncInbox,markSeen,switchTheme,selectFile,searchMembers,updateCounts};
}
