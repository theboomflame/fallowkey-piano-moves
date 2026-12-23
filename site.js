(function () {
  "use strict";
  const page=document.body.dataset.page;
  let store;
  try{store=window.sessionStorage;}catch{}
  const log=window.FallowkeyEvents.create(store);
  const button=(id)=>document.getElementById(id);
  function saveLocal(name,text,mime) {
    const url=URL.createObjectURL(new Blob([text],{type:mime}));
    const a=document.createElement("a");
    a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  if(page==="home") button("home-planner").addEventListener("click",()=>log.record("planner_link_clicked",page));
  if(page==="services"){
    log.record("service_viewed",page);
    const details=button("checklist");
    details.addEventListener("toggle",()=>{if(details.open)log.record("checklist_opened",page);});
  }
  if(page==="planner"){
    const form=button("planner"), result=button("brief"), message=button("result-note"), output=button("brief-output");
    const instrument=button("instrument"),pickup=button("pickup"),delivery=button("delivery");
    let draft="", started=false;
    form.addEventListener("change",()=>{
      if(!started && log.record("planner_started",page)) started=true;
      draft="";output.textContent="";result.hidden=true;
      message.textContent="Selections changed. Generate a new brief when you are ready.";
    });
    form.addEventListener("submit",e=>{
      e.preventDefault();
      if(!form.reportValidity() || !instrument.value || !pickup.value || !delivery.value)return;
      draft=[
        "Fallowkey Piano Moves · fictional planning brief",
        "Instrument: "+instrument.value,
        "Pickup: "+pickup.value,
        "Delivery: "+delivery.value,
        "Next step: ask a qualified crew to assess both sites.",
        "This is a sample, not a booking, quote or advice to move an instrument yourself."
      ].join("\n");
      output.textContent=draft;result.hidden=false;message.textContent="Draft ready. No request was sent.";
      log.record("brief_generated",page);
    });
    button("download-brief").addEventListener("click",()=>{
      if(!draft) return;
      saveLocal("fallowkey-sample-move-brief.txt",draft,"text/plain;charset=utf-8");
      log.record("brief_download_requested",page);
    });
  }
  if(page==="audit"){
    const list=button("event-list"), empty=button("empty-log"), status=button("audit-status");
    const enable=button("enable-events"), clear=button("clear-events"), stop=button("stop-events"), download=button("export-events");
    function render(note){
      const s=log.read();
      enable.disabled=!log.available()||s.enabled;
      clear.disabled=!s.events.length;
      stop.disabled=!s.enabled;
      download.disabled=!s.events.length;
      status.textContent=note||(!log.available()?"Tab-session storage is unavailable. Nothing can be recorded.":s.enabled?"Logging is on for this tab.":"Logging is off.");
      empty.hidden=s.events.length>0;
      list.replaceChildren();
      for(const event of [...s.events].reverse()){
        const li=document.createElement("li");
        for(const [content,className] of [[String(event.seq).padStart(2,"0"),"event-seq"],[event.name,"event-name"],[event.page,"event-page"],[event.minute,"event-time"]]){
          const item=document.createElement("span");
          item.className=className;item.textContent=content;li.append(item);
        }
        list.append(li);
      }
    }
    enable.addEventListener("click",()=>{const ok=log.enable();render(ok?"Logging is on for this tab. Try the Services or Move planner page.":"Tab-session storage is unavailable. Nothing was recorded.");});
    clear.addEventListener("click",()=>{const ok=log.clear();render(ok?"Event history cleared. Logging is still on.":"The history could not be cleared. Tab-session storage is unavailable.");});
    stop.addEventListener("click",()=>{const ok=log.stop();render(ok?"Logging stopped. The event history is cleared.":"Logging is off, but the history could not be cleared because tab-session storage is unavailable.");});
    download.addEventListener("click",()=>{const s=log.read();if(s.events.length)saveLocal("fallowkey-local-events.json",JSON.stringify(s.events,null,2)+"\n","application/json;charset=utf-8");});
    window.addEventListener("pageshow",()=>render());
    render();
  }
})();

// The quiet opening beat echoes a raised piano lid. Controls never wait for it.
(() => {
  const main = document.querySelector('main');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!main || motion.matches) return;
  main.classList.add('fk-live');
  const groups = main.querySelectorAll('.fk-grid, .cards, .fk-brief-steps, .planner-layout, .fk-service-feature, .mini');
  groups.forEach(group => [...group.children].forEach((child, i) => child.style.setProperty('--note', Math.min(i, 4))));
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      if (isIntersecting) {
        target.classList.add('fk-arrived');
        observer.unobserve(target);
      }
    });
  }, {threshold:.14});
  groups.forEach(group => observer.observe(group));
})();
