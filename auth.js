(()=> {
  const config=window.SKILLQUEST_SUPABASE||{};
  const ready=!!(config.url&&config.anonKey&&!String(config.url).includes('YOUR_')&&!String(config.anonKey).includes('YOUR_'));
  const $=id=>document.getElementById(id);
  let client=null,user=null;
  const status=(message,kind='info')=>{const el=$('authStatus');if(el){el.textContent=message;el.dataset.kind=kind}};
  const modal=$('authModal');
  const open=()=>{modal.hidden=false;modal.setAttribute('aria-hidden','false')};
  const close=()=>{modal.hidden=true;modal.setAttribute('aria-hidden','true')};
  const setButton=()=>{const b=$('authButton');if(b)b.textContent=user?'Sign out':'Sign in / Sign up';const n=$('authUser');if(n)n.textContent=user?(user.email||'Account'):''};
  if(!modal)return;
  $('authButton')?.addEventListener('click',async()=>{if(user){await client.auth.signOut();return}open()});
  $('authClose')?.addEventListener('click',close);
  $('authModal')?.addEventListener('click',e=>{if(e.target===modal)close()});
  $('authForm')?.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!ready){status('Authentication is not configured yet. Add your Supabase project URL and anon key to supabase-config.js.','error');return}
    const email=$('authEmail').value.trim(),password=$('authPassword').value,mode=$('authMode').value;
    const action=mode==='signup'?client.auth.signUp({email,password}):client.auth.signInWithPassword({email,password});
    const {data,error}=await action;
    if(error){status(error.message,'error');return}
    if(mode==='signup'&&!data.session){status('Account created. Check your email to confirm your address.','success');return}
    status('Signed in successfully.','success');close();
  });
  const cloudSave=async state=>{
    if(!client||!user)return;
    const {error}=await client.from('user_progress').upsert({user_id:user.id,progress:state,updated_at:new Date().toISOString()},{onConflict:'user_id'});
    if(error)console.error('SkillQuest cloud save:',error.message);
  };
  window.skillQuestCloudSave=cloudSave;
  const loadProgress=async()=>{
    if(!client||!user||!window.skillQuestState)return;
    const {data,error}=await client.from('user_progress').select('progress').eq('user_id',user.id).maybeSingle();
    if(error){status('Could not load cloud progress: '+error.message,'error');return}
    if(data?.progress){Object.assign(window.skillQuestState,data.progress);window.skillQuestPersist?.();window.skillQuestRender?.()}
    else await cloudSave(window.skillQuestState);
  };
  const start=async()=>{
    if(!ready){status('Supabase setup required before accounts can be used.','error');setButton();return}
    if(!window.supabase?.createClient){status('Supabase library did not load. Check your internet connection.','error');return}
    client=window.supabase.createClient(config.url,config.anonKey);
    const {data}=await client.auth.getSession();user=data.session?.user||null;setButton();if(user)await loadProgress();
    client.auth.onAuthStateChange(async(_event,session)=>{user=session?.user||null;setButton();if(user)await loadProgress()});
  };
  start();
})();