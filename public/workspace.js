import {campusFallback} from './campus-cover.js';
export const workspaceThemes = {
  campus:['Campus','#0756a6'],
  dark:['Dark','#91bdfa'],
  red:['Red','#a1253c'],
  pink:['Pink','#a12a68'],
  blue:['Blue','#3156c7'],
  green:['Green','#167146'],
  purple:['Purple','#6c3aa6'],
};
export const workspaceIcons = {
  cap:'M2 8l10-5 10 5-10 5-10-5zm4 2.2V16c3 3 9 3 12 0v-5.8m4-2.2v7',
  teacher:'M4 3h16v12H4zm8 12v6m-4 0h8M8 8h8m-8 3h5',
  phone:'M4 3h4l2 5-2.5 2.5a16 16 0 0 0 6 6L16 14l5 2v4a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1z',
  video:'M3 6h12v12H3zm12 4 6-3v10l-6-3',
  mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-4 0h8',
  group:'M15 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20-9h-6m3-3v6M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z',
  megaphone:'M3 10v5h4l10 4V5L7 10H3zm4 5 2 6m11-12v6',
  book:'M3 5a8 8 0 0 1 9 2 8 8 0 0 1 9-2v13a8 8 0 0 0-9 2 8 8 0 0 0-9-2zm9 2v13',
};
export const teacherSample = {
  id:'p-teacher', name:'Dr. Kavya Rao', full_name:'Dr. Kavya Rao', branch:'CSE', year:0,
  color:'blue', skills:['Python','Machine Learning'], bio:'Faculty demo profile',
  role:'Teacher',
};

export function createWorkspaceViews({state,esc,icon,avatar,me}) {
  const isTeacher=()=>state.role==='teacher';
  const roles=()=>isTeacher()?'Teacher':'Student';
  const themeNames=Object.keys(workspaceThemes);
  const logo=()=>`<span class="university-logo"><img src="https://cdn.brandfetch.io/idL0iiDko5/w/447/h/80/theme/dark/logo.png?c=1bxid64Mup7aczewSAYMX&amp;t=1790247392046" alt="Bennett University · NAAC Grade A+"><span class="logo-fallback" aria-hidden="true">Bennett University <small>THE TIMES GROUP</small></span></span>`;
  const photo=()=>`<div class="campus-photograph"><img class="campus-backup" src="${campusFallback}" alt=""><img class="campus-photo" src="https://images.timesnownews.com/thumb/msid-101541951,thumbsize-182758,width-1280,height-720,resizemode-75/101541951.jpg" alt="Bennett University campus" referrerpolicy="no-referrer"></div>`;
  const themeButton=()=>`<button class="icon-btn theme-control" data-action="theme-picker" aria-label="Change theme" title="Change theme">${icon('palette')}</button>`;
  const nameFor=room=>room?.name||'Campus conversation';
  const roomList=()=>state.user?state.live.rooms.filter(room=>state.joined.includes(room.id)):state.rooms;
  const unread=()=>roomList().reduce((total,room)=>total+Number(room.unread||0),0);
  const unreadLabel=()=>unread()+state.incoming.length;

  function login(){
    const teacher=state.loginRole==='teacher';
    const selected=teacher?'Teacher':'Student';
    const signup=state.signup;
    return `<main id="main" class="portal">
      <section class="portal-story" aria-label="Bennett Connect">
        ${photo()}<div class="portal-shade"></div>
        <div class="portal-identity">${logo()}<div><strong>Bennett Connect</strong><span>Campus community</span></div></div>
        <div class="portal-copy"><h1>Campus life,<br><em>all together.</em></h1><p>Find your people, open your class groups, and keep up with campus from one place.</p></div>
        <div class="portal-location">${icon('pin')} Bennett University, Greater Noida</div>
      </section>
      <section class="portal-access">
        <div class="portal-settings">${themeButton()}</div>
        <div class="portal-form">
          <h2>${signup?'Create your account':selected+' login'}</h2>
          <p>Use your verified Bennett University email.</p>
          <div class="role-tabs" aria-label="Account type">
            ${['student','teacher'].map(role=>`<button type="button" data-action="login-role" data-role="${role}" aria-pressed="${state.loginRole===role}">${icon(role==='teacher'?'teacher':'cap')} ${role==='teacher'?'Teacher':'Student'}</button>`).join('')}
          </div>
          <form id="auth-form" data-signup="${signup}">
            ${signup?'<label>Full name<input required name="name" maxlength="80" autocomplete="name" placeholder="Your full name"></label>':''}
            <label>University email<input type="email" name="email" required autocomplete="email" placeholder="you@bennett.edu.in"></label>
            <label>Password<input type="password" name="password" required minlength="8" autocomplete="${signup?'new-password':'current-password'}" placeholder="Enter your password"></label>
            <p class="form-error" role="alert"></p>
            <button class="primary full" type="submit">${signup?'Create account':'Sign in as '+selected} ${icon('arrow')}</button>
          </form>
          ${teacher?'<p class="portal-note">Teacher access requires an approved faculty email.</p>':''}
          <button class="text-btn portal-switch" type="button" data-action="${signup?'auth':'signup'}">${signup?'Back to sign in':'Create an account'}</button>
          <div class="portal-demo"><button class="secondary full" type="button" data-action="start-demo">Try the ${selected.toLowerCase()} demo ${icon('arrow')}</button><small>Explore with sample data. No account needed.</small></div>
        </div>
      </section></main>`;
  }

  function hero(){
    const teacher=isTeacher();
    return `<section class="hero campus-hero">${photo()}<div class="campus-hero-shade"></div>
      <div class="hero-copy"><div class="hero-role">${icon(teacher?'teacher':'cap')} ${roles()} dashboard</div>
      <h1>${teacher?'Your classes.<br><em>One place.</em>':'Your campus,<br><em>closer than ever.</em>'}</h1>
      <p>${teacher?'Share announcements, organise class groups, and connect with students.':'Pick up the conversation, meet someone new, or find your next opportunity.'}</p>
      <div class="campus-hero-actions"><button class="primary" data-action="${teacher?'announcement':'go'}" data-page="messages">${teacher?'Post an announcement':'Open Messages'} ${icon('arrow')}</button>
      <button class="hero-secondary" data-action="${teacher?'make-group':'go'}" data-page="opportunities">${teacher?'Create a group':'Find opportunities'} ${icon(teacher?'group':'briefcase')}</button></div></div>
      <span class="hero-campus-label">${icon('pin')} Bennett University</span></section>`;
  }

  function teacherTools(){
    const count=roomList().filter(r=>['Classes','Labs','Group'].includes(r.kind)).length;
    const actions=[
      ['megaphone','Announcements','Post campus or class updates','announcement',''],
      ['book','Class & lab chats',count+' joined spaces','go','messages'],
      ['group','Create a group','Add students or faculty','make-group',''],
    ];
    return `<section class="teacher-tools" aria-label="Teacher shortcuts">${actions.map(([i,name,sub,action,page])=>`<button class="teacher-tool card" data-action="${action}" data-page="${page}"><span class="tool-icon">${icon(i)}</span><span><strong>${name}</strong><small>${sub}</small></span>${icon('chevron')}</button>`).join('')}</section>`;
  }

  function themeChoices(){
    return `<div class="theme-choices">${themeNames.map(key=>{
      const [name]=workspaceThemes[key];
      return `<button class="theme-choice" aria-pressed="${state.theme===key}" data-action="set-theme" data-theme="${key}"><span class="theme-swatch swatch-${key}"></span><strong>${name}</strong>${state.theme===key?icon('check'):''}</button>`;
    }).join('')}</div>`;
  }

  function notificationContent(){
    const rooms=roomList().filter(r=>Number(r.unread)>0);
    const messages=rooms.map(r=>`<button class="notification-row" data-action="notification-room" data-id="${esc(r.id)}"><span class="tool-icon">${icon('chat')}</span><span><strong>${esc(nameFor(r))}</strong><small>${esc(r.preview||'New messages')}</small></span><strong class="unread-pill">${Number(r.unread)}</strong></button>`);
    const requests=state.incoming.map(c=>{
      const p=state.live.people.find(p=>p.id===c.requester_id);
      return `<div class="request-card"><strong>${esc(p?.name || 'Campus member')}</strong><p class="quiet">Sent you a connection request.</p><div class="modal-actions"><button class="primary" data-action="respond" data-id="${esc(c.id)}" data-status="accepted">Accept</button><button class="secondary" data-action="respond" data-id="${esc(c.id)}" data-status="declined">Decline</button></div></div>`;
    });
    return `<div class="notification-list">${[...messages,...requests].join('')||'<p class="quiet">You’re all caught up.</p>'}</div>
      <div class="modal-actions">${state.user?'<button class="secondary" data-action="enable-notifications">Enable desktop alerts</button>':'<button class="secondary" data-action="demo-notification">Receive a demo message</button>'}</div>`;
  }

  return {logo,themeButton,roles,login,hero,teacherTools,themeChoices,notificationContent,roomList,unread,unreadLabel};
}
