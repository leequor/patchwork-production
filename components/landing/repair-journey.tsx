"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { DeviceStageMount } from "@/components/three/device-stage-mount";
import { RepairPlate } from "@/components/landing/repair-plate";
import type { TicketStatus } from "@/lib/repair/types";

const PHASES: { title: string; status: TicketStatus; plate: "intake" | "bench" | "pickup"; body: string; note: string }[] = [
  { title: "Intake & diagnosis", status: "diagnosing", plate: "intake", body: "Your device is booked in, tagged, and inspected. We find the fault and quote the fix before anything is ordered.", note: "Diagnosis and quote" },
  { title: "On the bench", status: "in_repair", plate: "bench", body: "Parts arrive and the repair begins. If a part is delayed, your record says waiting on parts, so you know where things stand.", note: "Repair in progress" },
  { title: "Ready & home", status: "ready", plate: "pickup", body: "Tested, cleaned, and waiting at the counter. Your code keeps working after pickup, so the repair record stays with you.", note: "Ready for pickup" },
];

export function RepairJourney() {
  const [active, setActive] = useState(1);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const phase = PHASES[active];

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % PHASES.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index + PHASES.length - 1) % PHASES.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = PHASES.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <section id="stages" className="repair-journey" aria-labelledby="journey-title">
      <div className="journey-heading">
        <h2 id="journey-title">Repair stages</h2>
        <p>Your tracking page shows the current stage and updates from the team.</p>
      </div>
      <div className="journey-sheet">
        <div className="journey-tabs" role="tablist" aria-label="Repair journey">
          {PHASES.map((item, index) => (
            <button type="button" data-motion="filter" onClick={() => setActive(index)} key={item.status}
              ref={(node) => { tabs.current[index] = node; }}
              id={"journey-tab-" + index} role="tab" aria-selected={active === index}
              aria-controls="journey-panel" tabIndex={active === index ? 0 : -1}
              onKeyDown={(event) => handleKey(event, index)}>
              <span className="journey-tab-drawing" aria-hidden="true"><RepairPlate phase={item.plate} /></span>
              <span>{item.title}</span><ArrowUpRight size={18} aria-hidden="true" />
            </button>
          ))}
        </div>
        <div id="journey-panel" className="journey-panel" role="tabpanel" aria-labelledby={"journey-tab-" + active} tabIndex={0}>
          <div className="journey-stage">
            <DeviceStageMount status={phase.status} className="h-full w-full" quality="low" />
          </div>
          <div className="journey-caption" key={phase.status}>
            <div><h3>{phase.note}</h3><p>{phase.body}</p></div>
            <span className="journey-stage-label">Example repair stage</span>
          </div>
        </div>
      </div>
      <noscript><p>Intake and diagnosis: your device is inspected and a repair is quoted. On the bench: parts arrive and the work begins. Ready and home: your device is tested and returned to you.</p></noscript>
    </section>
  );
}
