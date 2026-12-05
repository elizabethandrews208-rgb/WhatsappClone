 /* =====================================================================
   Chatly demo: the contacts reply automatically (simple built-in bots)
   and everything is saved in this browser (localStorage).
   For real messaging between people you need a server, e.g. Node.js +
   Socket.io + MongoDB. Replace load()/save() and the reply bots below
   with calls to your backend.
   ===================================================================== */
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function hue(n){var h=0;for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))%360;return "hsl("+h+",55%,45%)"}
function av(n){return '<i class="av" style="background:'+hue(n)+'">'+esc((n.replace(/[^\p{L}\p{N}]/gu,"")[0]||"?").toUpperCase())+'</i>'}
function say(m){var t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(say.t);say.t=setTimeout(function(){t.hidden=true},2200)}
function hhmm(t){return new Date(t).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}
function dayKey(t){var d=new Date(t);return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate()}
function dayLabel(t){var n=new Date(),d=new Date(t);if(dayKey(t)===dayKey(n))return "Today";var y=new Date(n);y.setDate(n.getDate()-1);if(dayKey(t)===dayKey(y))return "Yesterday";return d.toLocaleDateString(undefined,{day:"numeric",month:"long",year:"numeric"})}
function listTime(t){var n=new Date();if(dayKey(t)===dayKey(n))return hhmm(t);var y=new Date(n);y.setDate(n.getDate()-1);return dayKey(t)===dayKey(y)?"Yesterday":new Date(t).toLocaleDateString(undefined,{day:"numeric",month:"short"})}

var CONTACTS=[
  {id:"c1",name:"Aisha Bello",status:"online",kind:"friend"},
  {id:"c2",name:"Tunde Eats",status:"last seen today at 09:12",kind:"friend"},
  {id:"c3",name:"Chioma Travels",status:"last seen yesterday",kind:"friend"},
  {id:"g1",name:"Family 👨‍👩‍👧",group:true,members:["Mum","Dad","Kemi"],kind:"family"},
  {id:"c4",name:"Chatly Assistant",status:"online",kind:"support"}
];
var EMOJI=["😀","😂","😍","👍","🙏","🎉","🔥","❤️","😎","🤔","😢","👋","😊","🙌","💯","😅"];
var IMG_OK=/^data:image\/(jpeg|png|webp|gif);base64,/;
var REPLIES={
  friend:[[/\b(hi|hello|hey)\b/i,["Hey! 👋 How are you?","Hello there! 😊"]],[/how are you|how far|wassup|what'?s up/i,["I'm good, thanks! You?","Doing great, just busy. You?"]],[/thank/i,["You're welcome! 😊","Anytime! 🙌"]],[/\b(bye|goodnight|night)\b/i,["Bye! Talk soon 👋","Goodnight! 🌙"]],[/\?/,["Good question, let me think 🤔","Hmm, I'll check and tell you.","Probably yes! 😄"]]],
  family:[[/\b(hi|hello|hey)\b/i,["Hello dear! ❤️","Hi! We were just talking about you."]],[/dinner|food|eat|cook/i,["I'm cooking jollof! 🍲","Bring drinks please 🥤"]],[/thank/i,["You're welcome, dear 😊"]],[/\?/,["We'll talk about it on Sunday.","Ask your father 😄"]]],
  support:[[/\b(hi|hello|hey)\b/i,["Hello! I'm the Chatly Assistant. Ask me how to reply, send photos or delete messages."]],[/reply|quote/i,["To reply to a message, tap the ⌄ on it and choose Reply."]],[/photo|image|picture|attach/i,["Tap the 📎 button to attach a photo, then press send."]],[/delete|remove/i,["Tap the ⌄ on a message and choose Delete. Your own messages show “This message was deleted”."]],[/tick|read|deliver/i,["One grey tick = sent, two grey = delivered, two blue = read."]],[/group/i,["The Family chat is a group. Several people can reply."]],[/thank/i,["Happy to help! 😊"]]]
};
var GENERIC={friend:["Haha true 😄","Okay, noted 👍","Tell me more!","Sounds good 🙌","😂😂","Nice one!","Let me get back to you on that."],family:["Okay dear 👍","God bless you ❤️","Take care of yourself.","We'll see on Sunday 🍲"],support:["I can help with replying, photos, deleting messages and read ticks. Try asking about one of them!"]};
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function botText(c,text,hasImg){
  if(hasImg&&!text)return pick(["Nice photo! 😍","Wow, love this! 🔥","Beautiful 😊"]);
  var pool=REPLIES[c.kind]||[];for(var i=0;i<pool.length;i++)if(pool[i][0].test(text))return pick(pool[i][1]);
  return pick(GENERIC[c.kind]||GENERIC.friend);
}

/* ---------- state ---------- */
function seed(){
  var n=Date.now(),M=60000,H=36e5,D=864e5;
  return {me:null,chats:{
    c1:{unread:1,msgs:[{id:"s1",from:"c1",text:"Hey! Are we still meeting later?",ts:n-2*H},{id:"s2",from:"me",text:"Yes, 5pm works for me 👍",ts:n-2*H+5*M,status:"read"},{id:"s3",from:"c1",text:"Perfect, see you there! 🙌",ts:n-20*M}]},
    c2:{unread:0,msgs:[{id:"s4",from:"c2",text:"Try the new suya spot, it's 🔥",ts:n-D-2*H}]},
    c3:{unread:0,msgs:[{id:"s5",from:"c3",text:"Sunrise at the beach was unreal 🌅",ts:n-2*D}]},
    g1:{unread:2,msgs:[{id:"s6",from:"g1",who:"Mum",text:"Dinner on Sunday, everyone is coming 🍲",ts:n-5*H},{id:"s7",from:"g1",who:"Kemi",text:"I'll bring dessert 🍰",ts:n-4*H}]},
    c4:{unread:1,msgs:[{id:"s8",from:"c4",text:"Welcome to Chatly! 👋 Ask me how to reply, send photos or delete messages.",ts:n-10*M}]}
  }};
}
function load(){try{var v=JSON.parse(localStorage.getItem("chatly_v1")||"null");if(v&&v.chats)return v}catch(e){}return seed()}
function save(){try{localStorage.setItem("chatly_v1",JSON.stringify(S));return true}catch(e){say("Storage is full. Clear a chat with photos.");return false}}
var S=load(),cur=null,replyTo=null,pending=null,menuFor=null,typing={};
/* messages still showing sent/delivered from a previous visit are treated as read */
Object.keys(S.chats).forEach(function(k){S.chats[k].msgs.forEach(function(m){if(m.from==="me"&&m.status!=="read")m.status="read"})});
function C(id){return CONTACTS.filter(function(c){return c.id===id})[0]}
function last(id){var m=S.chats[id].msgs;return m[m.length-1]}

/* ---------- join / out ---------- */
function showApp(){var on=!!S.me;$("join").hidden=on;$("app").hidden=!on;
  if(on){$("meName").textContent=S.me.name;$("meAv").outerHTML=av(S.me.name).replace("<i ",'<i id="meAv" ');drawList();if(!cur)showPane()}}
$("jBtn").onclick=function(){var n=$("jName").value.trim().replace(/\s+/g," ");if(n.length<2)return $("jErr").textContent="Please enter your name.";$("jErr").textContent="";S.me={name:n};save();showApp()};
$("jName").addEventListener("keydown",function(e){if(e.key==="Enter")$("jBtn").click()});
$("out").onclick=function(){if(confirm("Sign out? Your chats stay saved on this device.")){S.me=null;cur=null;save();showApp()}};

/* ---------- chat list ---------- */
function preview(c){
  var m=last(c.id);if(!m)return "";
  if(typing[c.id])return '<span class="p ty">typing…</span>';
  var who=m.from==="me"?"You: ":(c.group&&m.who?m.who+": ":"");
  return '<span class="p">'+esc(who)+(m.deleted?"🚫 This message was deleted":m.img?"📷 Photo"+(m.text?" "+esc(m.text):""):esc(m.text))+'</span>';
}
function drawList(){
  var q=$("csearch").value.trim().toLowerCase();
  var l=CONTACTS.filter(function(c){var m=last(c.id);return !q||c.name.toLowerCase().indexOf(q)>-1||(m&&(m.text||"").toLowerCase().indexOf(q)>-1)})
    .sort(function(a,b){return (last(b.id)||{ts:0}).ts-(last(a.id)||{ts:0}).ts});
  $("clist").innerHTML=l.length?l.map(function(c){var u=S.chats[c.id].unread,m=last(c.id);
    return '<button class="ci'+(c.id===cur?' on':'')+(u?' hasu':'')+'" data-chat="'+c.id+'">'+av(c.name)+'<div class="t"><div class="r"><b>'+esc(c.name)+'</b><small class="tm">'+(m?listTime(m.ts):"")+'</small></div><div class="r">'+preview(c)+(u?'<span class="u">'+u+'</span>':'')+'</div></div></button>'}).join(""):'<p class="sub" style="padding:16px">No chats found.</p>';
}
$("csearch").addEventListener("input",drawList);
$("clist").addEventListener("click",function(e){var b=e.target.closest("[data-chat]");if(b)openChat(b.dataset.chat)});

/* ---------- conversation ---------- */
function showPane(){$("noc").hidden=!!cur;$("cv").hidden=!cur;$("app").dataset.view=cur?"chat":"list"}
function openChat(id){
  cur=id;S.chats[id].unread=0;replyTo=null;pending=null;menuFor=null;save();
  var c=C(id);$("chAv").outerHTML=av(c.name).replace("<i ",'<i id="chAv" ');$("chName").textContent=c.name;
  $("rp").hidden=true;$("pv").hidden=true;$("emo").hidden=true;showPane();drawHead();drawMsgs(true);drawList();
  if(window.innerWidth>780)$("text").focus({preventScroll:true});
}
function drawHead(){if(!cur)return;var c=C(cur);$("chSub").textContent=typing[cur]?(c.group?typing[cur]+" is typing…":"typing…"):(c.group?c.members.join(", ")+", You":c.status)}
function ticks(m){if(m.from!=="me"||m.deleted)return "";var s=m.status||"sent";return '<span class="k'+(s==="read"?' read':'')+'" aria-label="'+s+'">'+(s==="sent"?"✓":"✓✓")+'</span>'}
function drawMsgs(scroll){
  if(!cur)return;var box=$("msgs"),near=box.scrollHeight-box.scrollTop-box.clientHeight<90,c=C(cur),prev="",html="";
  S.chats[cur].msgs.forEach(function(m){
    var dk=dayKey(m.ts);if(dk!==prev){html+='<div class="day">'+dayLabel(m.ts)+'</div>';prev=dk}
    var me=m.from==="me";
    html+='<div class="m'+(me?' me':'')+(m.deleted?' del':'')+'" data-id="'+m.id+'">'+
      (c.group&&!me&&m.who?'<div class="sn" style="color:'+hue(m.who)+'">'+esc(m.who)+'</div>':'')+
      (m.reply&&!m.deleted?'<div class="qt"><b>'+esc(m.reply.who)+'</b>'+esc(m.reply.text)+'</div>':'')+
      (m.img&&!m.deleted&&IMG_OK.test(m.img)?'<img class="pic" src="'+esc(m.img)+'" alt="Shared photo">':'')+
      '<div class="tx">'+(m.deleted?"🚫 This message was deleted":esc(m.text||""))+'</div>'+
      '<span class="mt">'+hhmm(m.ts)+ticks(m)+'</span>'+
      (m.deleted?'':'<button class="dd" data-menu="'+m.id+'" aria-label="Message options">⌄</button>')+
      (menuFor===m.id?'<div class="mn"><button data-act="reply">Reply</button>'+(m.text?'<button data-act="copy">Copy</button>':'')+'<button data-act="del">'+(me?"Delete for everyone":"Delete for me")+'</button></div>':'')+'</div>';
  });
  box.innerHTML=html||'<div class="day">No messages yet</div>';
  if(scroll||near)box.scrollTop=box.scrollHeight;
}
$("back").onclick=function(){cur=null;showPane();drawList()};
$("clr").onclick=function(){if(!cur||!confirm("Clear all messages in this chat?"))return;S.chats[cur].msgs=[];save();drawMsgs(true);drawList()};

/* ---------- sending ---------- */
function addMsg(id,m){S.chats[id].msgs.push(m);save()}
function send(){
  if(!cur)return;var text=$("text").value.trim();if(!text&&!pending)return;
  var m={id:uid(),from:"me",text:text,ts:Date.now(),status:"sent"};if(pending)m.img=pending;
  if(replyTo)m.reply={who:replyTo.who,text:replyTo.text};
  var id=cur,img=!!pending;addMsg(id,m);
  $("text").value="";pending=null;replyTo=null;$("pv").hidden=true;$("rp").hidden=true;$("emo").hidden=true;
  drawMsgs(true);drawList();botFlow(id,m,text,img);
}
$("form").addEventListener("submit",function(e){e.preventDefault();send()});
function setStatus(id,mid,s){var m=S.chats[id].msgs.filter(function(x){return x.id===mid})[0];if(m&&m.status!==s){m.status=s;save();if(cur===id)drawMsgs(false)}}
function botFlow(id,m,text,img){
  var c=C(id);
  setTimeout(function(){setStatus(id,m.id,"delivered")},500);
  setTimeout(function(){
    setStatus(id,m.id,"read");
    var who=c.group?pick(c.members):"";typing[id]=who||true;drawHead();drawList();
    setTimeout(function(){
      delete typing[id];var r={id:uid(),from:id,text:botText(c,text,img),ts:Date.now()};if(who)r.who=who;
      addMsg(id,r);if(cur===id){drawMsgs(true);drawHead()}else{S.chats[id].unread++;save()}drawList();
    },1200+Math.random()*1600);
  },900+Math.random()*900);
}

/* ---------- message menu, reply, photo, emoji ---------- */
document.addEventListener("click",function(e){
  var t=e.target,b;
  if(b=t.closest("[data-menu]")){menuFor=menuFor===b.dataset.menu?null:b.dataset.menu;drawMsgs(false);return}
  if(b=t.closest("[data-act]")){
    var el=b.closest("[data-id]"),m=S.chats[cur].msgs.filter(function(x){return x.id===el.dataset.id})[0],a=b.dataset.act;menuFor=null;
    if(a==="reply"){replyTo={who:m.from==="me"?"You":(m.who||C(m.from).name),text:m.deleted?"Deleted message":(m.text||"📷 Photo")};$("rpWho").textContent=replyTo.who;$("rpText").textContent=replyTo.text;$("rp").hidden=false;$("text").focus()}
    if(a==="copy"){if(navigator.clipboard)navigator.clipboard.writeText(m.text).then(function(){say("Copied")},function(){say("Couldn’t copy")});else say("Couldn’t copy")}
    if(a==="del"){if(m.from==="me"){m.deleted=true;delete m.img;m.text=""}else S.chats[cur].msgs=S.chats[cur].msgs.filter(function(x){return x.id!==m.id});save();drawList()}
    drawMsgs(false);return}
  if(menuFor&&!t.closest(".mn")){menuFor=null;drawMsgs(false)}
});
$("rpX").onclick=function(){replyTo=null;$("rp").hidden=true};
$("attach").onclick=function(){$("photo").click()};
function readImage(file,cb){
  if(!file||!/^image\//.test(file.type))return cb(null);var r=new FileReader();r.onerror=function(){cb(null)};
  r.onload=function(){var im=new Image();im.onerror=function(){cb(null)};
    im.onload=function(){var s=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);cb(c.toDataURL("image/jpeg",.75))};im.src=r.result};r.readAsDataURL(file);
}
$("photo").onchange=function(e){readImage(e.target.files[0],function(d){if(!d)return say("Couldn’t use that photo.");pending=d;$("pvImg").src=d;$("pv").hidden=false;$("text").focus()});e.target.value=""};
$("pvX").onclick=function(){pending=null;$("pv").hidden=true};
$("emo").innerHTML=EMOJI.map(function(x){return '<button type="button" data-e="'+x+'">'+x+'</button>'}).join("");
$("emoBtn").onclick=function(){$("emo").hidden=!$("emo").hidden};
$("emo").addEventListener("click",function(e){var b=e.target.closest("[data-e]");if(b){$("text").value+=b.dataset.e;$("text").focus()}});

/* ---------- contact, images, menu, routing ---------- */
$("cs").onclick=function(){location.href="mailto:hello@chatly.example?subject="+encodeURIComponent("Message from "+($("cn").value||"website"))+"&body="+encodeURIComponent($("ct").value)};
document.addEventListener("error",function(e){
  var im=e.target;if(im.tagName!=="IMG"||im.dataset.failed)return;im.dataset.failed=1;
  im.src="data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#dfeae7"/><text x="200" y="175" font-size="90" text-anchor="middle">'+(im.dataset.e||"💬")+'</text></svg>');
},true);
var bg=$("bg"),nav=$("nav");
function closeNav(){nav.classList.remove("open");bg.classList.remove("open");bg.setAttribute("aria-expanded","false");document.body.classList.remove("menu-open")}
bg.onclick=function(e){e.stopPropagation();var o=nav.classList.toggle("open");bg.classList.toggle("open",o);document.body.classList.toggle("menu-open",o);bg.setAttribute("aria-expanded",o)};
document.addEventListener("click",function(e){if(nav.classList.contains("open")&&!e.target.closest("#nav"))closeNav()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){closeNav();menuFor=null;if(cur)drawMsgs(false)}});
window.addEventListener("resize",function(){if(window.innerWidth>780)closeNav()});
function route(){
  var p=(location.hash||"#home").slice(1);if(["home","chats","about","contact"].indexOf(p)<0)p="home";
  document.body.dataset.page=p;document.querySelectorAll("nav.links a").forEach(function(a){a.classList.toggle("on",a.dataset.p===p)});
  closeNav();window.scrollTo(0,0);
}
window.addEventListener("hashchange",route);
$("yr").textContent=new Date().getFullYear();
showApp();route();