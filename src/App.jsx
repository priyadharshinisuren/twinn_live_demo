import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Send, Sparkles, ShoppingBag, Radio, Volume2, Bot, User, Heart, ShoppingCart, Zap } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";
const starterProducts = [
  {id:1,name:"Aura Wireless Headphones",category:"Electronics",price:2499,description:"Comfort-fit wireless headphones with deep bass and 30-hour battery.",tags:["audio","music","wireless","headphones"],emoji:"🎧"},
  {id:2,name:"Luma Smart Watch",category:"Wearables",price:3299,description:"Fitness tracking, heart-rate insights, notifications and a bright display.",tags:["fitness","watch","health","wearable"],emoji:"⌚"},
  {id:3,name:"Cloud Everyday Backpack",category:"Lifestyle",price:1599,description:"Lightweight water-resistant backpack with a padded laptop sleeve.",tags:["travel","bag","work","laptop"],emoji:"🎒"},
  {id:4,name:"Glow Desk Lamp",category:"Home",price:999,description:"Dimmable LED desk lamp with warm and cool light modes.",tags:["home","study","light","lamp"],emoji:"💡"}
];

export default function App() {
  const [products,setProducts] = useState(starterProducts);
  const [selected,setSelected] = useState(starterProducts[0]);
  const [messages,setMessages] = useState([{role:"assistant",text:"Hi! I'm your TWINN.LIVE AI shopping twin. Tell me what you're looking for, your budget, or what matters most to you. I can help you discover the right product."}]);
  const [input,setInput] = useState("");
  const [listening,setListening] = useState(false);
  const [speaking,setSpeaking] = useState(false);
  const [busy,setBusy] = useState(false);
  const [cart,setCart] = useState([]);
  const [voiceSupported,setVoiceSupported] = useState(true);
  const recognition = useRef(null);
  const chatEnd = useRef(null);

  useEffect(()=>{ chatEnd.current?.scrollIntoView({behavior:"smooth"}); },[messages]);
  useEffect(()=>{
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceSupported(false); return; }
    const rec = new SR(); rec.lang="en-IN"; rec.continuous=false; rec.interimResults=false;
    rec.onresult=(e)=>{ const spoken=e.results[0][0].transcript; setInput(spoken); setListening(false); };
    rec.onerror=()=>setListening(false); rec.onend=()=>setListening(false);
    recognition.current=rec;
  },[]);

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang="en-IN"; utterance.rate=1; utterance.onstart=()=>setSpeaking(true); utterance.onend=()=>setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }
  function toggleMic() {
    if (!recognition.current) return;
    if (listening) { recognition.current.stop(); setListening(false); }
    else { setInput(""); recognition.current.start(); setListening(true); }
  }
  async function send(text=input) {
    const question=text.trim(); if(!question || busy) return;
    setInput(""); setMessages(m=>[...m,{role:"user",text:question}]); setBusy(true);
    try {
      const res=await fetch(`${API}/chat`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:question,products,selected_product_id:selected?.id})});
      if(!res.ok) throw new Error("API unavailable");
      const data=await res.json();
      setMessages(m=>[...m,{role:"assistant",text:data.answer,recommendations:data.recommendations||[]}]);
      if(data.recommendations?.length){ const match=products.find(p=>p.id===data.recommendations[0].id); if(match)setSelected(match); }
      speak(data.answer);
    } catch {
      const answer=localReply(question,products);
      setMessages(m=>[...m,{role:"assistant",text:answer,recommendations:recommendProducts(question,products).map(p=>({id:p.id,name:p.name,price:p.price,reason:"Matches the words and needs in your request"}))}]);
      speak(answer);
    } finally { setBusy(false); }
  }
  function addToCart(p) { setCart(c=>[...c,p]); }
  const money=n=>"₹"+Number(n).toLocaleString("en-IN");

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Sparkles size={21}/></div><div><b>TWINN<span>.LIVE</span></b><small>AI COMMERCE STUDIO</small></div></div>
      <div className="workspace"><span className="live-dot"/> WORKSPACE <b>DEMO STORE</b></div>
      <nav><div className="nav-item active"><Radio size={17}/> Live AI Twin</div><div className="nav-item"><ShoppingBag size={17}/> Product catalogue</div></nav>
      <div className="side-bottom"><div className="avatar-small">AI</div><div><b>Sales Twin</b><small>Voice assistant · Online</small></div><span className="green-dot"/></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">YOUR PERSONAL AI SELLING ASSISTANT</div><h1>Live Shopping Studio</h1></div><div className="top-actions"><span className="status"><i/> System ready</span><div className="cart-pill"><ShoppingCart size={16}/> Cart <b>{cart.length}</b></div></div></header>
      <section className="hero">
        <div className="hero-copy"><div className="live-label"><span/> LIVE AI EXPERIENCE</div><h2>Meet your <em>AI Twin.</em><br/>Shopping made personal.</h2><p>A conversational shopping assistant that listens, understands preferences and helps every customer find the right product.</p><div className="hero-stats"><div><b>24/7</b><small>Always available</small></div><div><b>Voice-first</b><small>Natural conversation</small></div><div><b>Personal</b><small>Need-based discovery</small></div></div></div>
        <div className="twin-stage"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="twin-glow"><div className="twin-face"><div className="face-shine"/><div className="eyes"><i/><i/></div><div className="smile"/></div></div><div className="voice-wave"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="twin-caption"><span className="green-dot"/> AI TWIN IS READY</div></div>
      </section>
      <section className="content-grid">
        <div className="chat-panel panel">
          <div className="panel-head"><div className="panel-title"><div className="icon-box purple"><Bot size={18}/></div><div><b>Talk to your AI Twin</b><small>Ask naturally. Get personal recommendations.</small></div></div><span className="secure">● Connected</span></div>
          <div className="messages">
            {messages.map((m,i)=><div className={`message-row ${m.role}`} key={i}><div className="message-avatar">{m.role==="assistant"?<Sparkles size={15}/>:<User size={15}/>}</div><div className="bubble-wrap"><div className="bubble">{m.text}</div>{m.role==="assistant"&&<button className="listen-link" onClick={()=>speak(m.text)}><Volume2 size={13}/> Listen</button>}{m.recommendations?.length>0&&<div className="mini-recs">{m.recommendations.map(r=><div className="mini-rec" key={r.id}><b>{r.name}</b><span>{money(r.price)}</span></div>)}</div>}</div></div>)}
            {busy&&<div className="typing">AI Twin is thinking<span>•••</span></div>}<div ref={chatEnd}/>
          </div>
          <div className="suggestions"><span>TRY ASKING</span>{["I need headphones under ₹3,000","Suggest something for fitness","I travel every day"] .map(s=><button key={s} onClick={()=>send(s)}>{s}</button>)}</div>
          <div className="composer"><button className={`mic-btn ${listening?"recording":""}`} onClick={toggleMic} title="Speak to the AI">{listening?<MicOff size={19}/>:<Mic size={19}/>}</button><input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder={listening?"Listening... speak now":"Ask your AI Twin anything..."}/><button className="send-btn" onClick={()=>send()} disabled={busy||!input.trim()}><Send size={17}/></button></div>
          {!voiceSupported&&<div className="voice-note">Speech recognition isn't supported in this browser. Try Chrome or type your message.</div>}
          <div className="footnote">{listening?"Listening — speak clearly":speaking?"AI Twin is speaking":"Microphone input and spoken replies are powered by your browser"}</div>
        </div>
        <div className="products-panel panel">
          <div className="panel-head"><div className="panel-title"><div className="icon-box orange"><ShoppingBag size={18}/></div><div><b>Product discovery</b><small>Explore the demo store</small></div></div><span className="count">{products.length} ITEMS</span></div>
          <div className="featured-product"><div className="product-art">{selected?.emoji||"🛍️"}<span>AI PICK</span></div><div className="featured-info"><small>FEATURED PRODUCT</small><h3>{selected?.name}</h3><p>{selected?.description}</p><div className="price-row"><b>{money(selected?.price||0)}</b><button onClick={()=>addToCart(selected)}><ShoppingCart size={14}/> Add</button></div></div></div>
          <div className="product-list">{products.map(p=><button className={`product-line ${selected?.id===p.id?"chosen":""}`} key={p.id} onClick={()=>setSelected(p)}><span className="product-emoji">{p.emoji}</span><span className="product-line-info"><b>{p.name}</b><small>{p.category}</small></span><strong>{money(p.price)}</strong><Heart size={15}/></button>)}</div>
          <div className="insight"><Zap size={15}/><span><b>Personalization tip</b> Tell the AI your budget, use case or favourite features to get better matches.</span></div>
        </div>
      </section>
      <footer>© 2026 TWINN.LIVE · Prototype concept · Demo products and cart only</footer>
    </main>
  </div>;
}

function recommendProducts(q,products) {
  const words=q.toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2);
  return [...products].map(p=>({...p,score:words.reduce((s,w)=>s+([p.name,p.category,p.description,...p.tags].join(" ").toLowerCase().includes(w)?1:0),0)})).sort((a,b)=>b.score-a.score).slice(0,2);
}
function localReply(q,products) {
  const recs=recommendProducts(q,products); const best=recs[0];
  if(/hello|hi|hey/.test(q.toLowerCase())) return "Hello! Welcome to the TWINN.LIVE demo store. What are you shopping for today?";
  if(/budget|under|below|less than|₹/.test(q.toLowerCase())) {
    const num=Number((q.match(/[0-9,]+/)||[])[0]?.replaceAll(",",""));
    const fit=Number.isFinite(num)&&num>0?products.filter(p=>p.price<=num):[];
    if(fit.length) return `I found ${fit.length} option(s) within your budget: ${fit.map(p=>p.name).join(", ")}. My suggestion is ${fit[0].name} at ₹${fit[0].price.toLocaleString("en-IN")}.`;
  }
  return `Based on what you said, I'd start with ${best.name}. ${best.description} It costs ₹${best.price.toLocaleString("en-IN")}. Would you like to know more or compare it with another product?`;
}