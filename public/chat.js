export const campusRoomIcons={Classes:'book',Labs:'flask',Communities:'users',Direct:'chat',Group:'group'};
export const campusSampleSchedule={
  r1:'Mon & Wed · 10:00–11:00 · A-204',
  r2:'Thu · 14:00–16:00 · CSE Lab 2',
};
export function attachmentSize(bytes){
  return bytes>=1048576?(bytes/1048576).toFixed(1)+' MB':Math.max(1,Math.round(bytes/1024))+' KB';
}

export function createChatViews({state,esc,icon,avatar,empty,workspace,planner,papers}){
  const tabs=['All','Classes','Labs','Groups','Communities','Direct'];

  function badge(room){
    return room.kind==='Direct'
      ?`<span class="room-avatar direct-avatar">${icon('chat')}</span>`
      :`<span class="room-avatar subject-avatar subject-${room.kind.toLowerCase()}" title="${esc(room.name)}">${esc(room.name.replace(/\s·\s.*$/,'').slice(0,28))}</span>`;
  }

  function fileLink(message){
    const a=message.attachment;
    if(!a)return '';
    const url=state.user?'/api/attachments?id='+encodeURIComponent(message.id):'data:application/octet-stream;base64,'+String(a.base64||'').replace(/[^A-Za-z0-9+/=]/g,'');
    return `<a class="message-file" href="${esc(url)}" download="${esc(a.name)}">${icon('book')}<span><strong>${esc(a.name)}</strong><small>${attachmentSize(a.bytes)}</small></span>${icon('arrow')}</a>`;
  }

  function groupBadge(room){
    const schedule=room.schedule;
    if(room.kind==='Direct')return '';
    if(!schedule&&!['Classes','Labs','Group'].includes(room.kind))return '';
    return `<button class="chat-schedule" data-action="schedule" data-id="${esc(room.id)}" title="${esc(schedule||'Schedule details')}">${icon('calendar')} <span>${esc(schedule?.split('\n')[0]||'Schedule not posted')}${!state.user&&schedule?' · Demo':''}</span></button>`;
  }

  function windowPanel(room){
    const file=state.chatFiles[room.id];
    return `<div class="chat-header">${badge(room)}
      <div class="chat-identity"><h2>${esc(room.name)}</h2><p>${room.kind==='Group'?'Private group':esc(room.kind==='Direct'?'Direct message':room.kind)}${!state.user?' · Demo':''}</p></div>
      ${groupBadge(room)}
      <div class="chat-controls">
        ${room.kind==='Direct'?`<button class="icon-btn" data-action="start-call" data-id="${esc(room.id)}" data-mode="voice" title="Voice call" aria-label="Voice call">${icon('phone')}</button>
        <button class="icon-btn" data-action="start-call" data-id="${esc(room.id)}" data-mode="video" title="Video call" aria-label="Video call">${icon('video')}</button>`:''}
        <button class="icon-btn" data-action="add-people" data-id="${esc(room.id)}" title="Add people" aria-label="Add people">${icon('group')}</button>
        <button class="icon-btn" data-action="wallpaper" data-id="${esc(room.id)}" title="Chat wallpaper" aria-label="Chat wallpaper">${icon('palette')}</button>
        <button class="icon-btn chat-info" data-action="room-info" data-id="${esc(room.id)}" title="Conversation details" aria-label="Conversation details">${icon('users')}</button>
      </div></div>
      ${planner.roomStrip(room)}<div class="chat-canvas">${papers.surface(room.id)}<div class="chat-history" id="chat-history" role="log" aria-label="Messages">
        <div class="day-divider"><span>${state.user?'Campus conversation':'Sample conversation'}</span></div>
        ${(room.messages||[]).map(m=>`<div class="message ${m.mine?'mine':''}">${m.mine?'':avatar({name:m.name,color:'peach'},'small')}<div>${m.mine?'':`<strong>${esc(m.name)}</strong>`}<div class="message-bubble">${m.body?esc(m.body):''}${fileLink(m)}</div><small>${esc(m.time||'Just now')}${m.mine?' · Sent':''}</small></div></div>`).join('')}
        ${room.messages?.length?'':'<div class="empty-chat">Start a conversation with a quick hello.</div>'}
      </div>
      </div><form class="chat-compose" id="message-form">
        <input type="file" id="chat-file" hidden>
        <button type="button" class="icon-btn attach-button" data-action="pick-file" aria-label="Attach a file" title="Attach a file">${icon('link')}</button>
        <label class="sr-only" for="message-body">Message</label><input id="message-body" name="body" placeholder="Write a message…" value="${esc(state.messageDrafts[room.id]||'')}" maxlength="3000" autocomplete="off">
        <button class="send-btn" type="submit" aria-label="Send message">${icon('send')}</button>
        ${file?`<div class="selected-file"><span>${esc(file.name)} · ${attachmentSize(file.size)}</span><button type="button" class="icon-btn" data-action="discard-file" aria-label="Remove attachment">${icon('close')}</button></div>`:''}
        <p class="form-error" role="alert"></p>
      </form>`;
  }

  function messages(){
    const search=state.search.toLowerCase();
    const list=workspace.roomList().filter(r=>
      (state.chatTab==='All'||r.kind===(state.chatTab==='Groups'?'Group':state.chatTab))&&r.name.toLowerCase().includes(search));
    const room=list.find(r=>r.id===state.room)||list[0];
    state.room=room?.id||'';
    return `<div class="page-heading message-heading"><div><h1>Messages</h1><p>Class, lab, group and direct conversations.</p></div>
      <button class="primary" data-action="make-group">${icon('group')} New group</button></div>
      <div class="chat-shell card">
        <aside class="chat-list"><div class="chat-list-title"><h2>Conversations</h2><button class="icon-btn" data-action="go" data-page="network" aria-label="Find someone to message" title="New direct message">${icon('plus')}</button></div>
        <div class="chat-tabs" aria-label="Filter conversations">${tabs.map(t=>`<button data-action="chat-tab" data-tab="${t}" aria-pressed="${state.chatTab===t}" class="${state.chatTab===t?'active':''}">${t}</button>`).join('')}</div>
        ${list.length?list.map(r=>`<button class="conversation ${room?.id===r.id?'selected':''}" data-action="select-room" data-id="${esc(r.id)}">${badge(r)}<span class="conversation-info"><strong>${esc(r.name)}</strong><small>${esc(r.preview||r.description)}</small></span><span class="conversation-meta"><small>${esc(r.time||'')}</small>${r.unread?`<b class="unread-pill">${r.unread}</b>`:''}</span></button>`).join(''):'<p class="chat-empty">No conversations match this view.</p>'}
        </aside>
        <section class="chat-window" aria-label="Current conversation">${room?windowPanel(room):empty('Start a conversation','Find a campus member or join a class, lab or community space.','Explore communities','communities')}</section>
      </div>`;
  }
  return {messages,badge};
}
