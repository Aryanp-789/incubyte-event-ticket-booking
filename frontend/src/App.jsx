import { useEffect, useMemo, useState } from "react";
import { CalendarDays, MapPin, Ticket, Search, UserRound, LogOut, Sparkles, Plus, X, BookmarkCheck } from "lucide-react";
import api from "./api";

const money = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);
const dateLabel = (d) => new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

function AuthModal({ mode, onClose, onSuccess, setMode }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault(); setError("");
    try {
      if (mode === "register") await api.post("/auth/register", form);
      const { data } = await api.post("/auth/login", { email: form.email, password: form.password });
      localStorage.setItem("evently_token", data.token); onSuccess(data.user); onClose();
    } catch (err) { setError(err.response?.data?.message || "Something went wrong."); }
  }
  return <div className="overlay"><form className="modal" onSubmit={submit}>
    <button type="button" className="close" onClick={onClose}><X size={18}/></button>
    <span className="eyebrow">WELCOME TO EVENTLY</span><h2>{mode === "login" ? "Good to see you." : "Create your account."}</h2>
    {mode === "register" && <input required placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>}
    <input required type="email" placeholder="Email address" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
    <input required minLength="8" type="password" placeholder="Password (8+ characters)" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
    {error && <p className="error">{error}</p>}
    <button className="primary full">{mode === "login" ? "Log in" : "Create account"}</button>
    <p className="switch">{mode === "login" ? "New here?" : "Already have an account?"} <button type="button" onClick={()=>setMode(mode === "login" ? "register" : "login")}>{mode === "login" ? "Sign up" : "Log in"}</button></p>
  </form></div>;
}

function App() {
  const [user,setUser] = useState(null), [events,setEvents] = useState([]), [bookings,setBookings] = useState([]);
  const [query,setQuery] = useState(""), [category,setCategory] = useState("all"), [page,setPage] = useState("events");
  const [auth,setAuth] = useState(""), [notice,setNotice] = useState(""), [qty,setQty] = useState({}), [adminOpen,setAdminOpen] = useState(false);
  const [newEvent,setNewEvent] = useState({eventCode:"",name:"",venue:"",category:"concert",startsAt:"",ticketPrice:"",availableSeats:""});
  const categories = ["all","concert","conference","sports","theatre","other"];
  async function loadEvents() { try { const {data } = await api.get("/events"); setEvents(data); } catch { setEvents([]); } }
  async function loadBookings() { if (!localStorage.getItem("evently_token")) return; try { const {data}=await api.get("/bookings/me"); setBookings(data); } catch {} }
  useEffect(()=>{ loadEvents(); loadBookings(); },[]);
  const filtered = useMemo(()=>events.filter(e=>(category==="all"||e.category===category)&&`${e.name} ${e.venue}`.toLowerCase().includes(query.toLowerCase())),[events,query,category]);
  async function book(event) {
    try { const tickets=Number(qty[event._id]||1); await api.post(`/events/${event._id}/book`,{tickets}); setNotice(`${tickets} ticket(s) booked successfully.`); loadEvents(); loadBookings(); }
    catch(err){setNotice(err.response?.data?.message||"Booking failed.");}
  }
  async function cancel(id) {
    try { await api.post(`/bookings/${id}/cancel`); setNotice("Booking cancelled. Seats have been released."); loadEvents(); loadBookings(); }
    catch(err){setNotice(err.response?.data?.message||"Cancellation failed.");}
  }
  async function createEvent(e) {
    e.preventDefault();
    try { await api.post("/events",{...newEvent,ticketPrice:Number(newEvent.ticketPrice),availableSeats:Number(newEvent.availableSeats),startsAt:new Date(newEvent.startsAt).toISOString()}); setNotice("Event created."); setAdminOpen(false); setNewEvent({eventCode:"",name:"",venue:"",category:"concert",startsAt:"",ticketPrice:"",availableSeats:""}); loadEvents(); }
    catch(err){setNotice(err.response?.data?.message||"Could not create event.");}
  }
  function logout(){localStorage.removeItem("evently_token");setUser(null);setBookings([]);setPage("events");}
  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#" onClick={()=>setPage("events")}><span className="brand-mark"><Ticket size={19}/></span>evently<span className="brand-dot">.</span></a>
      <nav><button className={page==="events"?"nav-active":""} onClick={()=>setPage("events")}>Discover</button>{user&&<button className={page==="bookings"?"nav-active":""} onClick={()=>{setPage("bookings");loadBookings();}}>My bookings</button>}</nav>
      <div className="account">{user ? <><span className="user-name"><UserRound size={15}/>{user.name}</span>{user.role==="admin"&&<button className="admin-link" onClick={()=>setAdminOpen(true)}><Plus size={15}/> Add event</button>}<button className="icon-btn" title="Log out" onClick={logout}><LogOut size={17}/></button></> : <><button className="text-btn" onClick={()=>setAuth("login")}>Log in</button><button className="primary small" onClick={()=>setAuth("register")}>Get started</button></>}</div>
    </header>
    {page==="events" ? <>
      <section className="hero"><div className="hero-glow"></div><div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> MAKE ROOM FOR GREAT MOMENTS</span><h1>Life is better<br/> <em>live.</em></h1><p>Discover the events worth stepping out for. Find your people, feel the energy, make a memory.</p><a href="#events" className="hero-cta">Explore events <span>↗</span></a></div><div className="hero-art"><div className="orb orb-one"></div><div className="orb orb-two"></div><div className="ticket-art"><span>ADMIT ONE</span><strong>YOUR<br/>NEXT<br/><i>STORY.</i></strong><small>GOOD TIMES AHEAD · 2026</small></div><div className="art-caption">FIND YOUR<br/>NEXT EXPERIENCE <span>✳</span></div></div><div className="hero-foot"><span>SCROLL TO EXPLORE</span><span>01 — 04</span></div></section>
      <main id="events" className="content"><div className="section-heading"><div><span className="eyebrow">THE GOOD STUFF</span><h2>Find your <em>next</em> thing.</h2></div><span className="result-count">{filtered.length} EVENTS TO EXPLORE</span></div>
        <div className="filters"><div className="searchbox"><Search size={18}/><input placeholder="Search events or venues..." value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="chips">{categories.map(c=><button key={c} className={category===c?"chip selected":"chip"} onClick={()=>setCategory(c)}>{c==="all"?"All":c[0].toUpperCase()+c.slice(1)}</button>)}</div></div>
        <div className="event-grid">{filtered.map((event,i)=><article className="event-card" key={event._id}><div className={`event-cover cover-${i%4}`}><span className="cover-category">{event.category}</span><span className="cover-number">NO. {String(i+1).padStart(2,"0")}</span><div className="cover-title">{event.name.split(" ").slice(0,3).join(" ")}</div><span className="cover-star">✳</span></div><div className="event-info"><div className="event-title-row"><h3>{event.name}</h3><strong>{money(event.ticketPrice)}</strong></div><p><MapPin size={14}/>{event.venue}</p><p><CalendarDays size={14}/>{dateLabel(event.startsAt)}</p><div className="event-bottom"><span className={event.availableSeats===0?"sold-out":"seats"}>{event.availableSeats===0?"SOLD OUT":`${event.availableSeats} SEATS LEFT`}</span><div className="book-controls">{user&&<input aria-label="Ticket quantity" type="number" min="1" max={event.availableSeats} value={qty[event._id]||1} onChange={e=>setQty({...qty,[event._id]:e.target.value})}/>}<button disabled={!user||event.availableSeats===0||new Date(event.startsAt)<=new Date()} className="book-btn" onClick={()=>book(event)}>{!user?"Log in to book":"Book tickets"} <span>↗</span></button></div></div></div></article>)}
          {filtered.length===0&&<div className="empty"><Ticket size={32}/><h3>No events found</h3><p>Try another search or category.</p></div>}
        </div>
      </main>
    </> : <main className="content bookings-page"><span className="eyebrow">YOUR PLANS</span><h2>My <em>bookings.</em></h2><p className="subhead">All the moments you've got coming up.</p><div className="booking-list">{bookings.map(b=><article className="booking-row" key={b._id}><div className="booking-icon"><BookmarkCheck/></div><div className="booking-main"><h3>{b.event?.name||"Event"}</h3><p>{b.event?.venue} · {b.event?.startsAt?dateLabel(b.event.startsAt):""}</p><span>{b.tickets} ticket(s) · {money(b.totalPrice)}</span></div><div className="booking-actions"><span className={`status ${b.status}`}>{b.status}</span>{b.status==="confirmed"&&b.event?.startsAt&&new Date(b.event.startsAt)>new Date()&&<button className="cancel-btn" onClick={()=>cancel(b._id)}>Cancel booking</button>}</div></article>)}{bookings.length===0&&<div className="empty"><Ticket size={32}/><h3>No bookings yet</h3><p>Your next great experience is waiting.</p><button className="primary" onClick={()=>setPage("events")}>Explore events</button></div>}</div></main>}
    <footer><a className="brand" href="#"><span className="brand-mark"><Ticket size={16}/></span>evently<span className="brand-dot">.</span></a><span>MAKE EVERY MOMENT COUNT.</span><span>© 2026 EVENTLY</span></footer>
    {auth&&<AuthModal mode={auth} setMode={setAuth} onClose={()=>setAuth("")} onSuccess={u=>{setUser(u);loadEvents();}}/>}
    {adminOpen&&<div className="overlay"><form className="modal admin-modal" onSubmit={createEvent}><button type="button" className="close" onClick={()=>setAdminOpen(false)}><X size={18}/></button><span className="eyebrow">ADMIN STUDIO</span><h2>Create an event.</h2>{[["eventCode","Event code"],["name","Event name"],["venue","Venue"]].map(([k,label])=><input key={k} required placeholder={label} value={newEvent[k]} onChange={e=>setNewEvent({...newEvent,[k]:e.target.value})}/>)}<select value={newEvent.category} onChange={e=>setNewEvent({...newEvent,category:e.target.value})}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select><label>Event date & time<input required type="datetime-local" value={newEvent.startsAt} onChange={e=>setNewEvent({...newEvent,startsAt:e.target.value})}/></label><div className="two-inputs"><input required type="number" min="0" placeholder="Ticket price" value={newEvent.ticketPrice} onChange={e=>setNewEvent({...newEvent,ticketPrice:e.target.value})}/><input required type="number" min="0" placeholder="Available seats" value={newEvent.availableSeats} onChange={e=>setNewEvent({...newEvent,availableSeats:e.target.value})}/></div><button className="primary full">Publish event</button></form></div>}
    {notice&&<button className="toast" onClick={()=>setNotice("")}>{notice} <X size={15}/></button>}
  </div>;
}
export default App;
