(()=> {
  const config=window.SKILLQUEST_SUPABASE||{};
  const ready=!!(config.url&&config.anonKey&&!String(config.url).includes('YOUR_')&&!String(config.anonKey).includes('YOUR_'));
  const $=id=>document.getElementById(id);
  let client=null,user=null;
  const status=(message,kind='info')=>{const el=$('authStatus');if(el){el.textContent=message;el.dataset.kind=kind}};
  const modal=$('authModal'),gate=$('welcomeGate');
  const showGate=()=>{document.body.classList.add('gate-locked');if(gate)gate.hidden=false};
  const enterApp=()=>{document.body.classList.remove('gate-locked');if(gate)gate.hidden=true;modal.hidden=true;modal.setAttribute('aria-hidden','true')};
  const open=(mode)=>{if(mode){$('authMode').value=mode;$('authPassword').setAttribute('autocomplete',mode==='signup'?'new-password':'current-password')}modal.hidden=false;modal.setAttribute('aria-hidden','false');status(ready?'Use your email and password to continue.':'Authentication needs to be connected to Supabase before accounts can be created.','info')};
  const close=()=>{modal.hidden=true;modal.setAttribute('aria-hidden','true')};
  const setButton=()=>{const b=$('authButton');if(b){b.textContent=user?'Sign out':'Sign in / Sign up';b.hidden=!!gate&&!gate.hidden===false}const n=$('authUser');if(n)n.textContent=user?(user.email||'Account'):''};
  if(!modal)return;
  showGate();
  $('gateSignIn')?.addEventListener('click',()=>open('signin'));
  $('gateSignUp')?.addEventListener('click',()=>open('signup'));
  $('gateGuest')?.addEventListener('click',enterApp);
  $('gateLanguage')?.addEventListener('click',()=> $('languageToggle')?.click());
  $('authButton')?.addEventListener('click',async()=>{if(user){if(client)await client.auth.signOut();return}open('signin')});
  $('authClose')?.addEventListener('click',close);
  modal.addEventListener('click',e=>{if(e.target===modal)close()});
  $('authMode')?.addEventListener('change',()=>{$('authPassword').setAttribute('autocomplete',$('authMode').value==='signup'?'new-password':'current-password')});
  $('authForm')?.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!ready||!client){status('Authentication is not configured. Add your Supabase project URL and anon key to supabase-config.js first.','error');return}
    const email=$('authEmail').value.trim(),password=$('authPassword').value,mode=$('authMode').value;
    const {data,error}=await (mode==='signup'?client.auth.signUp({email,password}):client.auth.signInWithPassword({email,password}));
    if(error){status(error.message,'error');return}
    if(mode==='signup'&&!data.session){status('Account created. Check your email to confirm your address, then sign in.','success');return}
    user=data.user||data.session?.user||null;enterApp();setButton();
  });
  const cloudSave=async state=>{if(!client||!user)return;const {error}=await client.from('user_progress').upsert({user_id:user.id,progress:state,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)console.error('SkillQuest cloud save:',error.message)};
  window.skillQuestCloudSave=cloudSave;
  const loadProgress=async()=>{
    if(!client||!user||!window.skillQuestState)return;
    const {data,error}=await client.from('user_progress').select('progress').eq('user_id',user.id).maybeSingle();
    if(error){status('Could not load cloud progress: '+error.message,'error');return}
    if(data?.progress){Object.assign(window.skillQuestState,data.progress);window.skillQuestPersist?.();window.skillQuestRender?.()}
    else await cloudSave(window.skillQuestState);
  };
  const start=async()=>{
    if(!ready){setButton();return}
    if(!window.supabase?.createClient){status('Supabase library did not load. Check your internet connection.','error');return}
    client=window.supabase.createClient(config.url,config.anonKey);
    const {data}=await client.auth.getSession();user=data.session?.user||null;setButton();
    if(user){enterApp();await loadProgress()}else showGate();
    client.auth.onAuthStateChange(async(_event,session)=>{
      user=session?.user||null;setButton();
      if(user){enterApp();await loadProgress()}else showGate();
    });
  };
  start();
})();