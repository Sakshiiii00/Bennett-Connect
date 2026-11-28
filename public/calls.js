export function createCampusCaller({api,user,toast,render,streams}) {
  let current=null, peer=null, local=null, remote=null, busy=false, received=false, applyAnswer=false;

  function show(){
    render(current);
    streams(local,remote);
  }

  function clear(message=''){
    const active=current;
    current=null;
    if(peer){
      peer.onconnectionstatechange=null;
      peer.ontrack=null;
      peer.close();
    }
    peer=null;
    local?.getTracks().forEach(track=>track.stop());
    local=null;
    remote=null;
    applyAnswer=false;
    show();
    if(message)toast(message);
    return active;
  }

  async function media(call){
    if(!navigator.mediaDevices?.getUserMedia||!('RTCPeerConnection' in globalThis))
      throw new Error('Calls need a supported browser on HTTPS or localhost.');
    const {iceServers}=await api('calls/config');
    const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:call.mode==='video'});
    if(current!==call){
      stream.getTracks().forEach(track=>track.stop());
      throw new Error('Call cancelled.');
    }
    local=stream;
    peer=new RTCPeerConnection({iceServers});
    const connection=peer;
    connection.ontrack=event=>{
      if(current!==call)return;
      remote=event.streams[0];
      streams(local,remote);
    };
    connection.onconnectionstatechange=()=>{
      if(current!==call)return;
      if(connection.connectionState==='connected'){
        call.phase='Connected';
        show();
      }
      if(connection.connectionState==='failed')end('ended','Could not connect the call. Please try again.').catch(()=>{});
    };
    for(const track of local.getTracks())connection.addTrack(track,local);
    streams(local,remote);
    return connection;
  }

  async function gather(connection, description){
    await connection.setLocalDescription(description);
    if(connection.iceGatheringState!=='complete'){
      await new Promise(resolve=>{
        const stop=()=>{
          clearTimeout(timer);
          connection.removeEventListener('icegatheringstatechange',check);
          resolve();
        };
        const check=()=>{if(connection.iceGatheringState==='complete')stop();};
        const timer=setTimeout(stop,4000);
        connection.addEventListener('icegatheringstatechange',check);
      });
    }
    return connection.localDescription.sdp;
  }

  async function start(room,mode,demo){
    if(current)return toast('Finish your current call first.');
    const call={room_id:room.id,mode,name:room.name,phase:demo?'Demo call':'Requesting device access',demo,incoming:false,startedAt:Date.now()};
    current=call;
    show();
    if(demo)return;
    try{
      const connection=await media(call);
      const sdp=await gather(connection,await connection.createOffer());
      if(current!==call)return;
      const {id}=await api('calls',{room_id:room.id,mode,sdp});
      if(current!==call){
        await api('calls',{id,state:'ended'},'PATCH');
        return;
      }
      call.id=id;
      call.startedAt=Date.now();
      call.phase='Ringing';
      show();
    }catch(error){if(current===call)clear(friendlyMediaError(error));}
  }

  function friendlyMediaError(error){
    if(error.name==='NotAllowedError')return 'Microphone or camera access was declined.';
    if(error.name==='NotFoundError')return 'The requested microphone or camera is unavailable.';
    return error.message;
  }

  async function accept(){
    const call=current;
    if(!call?.incoming||call.phase!=='Incoming call')return;
    call.phase='Connecting';
    show();
    try{
      const connection=await media(call);
      await connection.setRemoteDescription({type:'offer',sdp:call.offer});
      const sdp=await gather(connection,await connection.createAnswer());
      if(current!==call)return;
      const {ok}=await api('calls',{id:call.id,state:'accepted',sdp},'PATCH');
      if(!ok)clear('This call has expired.');
    }catch(error){if(current===call)await end('ended',friendlyMediaError(error));}
  }

  async function end(state='ended',message=''){
    const call=clear(message);
    if(call?.id&&!call.demo)await api('calls',{id:call.id,state},'PATCH');
  }

  function toggle(kind){
    const call=current;
    if(!call)return;
    const key=kind==='audio'?'muted':'cameraOff';
    call[key]=!call[key];
    for(const track of local?.getTracks()||[])if(track.kind===kind)track.enabled=!call[key];
    show();
  }

  async function poll(nameFor){
    if(!user()||busy||current?.demo)return;
    if(current&&!current.id)return;
    busy=true;
    const seen=current;
    try{
      const row=await api(seen?'calls?id='+encodeURIComponent(seen.id):'calls');
      if(current!==seen)return;
      if(!seen){
        if(row?.caller_id&&row.id!==received){
          received=row.id;
          current={...row,incoming:true,name:nameFor(row.caller_id),phase:'Incoming call'};
          show();
          toast('Incoming '+row.mode+' call');
        }
        return;
      }
      if(!row||['ended','declined'].includes(row.state)){
        clear(row?.state==='declined'?'Call declined.':'Call ended.');
        return;
      }
      if(row.state==='ringing'&&Date.now()-new Date(row.created_at).getTime()>=50000){
        await end('ended','No answer.');
        return;
      }
      if(!seen.incoming&&row.state==='accepted'&&row.answer&&!applyAnswer){
        try{
          await peer.setRemoteDescription({type:'answer',sdp:row.answer});
          applyAnswer=true;
          if(current===seen&&seen.phase!=='Connected'){seen.phase='Connecting';show();}
        }catch{await end('ended','Could not connect the call.');}
      }
    }finally{busy=false;}
  }

  return {start,accept,end,toggle,poll,clear};
}
