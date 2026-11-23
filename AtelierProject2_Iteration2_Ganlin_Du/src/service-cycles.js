const systems={
 SOLAR:{
  "title": "SOLAR HEAT / COFFEE",
  "tone": "heat",
  "steps": [
    [
      "COLLECT",
      "Sunlight warms the fluid circulating through the roof collector.",
      "Sunlight",
      "Roof collector",
      "☀",
      "▤"
    ],
    [
      "TRANSFER",
      "A pump sends hot fluid through one side of a heat exchanger. The cooled fluid returns to the roof collector.",
      "Roof collector",
      "Heat exchanger",
      "▤",
      "⇄",
      "Collector fluid returns to the roof"
    ],
    [
      "HEAT WATER",
      "Heat crosses the exchanger into a separate clean-water tank. The two fluids stay in separate circuits.",
      "Heat exchanger",
      "Clean-water tank",
      "⇄",
      "◉"
    ],
    [
      "BREW",
      "The brewer draws hot clean water from the tank and passes it through the coffee grounds into the cup.",
      "Clean-water tank",
      "Coffee brewer",
      "◉",
      "☕"
    ]
  ],
  "note": "The heat-transfer fluid circulates in a closed loop. The brewer uses a separate clean-water supply."
},
 RAINWATER:{
  "title": "RAINWATER / REUSE LOOP",
  "tone": "water",
  "steps": [
    [
      "COLLECT",
      "Roof gutters collect the rain. A first-flush diverter sends the initial dirty runoff to a drain.",
      "Rain on roof",
      "Gutter & diverter",
      "☂",
      "↳",
      "First runoff goes to a drain"
    ],
    [
      "FILTER",
      "A leaf screen and sediment filter remove debris before the water reaches the tank.",
      "Gutter",
      "Screen & filter",
      "↳",
      "▧"
    ],
    [
      "STORE",
      "Filtered rainwater enters a covered non-potable tank. Full tanks discharge excess water through the overflow.",
      "Screen & filter",
      "Storage tank",
      "▧",
      "◉",
      "Excess water goes to the overflow"
    ],
    [
      "IRRIGATE",
      "A pump supplies drip irrigation to the planters.",
      "Storage tank",
      "Planters",
      "◉",
      "♧"
    ],
    [
      "RETURN",
      "A drain below the planters catches surplus water. A return filter sends it back to the tank for the next watering.",
      "Planter drainage",
      "Storage tank",
      "♧",
      "◉",
      "Return flow passes through a filter"
    ]
  ],
  "note": "This non-potable loop supplies irrigation. Rainfall replenishes the water taken up by plants or lost to evaporation."
},
 SKYLIGHT:{title:'DAYLIGHT',steps:[['ADMIT','Clear panels admit diffuse daylight.'],['REGULATE','A shading screen reduces glare over the living space.']],note:'Panel placement balances daylight and privacy.'},
 VENTILATION:{title:'PASSIVE AIRFLOW',steps:[['INTAKE','Low openings admit outside air.'],['EXHAUST','Warm air exits through an elevated vent.']],note:'Ventilation depends on outdoor conditions and wind.'},
 INSULATION:{title:'WINTER HEAT RETENTION',steps:[['SEAL','Perimeter seals close the ventilation cavity.'],['RETAIN','The insulated cassette and inner glazing reduce heat transfer.']],note:'Illustrative assembly; no measured thermal rating is claimed.'},
 SHADING:{title:'SOLAR SHADING',steps:[['SHADE','The outer cap intercepts direct summer sun.'],['VENT','The open cavity allows accumulated heat to escape.']],note:'Seasonal control responds to daylight and temperature.'}
};
export function createServiceCycles(container){
  let system, step=0, running=false, started=null;
  const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
  const panel=document.createElement("div");
  panel.id="service-cycle";
  panel.innerHTML='<h3></h3><div class="cycle-diagram" aria-label="Process steps"></div><p class="cycle-step" aria-live="polite"></p><div class="cycle-controls"><button data-action="play">RUN CYCLE</button><button data-action="next">NEXT STEP</button><button data-action="reset">RESET</button></div><p class="cycle-note"></p>';
  panel.hidden=true;
  container.append(panel);
  const flow=document.createElement("div");
  flow.id="cycle-flow";
  flow.innerHTML='<span data-phase></span><div class="flow-path"><div><b aria-hidden="true"></b><span></span></div><div class="flow-arrow" aria-hidden="true">→</div><div><b aria-hidden="true"></b><span></span></div></div><p data-return></p>';
  flow.hidden=true;
  document.body.append(flow);
  const tabs=panel.querySelector(".cycle-diagram");
  const play=panel.querySelector('[data-action="play"]');
  const equipment=flow.querySelectorAll(".flow-path > div:not(.flow-arrow)");
  function render(){
    const [name,description,from,to,fromIcon,toIcon,returnPath]=system.steps[step];
    [...tabs.children].forEach((button,i)=>{
      button.setAttribute("aria-current",i===step?"step":"false");
    });
    panel.querySelector(".cycle-step").textContent=description;
    play.textContent=running?"PAUSE":"RUN CYCLE";
    flow.hidden=!from;
    if(!from)return;
    flow.dataset.tone=system.tone;
    flow.dataset.running=String(running&&!reducedMotion.matches);
    flow.querySelector("[data-phase]").textContent=(step+1)+" / "+system.steps.length+" · "+name;
    for(const [i,label,icon] of [[0,from,fromIcon],[1,to,toIcon]]){
      equipment[i].querySelector("b").textContent=icon;
      equipment[i].querySelector("span").textContent=label;
    }
    flow.querySelector("[data-return]").textContent=returnPath??"";
  }
  function jump(index){step=index;running=false;started=null;render();}
  play.onclick=()=>{running=!running;started=null;render();};
  panel.querySelector('[data-action="next"]').onclick=()=>jump((step+1)%system.steps.length);
  panel.querySelector('[data-action="reset"]').onclick=()=>jump(0);
  return {
    show(name){
      system=systems[name];
      panel.querySelector("h3").textContent=system.title;
      panel.querySelector(".cycle-note").textContent=system.note;
      tabs.replaceChildren(...system.steps.map(([label],i)=>{
        const button=document.createElement("button");
        button.textContent=label;
        button.onclick=()=>jump(i);
        return button;
      }));
      panel.hidden=false;
      jump(0);
    },
    hide(){panel.hidden=true;flow.hidden=true;running=false;},
    hasFlow(){return !flow.hidden;},
    tick(now){
      if(!running)return;
      started??=now;
      if(now-started>=4200){
        step=(step+1)%system.steps.length;
        started=now;
        render();
      }
    }
  };
}
