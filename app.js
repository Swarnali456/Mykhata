(() => {
  const cfg = window.MYKHATA_CONFIG || {};
  const ready = cfg.supabaseUrl && cfg.supabaseAnonKey &&
    !cfg.supabaseUrl.startsWith("YOUR_") && !cfg.supabaseAnonKey.startsWith("YOUR_");
  const $ = id => document.getElementById(id);
  const categories = {
    expense: ["Food","Travel","Shopping","Education","Bills","Health","Entertainment","Other"],
    income: ["Pocket money","Family","Scholarship","Gift","Other"]
  };
  let supabase, user, transactions = [], budget = null, goals = [], authMode = "login";

  const money = n => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(Number(n||0));
  const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
  const monthKey = () => today().slice(0,7);
  const escapeHtml = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const message = (id,text,error=false) => { $(id).textContent=text; $(id).style.color=error?"#dc5656":"#0f9f76"; };

  function setCategories(type) {
    $("tx-category").innerHTML = categories[type].map(x=>`<option>${escapeHtml(x)}</option>`).join("");
  }
  function showAuth() { $("auth-view").classList.remove("hidden"); $("app-view").classList.add("hidden"); $("logout-btn").classList.add("hidden"); $("user-email").textContent=""; }
  function showApp() { $("auth-view").classList.add("hidden"); $("app-view").classList.remove("hidden"); $("logout-btn").classList.remove("hidden"); $("user-email").textContent=user.email||""; }

  async function loadData() {
    const [tx,bud,goal] = await Promise.all([
      supabase.from("transactions").select("*").order("date",{ascending:false}).order("created_at",{ascending:false}),
      supabase.from("budgets").select("*").eq("month",monthKey()).maybeSingle(),
      supabase.from("savings_goals").select("*").order("created_at",{ascending:false})
    ]);
    for (const r of [tx,bud,goal]) if (r.error) throw r.error;
    transactions=tx.data||[]; budget=bud.data||null; goals=goal.data||[];
    render();
  }
  function render() {
    const income=transactions.filter(t=>t.type==="income").reduce((a,t)=>a+Number(t.amount),0);
    const expense=transactions.filter(t=>t.type==="expense").reduce((a,t)=>a+Number(t.amount),0);
    $("total-income").textContent=money(income); $("total-expense").textContent=money(expense); $("balance").textContent=money(income-expense);
    $("current-month").textContent=new Date().toLocaleDateString("en-IN",{month:"long",year:"numeric"});
    const monthExpense=transactions.filter(t=>t.type==="expense" && t.date?.startsWith(monthKey())).reduce((a,t)=>a+Number(t.amount),0);
    $("budget-spent").textContent=`${money(monthExpense)} spent`;
    $("budget-limit").textContent=budget?`of ${money(budget.amount)}`:"No budget set";
    $("budget-progress").style.width=budget?`${Math.min(100,monthExpense/Number(budget.amount)*100)}%`:"0%";
    $("budget-progress").style.background=budget && monthExpense>Number(budget.amount)?"#dc5656":"#0f9f76";
    if(budget) $("budget-amount").value=budget.amount;
    renderTransactions(); renderGoals();
  }
  function renderTransactions() {
    const q=$("search-tx").value.toLowerCase(), type=$("filter-type").value;
    const rows=transactions.filter(t=>(type==="all"||t.type===type) && `${t.note||""} ${t.category||""}`.toLowerCase().includes(q));
    $("transactions-body").innerHTML=rows.length?rows.map(t=>`<tr><td>${escapeHtml(t.date)}</td><td>${escapeHtml(t.note||"—")}</td><td>${escapeHtml(t.category)}</td><td>${t.type==="income"?"Received":"Expense"}</td><td class="right ${t.type==="income"?"amount-income":"amount-expense"}">${t.type==="income"?"+":"−"}${money(t.amount)}</td><td><button class="delete-btn" data-delete="${t.id}" aria-label="Delete transaction">Delete</button></td></tr>`).join(""):`<tr><td colspan="6" class="empty">No matching transactions.</td></tr>`;
  }
  function renderGoals() {
    $("goals-list").innerHTML=goals.length?goals.map(g=>`<div class="goal"><div class="goal-top"><strong>${escapeHtml(g.name)}</strong><small>${money(g.saved_amount)} / ${money(g.target_amount)}</small></div><div class="progress"><div style="width:${Math.min(100,Number(g.saved_amount)/Number(g.target_amount)*100)}%"></div></div><small>Saved ${Math.round(Number(g.saved_amount)/Number(g.target_amount)*100)}% · <button class="delete-btn" data-goal-delete="${g.id}">Delete</button></small></div>`).join(""):'<p class="muted tiny">No savings goals yet.</p>';
  }
  async function handleAuth(e) {
    e.preventDefault(); if(!ready){message("auth-message","First add your Supabase URL and anon/publishable key in config.js.",true);return;}
    const email=$("email").value.trim(),password=$("password").value;
    const result=authMode==="signup"?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});
    if(result.error){message("auth-message",result.error.message,true);return;}
    if(authMode==="signup"&&!result.data.session){message("auth-message","Account created. Check your email to confirm, then log in.");return;}
    message("auth-message",""); if(result.data.user){user=result.data.user;showApp();await loadData();}
  }
  $("login-tab").onclick=()=>{authMode="login";$("login-tab").classList.add("active");$("signup-tab").classList.remove("active");$("auth-submit").textContent="Log in";$("password").autocomplete="current-password";message("auth-message","");};
  $("signup-tab").onclick=()=>{authMode="signup";$("signup-tab").classList.add("active");$("login-tab").classList.remove("active");$("auth-submit").textContent="Create account";$("password").autocomplete="new-password";message("auth-message","");};
  $("auth-form").addEventListener("submit",e=>handleAuth(e).catch(err=>message("auth-message",err.message,true)));
  $("google-btn").onclick=async()=>{if(!ready){message("auth-message","First configure Supabase in config.js.",true);return;}const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}});if(error)message("auth-message",error.message,true);};
  $("logout-btn").onclick=async()=>{await supabase.auth.signOut();user=null;showAuth();};
  $("tx-type").onchange=e=>setCategories(e.target.value);
  $("tx-date").value=today(); setCategories("expense");
  $("transaction-form").onsubmit=async e=>{
    e.preventDefault();const payload={user_id:user.id,type:$("tx-type").value,amount:Number($("tx-amount").value),category:$("tx-category").value,date:$("tx-date").value,note:$("tx-note").value.trim()};
    const {error}=await supabase.from("transactions").insert(payload);if(error){message("tx-message",error.message,true);return;}
    $("transaction-form").reset();$("tx-date").value=today();setCategories("expense");message("tx-message","Transaction saved.");await loadData();
  };
  $("budget-form").onsubmit=async e=>{e.preventDefault();const amount=Number($("budget-amount").value);const {error}=await supabase.from("budgets").upsert({user_id:user.id,month:monthKey(),amount},{onConflict:"user_id,month"});if(error){message("budget-message",error.message,true);return;}message("budget-message","Budget saved.");await loadData();};
  $("goal-form").onsubmit=async e=>{e.preventDefault();const {error}=await supabase.from("savings_goals").insert({user_id:user.id,name:$("goal-name").value.trim(),target_amount:Number($("goal-target").value),saved_amount:0});if(error){message("goal-message",error.message,true);return;}$("goal-form").reset();message("goal-message","Savings goal added.");await loadData();};
  $("transactions-body").addEventListener("click",async e=>{const id=e.target.dataset.delete;if(!id)return;if(!confirm("Delete this transaction?"))return;const {error}=await supabase.from("transactions").delete().eq("id",id);if(error){alert(error.message);return;}await loadData();});
  $("goals-list").addEventListener("click",async e=>{const id=e.target.dataset.goalDelete;if(!id)return;if(!confirm("Delete this savings goal?"))return;const {error}=await supabase.from("savings_goals").delete().eq("id",id);if(error){alert(error.message);return;}await loadData();});
  $("search-tx").oninput=renderTransactions;$("filter-type").onchange=renderTransactions;

  if(!ready){showAuth();message("auth-message","Setup needed: add your Supabase project URL and anon/publishable key in config.js.");return;}
  supabase=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
  supabase.auth.getSession().then(async({data})=>{if(data.session){user=data.session.user;showApp();try{await loadData();}catch(e){message("tx-message",e.message,true);}}else showAuth();});
  supabase.auth.onAuthStateChange(async(_event,session)=>{if(session){user=session.user;showApp();try{await loadData();}catch(e){message("tx-message",e.message,true);}}else{user=null;showAuth();}});
  if("serviceWorker" in navigator && location.protocol!=="file:") window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();