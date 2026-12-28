// The audio thread owns playback and the loop boundary. Camera changes and
// long WebGL frames never schedule, seek or restart the track.
export function setupMusic(button){
  const channel=window.BroadcastChannel && new BroadcastChannel('temple-walk-music');
  let context,source,loading;
  // Each visit starts with music selected. Wait for a gesture to unlock audio.
  let enabled=true,practicing=false;

  function showState(label,playing=false){
    button.textContent=label;
    button.setAttribute('aria-pressed',String(playing));
  }
  function pause(){
    enabled=false;
    if(context)context.suspend().catch(console.warn);
    showState('Music off');
  }
  if(channel)channel.onmessage=pause;

  async function loadTrack(){
    const response=await fetch(new URL('./music/bgm.mp3',import.meta.url));
    if(!response.ok)throw new Error('Music request failed ('+response.status+')');
    const buffer=await context.decodeAudioData(await response.arrayBuffer());
    const volume=context.createGain();
    volume.gain.value=.35;
    volume.connect(context.destination);
    source=context.createBufferSource();
    source.buffer=buffer;
    source.loop=true;
    source.connect(volume);
    source.start();
  }

  async function play(){
    if(practicing)return;
    if(enabled && context?.state==='running')return;
    enabled=true;
    button.title='Toggle music (B)';
    showState('Loading music',true);
    try {
      // Resume inside the input gesture. Rapid toggles share the same decode
      // and suspend/resume the same source at its current sample.
      context??=new AudioContext({latencyHint:'playback'});
      channel?.postMessage('playing');
      const resumed=context.resume();
      loading??=loadTrack().catch(error=>{
        loading=null;
        throw error;
      });
      await Promise.all([resumed,loading]);
      if(enabled&&!practicing)showState('Music on',true);
    } catch(error){
      console.warn('Music unavailable',error);
      pause();
      button.title='Music unavailable. Click to retry';
    }
  }
  function toggle(){
    if(practicing)return;
    if(enabled)pause();
    else play();
  }
  button.onclick=toggle;
  return {
    toggle,
    beginPractice(){
      practicing=true;
      if(context)context.suspend().catch(console.warn);
    },
    enterWalk(){
      if(!practicing)return;
      practicing=false;
      if(enabled)play();
    },
    start(){if(enabled && !practicing && !context)play();}
  };
}
