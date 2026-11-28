import {demoProfile,people,initialPosts,opportunities,rooms as seedRooms} from './data.js';
import {matchOpportunity,draftIntroduction} from './matching.js';
import {classifyCampusQuestion} from './campus-model.js';
import {createWorkspaceViews,workspaceThemes,workspaceIcons,teacherSample} from './workspace.js';
import {createChatViews,campusRoomIcons,campusSampleSchedule} from './chat.js';
import {createWorkspaceActions} from './interactions.js';
import {createPlanner} from './planner.js';
import {createWallpapers} from './wallpapers.js';
import {createCampusCaller} from './calls.js';
const $=(q,r=document)=>r.querySelector(q);
const esc=v=>String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8m6 10v-2a4 4 0 0 0-3-3.87M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',chat:'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7A8.4 8.4 0 0 1 4 11.5a8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z',briefcase:'M8 6V3h8v3M3 7h18v14H3zM3 12a25 25 0 0 0 18 0M12 11v4',compass:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M16 8l-3 5-5 3 3-5z',bookmark:'M5 21V3h14v18l-7-4z',search:'m21 21-4.5-4.5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',arrow:'M5 12h14m-5-5 5 5-5 5',chevron:'m9 5 7 7-7 7',plus:'M12 5v14M5 12h14',check:'m5 12 4 4L19 6',heart:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8',share:'M18 8a3 3 0 1 0-3-3 3 3 0 0 0 3 3M18 22a3 3 0 1 0-3-3 3 3 0 0 0 3 3M6 15a3 3 0 1 0-3-3 3 3 0 0 0 3 3m3-4 6-3M9 13l6 4',image:'M3 3h18v18H3zm0 13 5-5 5 5 3-3 5 5M8 8h.01',link:'M10 13a5 5 0 0 0 7 .1l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7-.1l-3 3a5 5 0 0 0 7 7l2-2',spark:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z',calendar:'M8 2v4m8-4v4M3 10h18M3 4h18v18H3z',clock:'M12 8v4l3 2M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0',globe:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M2 12h20M12 2a20 20 0 0 0 0 20 20 20 0 0 0 0-20',hash:'M4 8h16M3 16h16M10 3 8 21M17 3l-2 18',flask:'M9 3h6m-5 0v7L4 20h16l-6-10V3M8 15h8',code:'m8 5-7 7 7 7m8-14 7 7-7 7m-3-17-2 20',palette:'M12 3a9 9 0 1 0 0 18c2 0 2-3 0-3s-2-3 0-3h4a5 5 0 0 0 5-5c0-4-5-7-9-7M7 9h.01M10 6h.01M15 6h.01',layers:'m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5',settings:'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',logout:'M9 3H3v18h6m5-14 5 5-5 5M9 12h12',close:'m6 6 12 12M6 18 18 6',send:'m22 2-7 20-4-9-9-4zm0 0L11 13',menu:'M3 6h18M3 12h18M3 18h18',pin:'M12 22v-6M5 3h14l-3 6v4l3 3H5l3-3V9z',shield:'m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6zM8 12l3 3 5-6',external:'M14 3h7v7m0-7L10 14M10 3H3v18h18v-7',leaf:'M20 3C8 2 2 9 7 16s15 1 13-13M4 21 16 9'};
Object.assign(paths,workspaceIcons);
const icon=(n,cl='')=>`<svg class="icon ${cl}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n] || paths.spark}"/></svg>`;
const avatar=(p,cl='')=>`<span class="avatar ${esc(p.color || 'sage')} ${cl}" aria-label="${esc(p.name)}">${esc(p.name.split(' ').map(x=>x[0]).slice(0,2).join(''))}</span>`;
function read(k,f){try{return JSON.parse(localStorage.getItem('bc:'+k)) ?? f;}catch{return f;}}
const state={incoming:[],page:location.hash.slice(1)||'home',tab:'For you',search:'',profile:read('profile',demoProfile),posts:read('posts',initialPosts),saved:read('saved',[]),likes:read('likes',[]),connected:read('connected',[]),joined:read('joined',['r1','r2','r3']),rooms:read('rooms',seedRooms),room:'r1',messageDrafts:{},chatTab:'All',oppType:'All',eligible:true,personType:'Everyone',user:null,live:{posts:[],people:[],rooms:[],opportunities:[]},ai:false};
const persist=key=>localStorage.setItem('bc:'+key,JSON.stringify(state[key]));
async function api(path,data,method){if(location.protocol==='file:')throw new Error('This standalone file runs the local demo. Run npm start from the source project to sign in or access live campus data.');const r=await fetch('/api/'+path,{method:method || (data?'POST':'GET'),headers:data?{'Content-Type':'application/json'}:{},...(data?{body:JSON.stringify(data)}:{})});const v=await r.json();if(!r.ok)throw new Error(v.error || 'Something went wrong');return v;}
function toast(message){const el=document.createElement('div');el.className='toast';el.textContent=message;$('#toasts').append(el);setTimeout(()=>el.remove(),4200);}
const nav=[['home','home','Campus feed'],['network','users','My network'],['messages','chat','Messages'],['opportunities','briefcase','Opportunities'],['communities','compass','Communities'],['saved','bookmark','Saved for later']];
const me=()=>({...state.profile,name:state.profile.name || state.profile.full_name || 'Bennett student',color:'sage'});

Object.assign(state,{
  role:'student', loginRole:'student', signup:false, demo:false,
  theme:read('theme','campus'), chatFiles:{}, lastRead:{},
  demoPeople:[...people,teacherSample],
});
for(const id of ['r59-unofficial','dm-p-mentor59']){
  if(!state.rooms.some(room=>room.id===id))state.rooms.push({...seedRooms.find(room=>room.id===id),messages:[]});
}
if(!state.joined.includes('r59-unofficial'))state.joined.push('r59-unofficial');
for(const room of state.rooms){
  if(!Object.hasOwn(room,'schedule')&&campusSampleSchedule[room.id])room.schedule=campusSampleSchedule[room.id];
  if(room.kind==='Direct'&&!room.peer_id&&room.id.startsWith('dm-')){
    const peer=state.demoPeople.find(person=>person.id===room.id.slice(3));
    if(peer)room.peer_id=peer.id;
  }
}
if(!state.rooms.some(room=>room.id==='dm-p1')){
  state.rooms.push({id:'dm-p1',name:'Aanya Sharma',kind:'Direct',peer_id:'p1',icon:'chat',color:'peach',unread:1,
    description:'Demo direct conversation.',preview:'Can we discuss the project after class?',
    messages:[{name:'Aanya Sharma',body:'Can we discuss the project after class?',time:'12:50'}]});
}
const workspaceViews=createWorkspaceViews({state,esc,icon,avatar,me});
const planner=createPlanner({state,esc,icon,read,api,modal,closeModal,renderPage,toast,rooms:workspaceViews.roomList,opps:()=>state.user?state.live.opportunities:opportunities});
const papers=createWallpapers({state,read,esc,icon,modal,closeModal,renderPage,toast});
const chatViews=createChatViews({state,esc,icon,avatar,empty,workspace:workspaceViews,planner,papers});
const workspaceActions=createWorkspaceActions({state,workspace:workspaceViews,api,esc,icon,modal,closeModal,layout,renderPage,loadLive,loadMessages,act,toast,persist,me});
const caller=createCampusCaller({
  api,user:()=>state.user,toast,render:renderCall,
  streams:(local,remote)=>{
    const self=$('#call-local');const other=$('#call-remote');
    if(self&&self.srcObject!==local)self.srcObject=local;
    if(other&&other.srcObject!==remote){other.srcObject=remote;if(remote)other.play().catch(()=>{});}
  },
});
function renderCall(call){
  const host=$('#call-overlay');
  if(!host)return;
  if(!call){host.innerHTML='';return;}
  const waiting=call.phase==='Incoming call';
  const video=call.mode==='video';
  host.innerHTML=`<div class="call-backdrop"><section class="call-panel" role="dialog" aria-modal="true" aria-labelledby="call-name">
    <div class="call-mode">${icon(video?'video':'phone')} ${video?'Video call':'Voice call'}</div>
    <h2 id="call-name">${esc(call.name)}</h2><p role="status">${esc(call.phase)}${call.demo?' · No one is being called.':''}</p>
    ${video&&!waiting&&!call.demo?'<div class="call-videos"><video id="call-remote" autoplay playsinline></video><video id="call-local" autoplay playsinline muted></video></div>':(!call.demo&&!waiting?'<audio id="call-remote" autoplay></audio>':'')}
    <div class="call-controls">${waiting?'<button class="primary" data-action="accept-call">Accept</button>':`<button class="secondary" data-action="mute-call" aria-pressed="${!!call.muted}">${icon('mic')} ${call.muted?'Unmute':'Mute'}</button>${video?`<button class="secondary" data-action="camera-call" aria-pressed="${!!call.cameraOff}">${icon('video')} ${call.cameraOff?'Camera on':'Camera off'}</button>`:''}`}
    <button class="end-call" data-action="end-call" data-decline="${waiting}">${icon('phone')} ${waiting?'Decline':'End call'}</button></div></section></div>`;
}
function startDemo(){
  state.demo=true; state.role=state.loginRole; state.signup=false; state.page='home'; state.tab='For you'; state.chatTab='All';
  state.profile=state.role==='teacher'?{...teacherSample}:read('profile',demoProfile);
  try{sessionStorage.setItem('bc:demo',state.role);}catch{}
  closeModal();layout();location.hash='home';
}
function showLogin(signup=false){
  state.demo=false;state.signup=signup;state.room='r1';state.incoming=[];
  try{sessionStorage.removeItem('bc:demo');}catch{}
  closeModal();layout();
}
function auth(signup=false){showLogin(signup);}
function dashboardName(){return workspaceViews.roles()+' dashboard';}
function unreadBadge(kind){
  const count=kind==='all'?workspaceViews.unreadLabel():workspaceViews.unread();
  return `<span class="unread-pill" data-unread-count="${kind}" ${count?'':'hidden'}>${count>99?'99+':count}</span>`;
}
function layout(){if(!state.user&&!state.demo){$('#app').innerHTML=workspaceViews.login();return;}const page=nav.find(x=>x[0]===state.page) || nav[0];$('#app').innerHTML=`<aside class="sidebar"><a class="brand" href="#home">${workspaceViews.logo()}<span class="brand-app-name">Bennett Connect</span></a><div class="campus-label"><span class="status-dot"></span> EXCLUSIVELY BENNETT</div><nav aria-label="Main navigation">${nav.filter(([id])=>state.role!=='teacher'||!['opportunities','saved'].includes(id)).map(([id,i,label])=>`<a href="#${id}" class="nav-link ${state.page===id?'active':''}">${icon(i)}<span>${id==='home'?dashboardName():label}</span>${id==='messages'?unreadBadge('messages'):''}${id==='opportunities'?'<span class="little-dot"></span>':''}</a>`).join('')}</nav><div class="side-divider"></div><div class="side-heading">YOUR SPACES <button class="icon-btn" data-action="go" data-page="communities" aria-label="Explore spaces">${icon('plus')}</button></div>${(state.user?state.live.rooms:state.rooms).filter(r=>state.joined.includes(r.id)).slice(0,3).map(r=>`<button class="space-link" data-action="room" data-id="${esc(r.id)}"><span class="space-dot ${r.color}">${icon(r.icon)}</span>${esc(r.name)}</button>`).join('')}<button class="discover" data-action="go" data-page="communities">Explore all spaces ${icon('arrow')}</button><div class="side-bottom"><button class="menu-theme" data-action="theme-picker">${icon('palette')}<strong>Theme</strong><span>${esc(workspaceThemes[state.theme]?.[0])}</span></button><div class="side-note">Good things start with<br>a little <em>connection.</em><span class="note-orbit">✳</span></div><button class="account" data-action="profile">${avatar(me())}<span><strong>${esc(me().name)}</strong><small>${esc(state.profile.branch)} · ${esc(state.role==='teacher'?'Faculty':profileYear(state.profile))}</small></span>${icon('settings')}</button></div></aside><div class="workspace"><header class="topbar"><button class="icon-btn mobile-menu" data-action="menu" aria-label="Open navigation">${icon('menu')}</button><div class="breadcrumb">Your campus <span>/</span> <strong>${page[0]==='home'?dashboardName():page[2]}</strong></div><label class="global-search">${icon('search')}<input id="global-search" type="search" placeholder="Search people, posts, opportunities…" value="${esc(state.search)}" aria-label="Search campus"><kbd>/</kbd></label><span class="role-pill">${icon(state.role==='teacher'?'teacher':'cap')} ${workspaceViews.roles()} login</span>${workspaceViews.themeButton()}<button class="icon-btn notification" data-action="notifications" aria-label="Notifications">${icon('bell')}${unreadBadge('all')}</button><button class="top-avatar" data-action="profile" aria-label="View profile">${avatar(me(),'small')}</button></header><main id="main" tabindex="-1"><div class="mode-bar"><span><span class="status-dot"></span>${state.user?workspaceViews.roles()+' account · Verified email':workspaceViews.roles()+' demo'}<span class="desktop-only"> · ${state.user?'Only verified university members can access campus data.':'Sample people, posts and opportunities.'}</span></span><button data-action="${state.user?'logout':'auth'}">${state.user?'Sign out':'Back to login'} ${icon('arrow')}</button></div><div id="page"></div></main><nav class="mobile-dock" aria-label="Quick navigation"><button data-action="go" data-page="home">${icon('home')}Home</button><button data-action="go" data-page="messages">${icon('chat')}Chats</button><button data-action="all-reminders">${icon('calendar')}Reminders</button><button data-action="theme-picker">${icon('palette')}Theme</button></nav><footer class="app-footer"><span>Made for the people who make Bennett.</span><span>Bennett Connect · Student-built, independently operated</span></footer></div><button class="copilot-fab" data-action="assistant" aria-label="Open campus assistant">${icon('spark')}<span>Campus copilot</span></button>`;renderPage();}
function title(kicker,title,sub,action=''){return `<div class="page-heading"><div>${kicker ? `<div class="eyebrow">${kicker}</div>` : ''}<h1>${title}</h1><p>${sub}</p></div>${action}</div>`;}
function renderPage(){const node=$('#page');if(!node)return;if(state.page==='home')node.innerHTML=home();else if(state.page==='network')node.innerHTML=network();else if(state.page==='messages')node.innerHTML=messages();else if(state.page==='communities')node.innerHTML=communities();else if(state.page==='opportunities'||state.page==='saved')node.innerHTML=opportunityPage();else{state.page='home';node.innerHTML=home();}}
function home(){
  return `<section class="top-composer" aria-label="Share a campus post">${avatar(me())}<button class="composer-prompt" data-action="compose">Share something with your campus…</button><button class="primary" data-action="compose">${icon('plus')} Create a post</button></section>${workspaceViews.hero()}${state.role==='teacher'?workspaceViews.teacherTools():''}<div class="dashboard"><section class="feed"><div class="section-head"><h2>Campus feed</h2></div><div class="feed-tabs">${['For you','Announcements','Following','Projects','Team up'].map(t=>`<button data-action="feed-tab" data-tab="${t}" class="${state.tab===t?'selected':''}">${t}</button>`).join('')}<span>${icon('layers')} Latest</span></div><div id="posts">${postList()}</div></section><aside class="right-rail">${state.role==='teacher'?'':planner.panel()}${rightRail()}</aside></div>`;}
function postList(){let data=state.user?state.live.posts:state.posts;if(state.tab==='Following')data=data.filter(p=>state.connected.includes(p.author));if(['Projects','Team up','Announcements'].includes(state.tab))data=data.filter(p=>p.category===(state.tab==='Announcements'?'Announcement':state.tab));if(state.search)data=data.filter(p=>(p.body+' '+(people.find(x=>x.id===p.author)?.name || p.name || '')).toLowerCase().includes(state.search.toLowerCase()));return data.length?data.map(postCard).join(''):empty('Your feed has room for a story.',state.tab==='Following'?'Connect with people to see their posts here.':'Be the first to share something with your campus.','Create a post','compose');}
function postCard(p){const author=people.find(x=>x.id===p.author) || {name:p.author==='me'?me().name:p.name || 'Bennett student',color:'sage',headline:p.author==='me'?`${state.profile.branch} · Year ${state.profile.year}`:'Campus member'};return `<article class="post card"><div class="post-head">${avatar(author)}<div><button class="text-btn author-name" data-action="person" data-id="${esc(p.author)}">${esc(author.name)}${icon('shield','verified')}</button><p>${esc(author.headline || `${author.branch} · Year ${author.year}`)}</p><small>${esc(p.time || 'Just now')} <span>·</span> ${icon('globe')}</small></div><span class="post-category">${esc(p.category)}</span></div><div class="post-body">${esc(p.body).replace(/\n/g,'<br>')}</div>${p.visual?`<div class="project-visual"><div class="project-mini"><div class="mini-brand">${icon('leaf')} sprout.</div><h3>A little care.<br>A lot of growth.</h3><span>Your plant’s new best friend.</span><div class="mini-pills"><span>Meet your plants ${icon('arrow')}</span><span>✳</span></div></div><div class="plant-illustration"><div class="plant-stem"></div><i class="plant-leaf leaf-a"></i><i class="plant-leaf leaf-b"></i><i class="plant-leaf leaf-c"></i><i class="plant-leaf leaf-d"></i><div class="plant-pot"></div><div class="plant-sun"></div></div><div class="visual-label">A STUDENT PROJECT · DEMO</div></div>`:''}<div class="post-tags">${(p.tags || []).map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="post-stats"><span><span class="like-dot">♥</span> ${Number(p.likes || 0)+(state.likes.includes(p.id)?1:0)} appreciations</span><button class="text-btn" data-action="comments" data-id="${esc(p.id)}">${(p.comments || []).length} comments</button></div><div class="post-actions"><button class="${state.likes.includes(p.id)?'is-liked':''}" data-action="like" data-id="${esc(p.id)}">${icon('heart')} Appreciate</button><button data-action="comments" data-id="${esc(p.id)}">${icon('chat')} Comment</button><button data-action="share" data-id="${esc(p.id)}">${icon('share')} Share</button></div></article>`;}
function rightRail(){
  if(state.role==='teacher'){
    const classrooms=workspaceViews.roomList().filter(room=>['Classes','Labs','Group'].includes(room.kind));
    return `<section class="rail-card"><div class="section-head"><h2>Your teaching spaces</h2>${icon('book')}</div>${classrooms.length?classrooms.slice(0,4).map(r=>`<button class="rail-opp" data-action="room" data-id="${esc(r.id)}">${chatViews.badge(r)}<span><strong>${esc(r.name)}</strong><small>${esc(r.schedule?.split('\\n')[0]||'Schedule not posted')}</small></span>${icon('chevron')}</button>`).join(''):'<p class="quiet">Join a class or lab, or create a group to get started.</p>'}<button class="rail-link" data-action="go" data-page="communities">Browse campus spaces ${icon('arrow')}</button></section>`;
  }
  if(state.user)return `<section class="rail-card"><h2>Your campus is growing.</h2><p class="quiet">Find real university members in My network, or explore a campus community.</p><button class="rail-link" data-action="go" data-page="network">Meet your campus ${icon('arrow')}</button></section>`;return `<section class="rail-card opportunity-rail"><div class="section-head"><h2>Picked for you</h2>${icon('spark')}</div><p class="quiet">Your skills. Your next step.</p>${opportunities.map(o=>({...o,match:matchOpportunity(state.profile,o)})).filter(o=>o.match.eligible).sort(rankOpportunities).slice(0,2).map(o=>`<button class="rail-opp" data-action="opportunity" data-id="${o.id}"><span class="org-mark ${o.color}">${o.mark}</span><span><small>${o.type}${o.sample?' <i>· Sample</i>':''}</small><strong>${esc(o.title)}</strong><span class="match-line">${icon('spark')} ${o.match.score}% profile match</span></span>${icon('chevron')}</button>`).join('')}<button class="rail-link" data-action="go" data-page="opportunities">Explore opportunities ${icon('arrow')}</button></section><section class="rail-card"><div class="section-head"><h2>A familiar face, soon.</h2>${icon('users')}</div><p class="quiet">Good people, right here on campus.</p>${people.slice(1,4).map(p=>`<div class="rail-person">${avatar(p,'small')}<button class="text-btn" data-action="person" data-id="${p.id}"><strong>${p.name}</strong><small>${p.role==='Alumni'?'Alumni · Open to mentor':`${p.branch} · Year ${p.year}`}</small></button><button class="connect-icon ${state.connected.includes(p.id)?'connected':''}" data-action="connect" data-id="${p.id}" aria-label="Connect with ${p.name}">${icon(state.connected.includes(p.id)?'check':'plus')}</button></div>`).join('')}<button class="rail-link" data-action="go" data-page="network">Meet your campus ${icon('arrow')}</button></section><section class="rail-card community-feature"><span class="eyebrow">FIND YOUR KIND OF PEOPLE</span><div class="community-scribble">{ <span>✳</span> }</div><h2>Big ideas.<br>Better together.</h2><p>There’s a community for your curiosity.</p><button data-action="go" data-page="communities">Explore communities ${icon('arrow')}</button></section><div class="rail-foot">A campus feels smaller when you belong.<span>✳</span></div>`;}
function network(){let list=state.user?state.live.people.filter(p=>p.id!==state.user.id):people;if(state.personType==='Alumni')list=list.filter(p=>p.role==='Alumni');if(state.personType==='Students')list=list.filter(p=>p.role==='Student');if(state.personType==='My connections')list=list.filter(p=>state.connected.includes(p.id));list=list.filter(p=>JSON.stringify(p).toLowerCase().includes(state.search.toLowerCase()));return `${title('YOUR NEXT HELLO STARTS HERE','A campus full of <em>your people.</em>','Find a teammate, meet a mentor, or just say your first hello.')}<div class="network-banner">${icon('spark')}<div><strong>Making the first move can be the hardest part.</strong><span>Try “Help me say hello” on any profile. We’ll give you a thoughtful place to start.</span></div><span class="banner-doodle">✳</span></div><div class="filter-row"><div class="pills">${['Everyone','Students','Alumni','My connections'].map(t=>`<button data-action="person-type" data-tab="${t}" class="pill ${state.personType===t?'active':''}">${t}</button>`).join('')}</div><span class="quiet">${list.length} ${state.user?'campus members':'sample profiles'}</span></div><div class="people-grid">${list.length?list.map(p=>`<article class="person-card card"><div class="person-cover ${p.color || 'sage'}"><span>✳</span><span>${p.role==='Alumni'?'ALUMNI CORNER':'BENNETT UNIVERSITY'}</span></div>${avatar(p,'large')}<span class="person-status"><i></i>${esc(p.open || 'Campus member')}</span><h2>${esc(p.name)}</h2><p class="person-meta">${p.role==='Alumni'?'Alumni':`${esc(p.branch)} · Year ${p.year}`}</p><p class="person-headline">${esc(p.headline || p.bio)}</p><div class="skill-tags">${p.skills.map(s=>`<span>${esc(s)}</span>`).join('')}</div><div class="person-actions"><button class="${state.connected.includes(p.id)?'secondary':'primary'}" data-action="connect" data-id="${esc(p.id)}">${icon(state.connected.includes(p.id)?'check':'plus')} ${state.connected.includes(p.id)?'Request sent':'Connect'}</button><button class="icon-btn" data-action="person" data-id="${esc(p.id)}" aria-label="View ${esc(p.name)}">${icon('arrow')}</button></div><button class="say-hello" data-action="intro" data-id="${esc(p.id)}">${icon('spark')} Help me say hello</button></article>`).join(''):empty('Your network starts with one hello.','Invite another Bennett student to join and connect here.','Explore communities','communities')}</div>`;}
const rankOpportunities = (a,b) => Number(b.match.eligible)-Number(a.match.eligible) || Number(a.sample)-Number(b.sample) || b.match.score-a.match.score;
const opportunityTypes = {All:'All opportunities', Hackathon:'Hackathons', Internship:'Internships', Career:'Careers', Competition:'Competitions', Workshop:'Workshops'};
const queryCategories = [
  ['Internship', /\b(internships?|interns?|research placements?)\b/i],
  ['Hackathon', /\bhackathons?\b/i],
  ['Career', /\b(careers?|jobs?|full[ -]time|graduate roles?)\b/i],
  ['Competition', /\b(contests?|competitions?)\b/i],
  ['Workshop', /\b(workshops?|courses?)\b/i],
];
const profileYear = profile => Number(profile.year) === 0 ? 'Alumni' : 'Year ' + profile.year;

function opportunityPage() {
  const savedPage = state.page === 'saved';
  const catalogue = state.user ? state.live.opportunities : opportunities;
  const search = state.search.trim().toLowerCase();
  const list = catalogue
    .filter(o => (savedPage ? state.saved.includes(o.id) : (!state.user || !o.sample)))
    .filter(o => state.oppType === 'All' || o.type === state.oppType)
    .filter(o => [o.title, o.org, o.type, o.description, ...o.skills].join(' ').toLowerCase().includes(search))
    .map(o => ({ ...o, match: matchOpportunity(state.profile, o) }))
    .filter(o => savedPage || !state.eligible || o.match.eligible)
    .sort(rankOpportunities);
  const heading = title(
    '',
    savedPage ? 'Saved opportunities' : 'Opportunities <em>for you.</em>',
    savedPage ? 'Revisit listings you’ve bookmarked.' : 'Find hackathons, internships and early-career roles that fit your Bennett profile.',
    `<button class="secondary" data-action="profile">${icon('settings')} Edit my preferences</button>`,
  );
  return `<section class="opportunity-board">
    ${heading}
    <div class="profile-strip">
      <span class="match-icon">${icon('spark')}</span>
      <div><strong>Your matching profile</strong><p>${esc(state.profile.branch)} · ${esc(profileYear(state.profile))}${state.profile.skills.length ? ' · ' + state.profile.skills.map(esc).join(' / ') : ''}</p></div>
      <span class="outline-badge" aria-live="polite">${list.length} ${list.length === 1 ? 'listing' : 'listings'}</span>
    </div>
    <div class="filter-row">
      <div class="pills" aria-label="Opportunity type">${Object.entries(opportunityTypes).map(([type, label]) => `<button data-action="opp-type" data-tab="${type}" class="pill ${state.oppType === type ? 'active' : ''}" aria-pressed="${state.oppType === type}">${label}</button>`).join('')}</div>
      ${savedPage ? '' : `<label class="switch-label"><input id="eligible-toggle" type="checkbox" ${state.eligible ? 'checked' : ''}><span class="switch"></span> Eligible for me</label>`}
    </div>
    <p class="data-note">${icon('shield')} ${state.user ? 'Check the organiser’s full requirements before applying.' : 'Sample listings demonstrate matching. Check the organiser’s full requirements on official listings.'}</p>
    <div class="opportunity-grid">
      ${list.length ? list.map(opportunityCard).join('') : empty(savedPage ? 'No saved listings here.' : 'No matches with these filters.', 'Try another category or update your profile preferences.', savedPage ? 'Explore opportunities' : 'Edit preferences', savedPage ? 'opportunities' : 'profile')}
    </div>
  </section>`;
}

function opportunityCard(o) {
  const saved = state.saved.includes(o.id);
  const { eligible, score, reasons, blockers } = o.match;
  return `<article class="opportunity-card card">
    <div class="opp-card-top"><span class="org-mark ${esc(o.color || 'sage')}" aria-hidden="true">${esc(o.mark || 'BC')}</span><button class="icon-btn ${saved ? 'saved' : ''}" data-action="save" data-id="${esc(o.id)}" aria-pressed="${saved}" aria-label="${saved ? 'Unsave' : 'Save'} ${esc(o.title)}">${icon('bookmark')}</button></div>
    <div class="opp-type">${esc(o.type)} <span>· ${o.sample ? 'Sample listing' : 'Official source'}</span></div>
    <h2>${esc(o.title)}</h2>
    <p class="org-name">${esc(o.org)}</p>
    <p class="opp-description">${esc(o.description)}</p>
    <div class="opp-details"><span>${icon('globe')} ${esc(o.mode)}</span><span>${icon('calendar')} ${o.deadline ? new Date(o.deadline + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No fixed deadline'}</span></div>
    <div class="match-box ${eligible ? '' : 'not-eligible'}"><strong>${icon(eligible ? 'spark' : 'shield')} ${eligible ? score + '% profile match' : 'Outside your eligibility'}</strong><span>${esc((eligible ? reasons : blockers)[0])}</span></div>
    <div class="opp-actions">
      <button class="opp-view" data-action="opportunity" data-id="${esc(o.id)}">${eligible ? 'View match details' : 'View eligibility'} ${icon('arrow')}</button>
      ${!o.sample && eligible ? `<a class="small-primary" href="${safeURL(o.url)}" target="_blank" rel="noopener noreferrer">${applicationLabel(o)} ${icon('external')}</a>` : ''}
    </div>
  </article>`;
}

function applicationLabel(o) {
  if (o.sample) return 'Explore provider';
  if (['Internship', 'Career'].includes(o.type)) return 'Apply on organiser site';
  if (o.type === 'Workshop') return 'Open course';
  return 'Open registration';
}
function communities(){const list=(state.user?state.live.rooms:state.rooms).filter(r=>!['Direct','Group'].includes(r.kind)).filter(r=>JSON.stringify(r).toLowerCase().includes(state.search.toLowerCase()));return `${title('BELONGING STARTS SMALL','Find your <em>little corner.</em>','Study circles, shared interests, and people who just get it.')}<div class="communities-highlight"><div><span class="eyebrow">ONE CAMPUS. MANY CIRCLES.</span><h2>Come for the interest.<br>Stay for the people.</h2><p>Keep your classes, labs and communities in their own spaces.<br>Less scrolling. More belonging.</p></div><div class="circle-art" aria-hidden="true"><span>{ }</span><span>✳</span><span>♧</span></div></div><div class="section-head community-section"><h2>Explore campus spaces</h2><span class="quiet">${state.user?'Verified members only':'Illustrative demo communities'}</span></div><div class="community-grid">${list.length?list.map(r=>`<article class="community-card card"><div class="community-icon ${r.color || 'sage'}">${icon(r.icon || 'users')}</div><span class="outline-badge">${esc(r.kind)}</span><h2>${esc(r.name)}</h2><p>${esc(r.description)}</p><div class="community-members"><div class="avatar-stack">${people.slice(0,3).map(p=>avatar(p,'tiny')).join('')}</div><span>${state.user?'Campus space':`${r.members} sample members`}</span></div><button class="${state.joined.includes(r.id)?'secondary':'primary'}" data-action="join" data-id="${esc(r.id)}">${icon(state.joined.includes(r.id)?'chat':'plus')}${state.joined.includes(r.id)?'Open conversation':'Join this space'}</button></article>`).join(''):empty('Your communities will grow here.','A campus administrator can add official class and lab groups.','Meet your campus','network')}</div>`;}
function messages(){return chatViews.messages();}
function empty(head,text,label,action){return `<div class="empty-state">${icon('compass')}<h2>${head}</h2><p>${text}</p><button class="secondary" data-action="${nav.some(n=>n[0]===action)?'go':action}" data-page="${action}">${label} ${icon('arrow')}</button></div>`;}
function modal(title,content,cl=''){closeModal();$('#overlay').innerHTML=`<div class="modal-backdrop"><section class="modal ${cl}" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1"><button class="modal-close icon-btn" data-action="close" aria-label="Close dialog">${icon('close')}</button><h2 id="modal-title">${title}</h2>${content}</section></div>`;document.body.classList.add('modal-open');setTimeout(()=>$('.modal input, .modal textarea, .modal button:not(.modal-close)')?.focus(),30);}
function closeModal(){if($('#overlay').innerHTML){$('#overlay').innerHTML='';document.body.classList.remove('modal-open');}}
function editProfile(){modal('Make this space <em>yours.</em>',`<p class="modal-subtitle">A little about you helps us find your people and opportunities.</p><form id="profile-form"><label>Your name<input name="name" value="${esc(me().name)}" required maxlength="80"></label><div class="form-row"><label>Branch<select name="branch">${['CSE','ECE','ME','BBA','LAW','BA'].map(b=>`<option ${b===state.profile.branch?'selected':''}>${b}</option>`).join('')}</select></label><label>Year<select name="year">${[0,1,2,3,4,5].map(y=>`<option value="${y}" ${y===Number(state.profile.year)?'selected':''}>${y===0?'Alumni':y}</option>`).join('')}</select></label></div><label>Skills <small>Separate with commas</small><input name="skills" value="${esc(state.profile.skills.join(', '))}" maxlength="300"></label><label>A little about you<textarea name="bio" rows="3" maxlength="300">${esc(state.profile.bio)}</textarea></label><p class="form-error" role="alert"></p><button class="primary full">Save my profile ${icon('check')}</button></form>`);}
function person(id){const p=(state.user?state.live.people:people).find(x=>x.id===id);if(!p)return;modal(esc(p.name),`<div class="person-modal-intro">${avatar(p,'large')}<div><span class="outline-badge">${esc(p.role)}</span><p>${esc(p.headline || p.bio)}</p></div></div><p class="person-bio">${esc(p.bio)}</p><div class="skill-tags">${p.skills.map(s=>`<span>${esc(s)}</span>`).join('')}</div><div class="modal-actions"><button class="primary" data-action="connect" data-id="${esc(id)}">${icon('plus')} ${state.connected.includes(id)?'Request sent':'Connect'}</button><button class="secondary" data-action="dm" data-id="${esc(id)}">${icon('chat')} Message</button></div><button class="say-hello" data-action="intro" data-id="${esc(id)}">${icon('spark')} Help me say hello</button>`);}
function intro(id){const p=(state.user?state.live.people:people).find(x=>x.id===id);if(!p)return;const text=draftIntroduction(me(),p);modal('A small hello. <em>A good start.</em>',`<p class="modal-subtitle">A personalised introduction for ${esc(p.name)}. Make it sound like you.</p><span class="outline-badge">${state.ai&&state.user?'Editable draft · Gemini rewrite available':'Editable introduction'}</span><label class="intro-label">Your introduction<textarea id="intro-text" rows="7" maxlength="3000">${esc(text)}</textarea></label><div class="modal-actions"><button class="primary" data-action="use-intro" data-id="${esc(id)}">Open chat ${icon('arrow')}</button><button class="secondary" data-action="copy-intro">Copy ${icon('link')}</button>${state.ai&&state.user?`<button class="secondary" data-action="ai-intro" data-id="${esc(id)}">${icon('spark')} Rewrite with Gemini</button>`:''}</div><p class="quiet">You choose when to send it. Nothing is sent automatically.</p>`);}
function opportunity(id){const o=(state.user?state.live.opportunities:opportunities).find(x=>x.id===id);if(!o)return;const m=matchOpportunity(state.profile,o);modal(esc(o.title),`<span class="outline-badge">${esc(o.type)}${o.sample?' · Sample listing':''}</span><p class="modal-subtitle">${esc(o.org)} · ${esc(o.mode)}</p><p>${esc(o.description)}</p><div class="detail-match"><h3>${icon('spark')} ${m.eligible?`${m.score}% profile match`:'Check your eligibility'}</h3><ul>${[...m.reasons,...m.blockers].map(r=>`<li>${icon(m.blockers.includes(r)?'shield':'check')}${esc(r)}</li>`).join('')}</ul>${m.missing.length?`<p>Skills to explore: ${m.missing.map(esc).join(', ')}. These are recommendations; review the provider’s full requirements.</p>`:''}</div><div class="detail-facts"><span>${icon('calendar')} ${o.sample?'Example deadline':'Deadline'}: ${esc(o.deadline || 'Self-paced; no fixed deadline')}</span><span>${icon('users')} ${esc(o.reward || 'See organiser details')}</span></div><div class="modal-actions">${o.type==='Hackathon'?'<button class="secondary" data-action="track-event" data-id="'+esc(o.id)+'">I’m participating · Set reminder</button>':''}<a class="primary" href="${safeURL(o.url)}" target="_blank" rel="noopener noreferrer">${applicationLabel(o)} ${icon('external')}</a><button class="secondary" data-action="save" data-id="${esc(id)}">${icon('bookmark')} ${state.saved.includes(id)?'Saved':'Save for later'}</button></div>${o.sample?'<p class="quiet">This sample opens the provider’s opportunity directory.</p>':''}`);}
function safeURL(url){try{const u=new URL(url);return u.protocol==='https:'?esc(u.href):'#';}catch{return '#';}}
function compose(announcement=false){modal('Something worth <em>sharing?</em>',`<p class="modal-subtitle">A project, a question, or a small win. Your campus is listening.</p><form id="post-form"><label>Your post<textarea name="body" rows="6" placeholder="What’s on your mind?" required maxlength="3000"></textarea></label><label>Make it easy to discover<select name="category">${[...['Campus life','Projects','Team up','Alumni corner'],...(state.role==='teacher'?['Announcement']:[])].map(c=>`<option ${announcement&&c==='Announcement'?'selected':''}>${c}</option>`).join('')}</select></label><p class="form-error" role="alert"></p><button class="primary full">Share with campus ${icon('arrow')}</button></form><p class="quiet">${state.user?'Your post is visible to verified university members.':'Demo posts are saved in this browser only.'}</p>`);}
function comments(id){const p=(state.user?state.live.posts:state.posts).find(x=>x.id===id);if(!p)return;modal('Keep the conversation going.',`<div class="comments-list">${p.comments?.length?p.comments.map(c=>`<div>${avatar({name:c.name,color:'peach'},'small')}<span><strong>${esc(c.name)}</strong><p>${esc(c.body)}</p></span></div>`).join(''):'<p class="quiet">Be the first to add a thought.</p>'}</div><form id="comment-form" data-id="${esc(id)}"><label>Your comment<textarea name="body" required maxlength="1000" rows="3" placeholder="Add a little to the conversation…"></textarea></label><p class="form-error" role="alert"></p><button class="primary">Post comment ${icon('send')}</button></form>`);}
function assistant(){
  modal('Campus <em>assistant</em>',`<span class="outline-badge">${state.ai&&state.user?'Gemini enabled':'On-device intent model'}</span><div class="assistant-answer" id="assistant-answer" aria-live="polite">Ask about eligible opportunities, finding a teammate, or locating a class or lab group.</div><div class="assistant-prompts"><button data-action="assistant-prompt" data-prompt="Find opportunities for me">Find opportunities ${icon('arrow')}</button><button data-action="assistant-prompt" data-prompt="Help me connect with someone">Find a teammate ${icon('arrow')}</button><button data-action="assistant-prompt" data-prompt="Where is my class chat?">Find a class group ${icon('arrow')}</button></div><form id="assistant-form"><label>Your question<input name="prompt" required maxlength="2000" placeholder="How do I find a mentor?"></label><button class="primary full">${icon('spark')} Ask the assistant</button></form><p class="quiet">${state.ai&&state.user?'Review organiser requirements before applying.':'Questions are classified locally. Suggestions use your profile and the campus directory.'}</p>`);
}

function campusGuidance(question) {
  const intent = classifyCampusQuestion(question);
  const categories = queryCategories.filter(([,pattern])=>pattern.test(question));
  if (intent === 'opportunities' || (!intent && categories.length)) {
    const catalogue = state.user ? state.live.opportunities.filter(o => !o.sample) : opportunities;
    const matches = catalogue.filter(o=>!categories.length || categories.some(([type])=>type===o.type)).map(o => ({...o, match:matchOpportunity(state.profile,o)}))
      .filter(o => o.match.eligible).sort(rankOpportunities).slice(0,3);
    if (!matches.length) return 'No listings in that category match your current profile. Try another category or check your preferences in Opportunities.';
    return `<strong>Opportunities that fit your profile</strong><ul>${matches.map(o => `<li><button class="text-btn" data-action="opportunity" data-id="${esc(o.id)}">${esc(o.title)}</button>${o.sample?' (sample)':''} · ${o.match.score}% match</li>`).join('')}</ul><button class="text-btn" data-action="go" data-page="opportunities" data-tab="${categories.length===1?categories[0][0]:'All'}">Browse matching opportunities →</button>`;
  }
  if (intent === 'hello') return `Find someone with a shared skill in <button class="text-btn" data-action="go" data-page="network">My network</button>. Open their profile and choose <strong>Help me say hello</strong> to draft an introduction and open your chat.`;
  if (intent === 'groups' && /\blabs?\b/i.test(question)) return 'Open <button class="text-btn" data-action="go" data-page="messages" data-tab="Labs">Messages → Labs</button> to see lab conversations. Explore <button class="text-btn" data-action="go" data-page="communities">Communities</button> to find a lab space you can join.';
  if (intent === 'groups') return `Open <button class="text-btn" data-action="go" data-page="messages">Messages</button> and choose Classes or Labs. For groups you haven’t joined yet, look in <button class="text-btn" data-action="go" data-page="communities">Communities</button>.`;
  return 'Try asking which opportunities fit your profile, how to meet a teammate, or where to find a class group.';
}
async function loadLive(){const entries=await Promise.all(['profiles','posts','rooms','opportunities','saved','connections','members','comments','reactions','reminders'].map(async k=>[k,await api(k)]));const data=Object.fromEntries(entries);state.live.reminders=data.reminders;state.incoming=data.connections.filter(c=>c.recipient_id===state.user.id&&c.status==='pending');state.live.people=data.profiles.map(p=>({...p,name:p.full_name,headline:p.bio,color:'sage',role:p.year===0?'Alumni':'Student'}));const own=data.profiles.find(p=>p.id===state.user.id);if(own)state.profile={...own,name:own.full_name};else {state.profile={...demoProfile,name:state.user.user_metadata?.full_name || 'Bennett student',full_name:state.user.user_metadata?.full_name || 'Bennett student',year:1,skills:[],bio:''};await api('profiles',state.profile);state.live.people.push({...state.profile,id:state.user.id,role:'Student',color:'sage'});}state.live.posts=data.posts.map(p=>({...p,author:p.author_id,name:data.profiles.find(x=>x.id===p.author_id)?.full_name,comments:data.comments.filter(c=>c.post_id===p.id).map(c=>({...c,name:data.profiles.find(x=>x.id===c.author_id)?.full_name || 'Campus member'})),likes:data.reactions.filter(r=>r.post_id===p.id&&r.user_id!==state.user.id).length}));state.live.members=data.members;const previousRooms=new Map(state.live.rooms.map(r=>[r.id,r]));state.live.rooms=data.rooms.map(r=>{const other=data.members.find(m=>m.room_id===r.id&&m.user_id!==state.user.id);const person=data.profiles.find(p=>p.id===other?.user_id);return {...previousRooms.get(r.id),...r,peer_id:r.kind==='Direct'?other?.user_id:null,name:r.kind==='Direct'?(person?.full_name || 'Direct conversation'):r.name,messages:previousRooms.get(r.id)?.messages||[],color:'sage',icon:campusRoomIcons[r.kind]||'chat'};});state.live.opportunities=data.opportunities;state.saved=data.saved.map(s=>s.opportunity_id);state.connected=data.connections.filter(c=>c.status!=='declined'&&(c.requester_id===state.user.id||c.status==='accepted')).map(c=>c.requester_id===state.user.id?c.recipient_id:c.requester_id);state.joined=data.members.filter(m=>m.user_id===state.user.id).map(m=>m.room_id);state.likes=data.reactions.filter(r=>r.user_id===state.user.id).map(r=>r.post_id);}
async function loadMessages(){if(!state.user)return;const room=state.live.rooms.find(r=>r.id===state.room);if(!room)return;if(!state.joined.includes(room.id))return;const userId=state.user.id;const msgs=await api('messages?room='+encodeURIComponent(room.id));if(state.user?.id!==userId||state.page!=='messages'||state.room!==room.id)return;const input=$('#message-body');const draft=input?.value || '';const focused=!!input&&input===document.activeElement;const cursor=input?.selectionStart;room.messages=msgs.map(m=>({...m,name:state.live.people.find(p=>p.id===m.sender_id)?.name || 'Bennett student',mine:m.sender_id===state.user.id,time:new Date(m.created_at).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}));renderPage();const nextInput=$('#message-body');if(nextInput){nextInput.value=draft;if(focused){nextInput.focus();nextInput.setSelectionRange(cursor,cursor);}}const h=$('#chat-history');if(h)h.scrollTop=h.scrollHeight;await workspaceActions.markSeen(room,msgs);}
async function act(a,d,el){
 if(a==='open-reminder-room'){closeModal();return act('room',d);}
 if(a==='wallpaper')return papers.dialog(d.id);
 if(a==='set-paper')return papers.save(d.id,d.paper);
 if(await planner.action(a,d))return;
 if(a==='login-role'){state.loginRole=d.role==='teacher'?'teacher':'student';layout();return;}
 if(a==='start-demo'){startDemo();return;}
 if(a==='start-call'){
   const room=workspaceViews.roomList().find(r=>r.id===d.id&&r.kind==='Direct');
   if(room)await caller.start(room,d.mode==='video'?'video':'voice',!state.user);
   return;
 }
 if(a==='accept-call'){await caller.accept();return;}
 if(a==='end-call'){await caller.end(d.decline==='true'?'declined':'ended');return;}
 if(a==='mute-call'){caller.toggle('audio');return;}
 if(a==='camera-call'){caller.toggle('video');return;}
 if(await workspaceActions.handleAction(a,d))return;
 if(a==='go'){if(d.tab){if(d.page==='opportunities')state.oppType=d.tab;if(d.page==='messages')state.chatTab=d.tab;}const samePage=state.page===d.page;location.hash=d.page;closeModal();if(samePage){renderPage();if(d.page==='messages'&&state.user)await loadMessages();}return;}
 if(a==='close')return closeModal();if(a==='menu')return $('.sidebar').classList.toggle('mobile-open');
 if(a==='auth')return auth();if(a==='signup')return auth(true);if(a==='profile')return editProfile();
 if(a==='logout'){await caller.end().catch(()=>{});await api('auth/logout',{});state.user=null;location.reload();return;}
 if(a==='announcement'&&state.role==='teacher')return compose(true);if(a==='compose')return compose();if(a==='person')return person(d.id);if(a==='intro')return intro(d.id);if(a==='opportunity')return opportunity(d.id);if(a==='comments')return comments(d.id);if(a==='assistant')return assistant();
 if(a==='respond'){await api('connections',{id:d.id,status:d.status},'PATCH');await loadLive();closeModal();renderPage();toast(d.status==='accepted'?'A new connection. Say hello!':'Request declined.');return;}
 if(a==='feed-tab'){state.tab=d.tab;renderPage();}if(a==='person-type'){state.personType=d.tab;renderPage();}if(a==='opp-type'){state.oppType=d.tab;renderPage();}if(a==='chat-tab'){state.chatTab=d.tab;renderPage();if(state.user)await loadMessages();}
 if(a==='like'){const liked=state.likes.includes(d.id);if(state.user)await api('reactions',{post_id:d.id},liked?'DELETE':'POST');state.likes=liked?state.likes.filter(x=>x!==d.id):[...state.likes,d.id];if(!state.user)persist('likes');renderPage();}
 if(a==='save'){const saved=state.saved.includes(d.id);if(state.user)await api('saved',{opportunity_id:d.id},saved?'DELETE':'POST');state.saved=saved?state.saved.filter(x=>x!==d.id):[...state.saved,d.id];if(!state.user)persist('saved');toast(saved?'Removed from saved opportunities.':'Saved. A little possibility for later.');renderPage();if($('.modal'))opportunity(d.id);}
 if(a==='connect'){if(state.connected.includes(d.id))return toast('Your connection request is already pending.');if(state.user){if(d.id===state.user.id)return toast('That’s your profile.');await api('connections',{recipient_id:d.id});}state.connected.push(d.id);if(!state.user)persist('connected');toast(state.user?'Connection request sent.':'Demo connection request saved in this browser.');renderPage();}
 if(a==='room'||a==='select-room'){
  const room=(state.user?state.live.rooms:state.rooms).find(r=>r.id===d.id);
  if(!room)return;
  if(a==='room'){state.chatTab='All';state.search='';}
  state.room=room.id;
  if(!state.user){room.unread=0;persist('rooms');workspaceActions.updateCounts();}
  if(state.page!=='messages')location.hash='messages';
  else {renderPage();if(state.user)await loadMessages();}
 }
 if(a==='join'){if(!state.joined.includes(d.id)){if(state.user)await api('members',{room_id:d.id});state.joined.push(d.id);if(!state.user)persist('joined');toast('You found your space. Welcome in!');renderPage();}else{await act('room',d);}}
 if(a==='room-info'){const r=(state.user?state.live.rooms:state.rooms).find(r=>r.id===d.id);modal(esc(r.name),`<p>${esc(r.description)}</p><span class="outline-badge">${esc(r.kind)}</span><p class="quiet">${state.user?'Visible to verified university members. Only members can read and send messages.':'Illustrative demo space. Messages stay in this browser.'}</p>`);}
 if(a==='copy-intro'){await navigator.clipboard.writeText($('#intro-text').value);toast('Copied. Your first hello is ready.');}
 if(a==='share'){await navigator.clipboard.writeText(location.origin+'/#home');toast('Campus feed link copied.');}
 if(a==='dm'||a==='use-intro'){
  const person=(state.user?state.live.people:people).find(p=>p.id===d.id);
  if(!person)return;
  const draft=a==='use-intro'?$('#intro-text').value:'';
  if(state.user){
   const room=await api('direct',{recipient_id:person.id});
   await loadLive();
   state.room=room.id;
  }else{
   state.room='dm-'+person.id;
   if(!state.rooms.some(r=>r.id===state.room)){
    state.rooms.push({id:state.room,name:person.name,kind:'Direct',peer_id:person.id,color:person.color,icon:'chat',description:'Demo private conversation',messages:[]});
    persist('rooms');
   }
  }
  if(draft)state.messageDrafts[state.room]=draft;
  state.chatTab='All';
  state.search='';
  closeModal();
  if(location.hash==='#messages'){layout();if(state.user)await loadMessages();}
  else location.hash='messages';
 }
 if(a==='ai-intro'){if(!state.user)return toast('Sign in with your university email to use AI rewriting.');const p=state.live.people.find(x=>x.id===d.id);el.disabled=true;try{const answer=await api('assistant',{prompt:`Draft a short friendly introduction. My profile: ${JSON.stringify(me())}. Recipient: ${JSON.stringify(p)}. Current draft: ${$('#intro-text').value}`});$('#intro-text').value=answer.text;}finally{el.disabled=false;}}
 if(a==='assistant-prompt'){const input=$('#assistant-form input');input.value=d.prompt;$('#assistant-form').requestSubmit();}
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(el)act(el.dataset.action,el.dataset,el).catch(error=>toast(error.message));if(e.target.classList.contains('modal-backdrop'))closeModal();});
document.addEventListener('input',e=>{if(e.target.id==='global-search'){state.search=e.target.value;renderPage();}if(e.target.id==='message-body')state.messageDrafts[state.room]=e.target.value;if(e.target.id==='group-search')workspaceActions.searchMembers(e.target.value);});
document.addEventListener('change',e=>{if(e.target.id==='paper-file')papers.upload(e.target.dataset.room,e.target.files[0]).catch(error=>toast(error.message));if(e.target.id==='chat-file')workspaceActions.selectFile(e.target.files[0]);if(e.target.id==='eligible-toggle'){state.eligible=e.target.checked;renderPage();}});
document.addEventListener('submit',async e=>{e.preventDefault();const form=e.target;const d=Object.fromEntries(new FormData(form));const button=$('button[type="submit"],button.primary',form);if(button)button.disabled=true;try{
 if(await planner.submit(form,d))return;
 if(await workspaceActions.handleForm(form,d))return;
 if(form.id==='auth-form'){
   if(location.protocol==='file:')throw new Error('This offline file is a demo. Pick Student demo or Teacher demo below.');
   const signup=form.dataset.signup==='true';
   const v=await api('auth/'+(signup?'signup':'login'),{...d,role:state.loginRole});
   if(signup){toast(v.message);state.signup=false;layout();}
   else{
     state.user=v.user;state.role=v.role;state.demo=false;state.signup=false;state.page='home';
     try{sessionStorage.removeItem('bc:demo');}catch{}
     await loadLive();closeModal();layout();location.hash='home';
     workspaceActions.syncInbox().catch(()=>{});
     toast(workspaceViews.roles()+' account signed in.');
   }
 }
 if(form.id==='profile-form'){const p={name:d.name.trim(),full_name:d.name.trim(),branch:d.branch,year:Number(d.year),skills:d.skills.split(',').map(x=>x.trim()).filter(Boolean).slice(0,15),bio:d.bio};if(state.user){await api('profiles',p);await loadLive();}else state.profile=p;if(!state.user&&state.role==='student')persist('profile');closeModal();layout();toast('Profile updated. Your recommendations changed with it.');}
 if(form.id==='post-form'){if(!d.body.trim())throw new Error('Write a little something first.');if(state.user){await api('posts',d);await loadLive();}else{state.posts.unshift({id:crypto.randomUUID(),author:state.role==='teacher'?'p-teacher':'me',name:me().name,category:d.category,body:d.body.trim(),likes:0,comments:[],time:'Just now',tags:[]});persist('posts');}state.tab='For you';state.search='';closeModal();location.hash='home';renderPage();toast('Your story is on the feed.');}
 if(form.id==='comment-form'){if(!d.body.trim())throw new Error('Add a comment first.');const id=form.dataset.id;if(state.user){await api('comments',{post_id:id,body:d.body});await loadLive();}else{state.posts.find(p=>p.id===id).comments.push({name:me().name,body:d.body.trim()});persist('posts');}comments(id);renderPage();}
 if(form.id==='assistant-form'){
  const answer=$('#assistant-answer');
  if(state.ai&&state.user){
   answer.textContent='Looking this up…';
   const v=await api('assistant',{prompt:`Profile: ${JSON.stringify(me())}. Available opportunities: ${JSON.stringify(state.live.opportunities)}. Student question: ${d.prompt}`});
   answer.textContent=v.text;
  }else answer.innerHTML=campusGuidance(d.prompt);
 }
 }catch(error){const target=$('.form-error',form);if(target)target.textContent=error.message;else toast(error.message);}finally{if(button)button.disabled=false;}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#call-overlay')?.innerHTML)closeModal();if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();$('#global-search')?.focus();}if(e.key==='Tab'&&$('.modal')){const nodes=[...$('.modal').querySelectorAll('a,button,input,select,textarea,[tabindex="0"]')].filter(x=>!x.disabled);if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus();}}});
window.addEventListener('hashchange',()=>{state.page=location.hash.slice(1)||'home';state.search='';layout();if(state.page==='messages'&&state.user)loadMessages().catch(e=>toast(e.message));window.scrollTo({top:0,behavior:'smooth'});});
workspaceActions.switchTheme(state.theme);
try{
  const savedDemo=sessionStorage.getItem('bc:demo');
  if(savedDemo==='student'||savedDemo==='teacher'){
    state.demo=true;state.role=savedDemo;state.loginRole=savedDemo;
    if(savedDemo==='teacher')state.profile={...teacherSample};
  }
}catch{}
document.addEventListener('error',event=>{
  if(event.target?.classList?.contains('campus-photo'))event.target.hidden=true;
  if(event.target?.tagName==='IMG'&&event.target.parentElement?.classList.contains('university-logo'))
    event.target.parentElement.classList.add('missing-picture');
},true);
layout();
if(location.protocol!=='file:'){
  Promise.all([api('session'),api('status')]).then(async([session,status])=>{
    state.ai=status.ai;
    if(!session.user||state.demo)return;
    state.user=session.user;state.role=session.role;state.loginRole=session.role;
    try{await loadLive();}catch(e){toast('Campus data could not load: '+e.message);}
    layout();
    if(state.page==='messages')await loadMessages();
    await workspaceActions.syncInbox();
  }).catch(()=>{});
}
async function refreshReminders(){
  if(!state.user||document.hidden||!['home','messages'].includes(state.page))return;
  const uid=state.user.id;
  const rows=await api('reminders');
  if(state.user?.id!==uid)return;
  if(JSON.stringify(rows)!==JSON.stringify(state.live.reminders)){
    state.live.reminders=rows;
    if(!$('#chat-file')?.files?.length)renderPage();
  }
}
window.addEventListener('storage',event=>{
  if(state.demo&&event.key==='bc:planner-demo-v1'&&['home','messages'].includes(state.page))renderPage();
});
setInterval(()=>refreshReminders().catch(()=>{}),30000);
setInterval(()=>workspaceActions.syncInbox().catch(()=>{}),5000);
setInterval(()=>caller.poll(id=>state.live.people.find(p=>p.id===id)?.name||'Campus member').catch(()=>{}),3000);
window.addEventListener('pagehide',()=>caller.clear());
