import { useEffect, useRef } from "react";
import gsap from "gsap";
import { AGENTS } from "./agents";
import { swarm } from "./swarmApi";
import { agentStore, useAgents } from "../../engine/agentStore";
import useAgentsEnabled from "../../engine/useAgentsEnabled";

const rand = (a, b) => a + Math.random() * (b - a);

function Agent({ name, color, label }) {
  return (
    <div
      data-agent
      className="fixed left-0 top-0 opacity-0 will-change-transform"
    >
      <span
        data-ripple
        className="absolute -left-4 -top-4 size-8 rounded-full border-2 opacity-0"
        style={{ borderColor: color }}
      />
      <svg
        data-arrow
        width="18"
        height="22"
        viewBox="0 0 18 22"
        className="block drop-shadow-[0_2px_3px_rgb(var(--shadow-rgb) / 0.6)]"
        style={{ transformOrigin: "2px 2px" }}
      >
        <path
          d="M2 2 L2 17.5 L6.3 13.4 L9.1 19.6 L11.7 18.4 L8.9 12.3 L14.6 12.1 Z"
          fill={color}
          stroke="rgb(var(--cursor-stroke-rgb))"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
      {label && (
        <span
          className="absolute left-4 top-4 whitespace-nowrap rounded-sm px-1.5 py-[3px] text-[10px] font-semibold leading-none text-bg"
          style={{ background: color }}
        >
          {name}
        </span>
      )}
    </div>
  );
}

function Swarm() {
  const root = useRef(null);

  useEffect(() => {
    const nodes = [
      ...root.current.querySelectorAll("[data-agent]"),
    ];
    const list = nodes.map((wrap) => ({
      wrap,
      ripple: wrap.querySelector("[data-ripple]"),
      arrow: wrap.querySelector("[data-arrow]"),
      tween: null,
      claimed: false,
    }));

    // A resize across the agents breakpoint remounts this component. Once the
    // intro has finished, the cursors must stay gone instead of fading in and
    // roaming again.
    const done = swarm.isIntroDone();

    const ctx = gsap.context(() => {
      if (!done) {
        // Cluster in the middle so all cursors are visible from first paint;
        // the intro build will claim and animate them.
        list.forEach(({ wrap }) => {
          gsap.set(wrap, {
            x: window.innerWidth / 2 + rand(-60, 60),
            y: window.innerHeight / 2 + rand(-40, 40),
            opacity: 1,
            visibility: "visible",
          });
        });
      }

      agentStore.set({ agents: list.length, status: "Scanning page..." });
    }, root);

      // registering last: this is what lets a waiting build start
    swarm.register(list);

    // register() resets claimed=false, so re-apply the intended state afterwards
    if (done) {
      swarm.hideAll();
    } else {
      list.forEach((a) => {
        if (a && a.wrap) {
          a.claimed = true;
          gsap.set(a.wrap, {
            x: window.innerWidth / 2 + rand(-60, 60),
            y: window.innerHeight / 2 + rand(-40, 40),
            opacity: 1,
            visibility: "visible",
          });
        }
      });
    }

    const onVisibility = () => {
      if (document.hidden) {
        swarm.pauseIdle();
        swarm.setVisible(false);
      } else {
        // resumeIdle() only revives unclaimed agents, and setVisible() never
        // changes opacity, so hidden/claimed cursors stay hidden here.
        swarm.setVisible(true);
        swarm.resumeIdle();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    if (document.hidden) onVisibility();

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      swarm.stopAll();
      swarm.register([]);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990]"
    >
      {AGENTS.map((a) => (
        <Agent key={a.name} {...a} />
      ))}
    </div>
  );
}

export default function CursorSwarm() {
  const enabled = useAgentsEnabled();
  const { ui } = useAgents();
  if (!enabled || ui === "closed") return null;
  return <Swarm />;
}
