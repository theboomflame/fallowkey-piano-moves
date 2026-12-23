(function (scope) {
  "use strict";
  const KEY = "fallowkey-demo-events-v1";
  const MAX = 40;
  const EVENTS = Object.freeze({
    planner_link_clicked: "home",
    service_viewed: "services",
    checklist_opened: "services",
    planner_started: "planner",
    brief_generated: "planner",
    brief_download_requested: "planner"
  });
  const names = Object.freeze(Object.keys(EVENTS));
  function clean() { return { enabled: false, seq: 0, events: [] }; }
  function valid(e) {
    return e && names.includes(e.name) && EVENTS[e.name] === e.page &&
      Number.isSafeInteger(e.seq) && e.seq > 0 &&
      typeof e.minute === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$/.test(e.minute);
  }
  function create(storage) {
    let available = false;
    try { storage.getItem(KEY); available = true; } catch {}
    function read() {
      if (!available) return clean();
      try {
        const raw = JSON.parse(storage.getItem(KEY) || "null");
        if (!raw || raw.enabled !== true || !Array.isArray(raw.events)) return clean();
        const events = raw.events.filter(valid).slice(-MAX).map(({seq,name,page,minute})=>({seq,name,page,minute}));
        const seq = events.reduce((max,e)=>Math.max(max,e.seq),0);
        return { enabled:true,seq,events };
      } catch { return clean(); }
    }
    function write(data) {
      if (!available) return false;
      try { storage.setItem(KEY, JSON.stringify(data)); return true; }
      catch { available=false; return false; }
    }
    function remove() {
      if (!available) return false;
      try { storage.removeItem(KEY); return true; }
      catch { available=false; return false; }
    }
    return Object.freeze({
      available:()=>available,
      read,
      enable:()=>{const existing=read();return existing.enabled||write({enabled:true,seq:0,events:[]});},
      clear:()=>{const existing=read();return existing.enabled?write({enabled:true,seq:0,events:[]}):remove();},
      stop:remove,
      record:(name,page,date=new Date())=>{
        if (!names.includes(name) || EVENTS[name]!==page) return false;
        const s=read();
        if (!s.enabled || !Number.isSafeInteger(s.seq+1)) return false;
        const minute=date.toISOString().slice(0,16)+"Z";
        const event={seq:s.seq+1,name,page,minute};
        return write({enabled:true,seq:event.seq,events:[...s.events,event].slice(-MAX)});
      }
    });
  }
  if (typeof module === "object" && module.exports) module.exports={create,KEY,MAX};
  if (scope) scope.FallowkeyEvents=Object.freeze({create});
})(typeof window === "undefined" ? null : window);
