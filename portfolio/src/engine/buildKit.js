import gsap from "gsap";
import { swarm } from "../components/cursors/swarmApi";

/* Text appears left to right like typing.
   - steps: letter-by-letter feel (default). smooth: true gives a soft wipe instead.
   - caret: element that follows the typing edge
   - agent: index of a cursor that follows the typing edge */
export function typeReveal(
  el,
  { duration = 0.7, smooth = false, caret = null, agent = null, rect: rectOpt = null } = {}
) {
  const tl = gsap.timeline();
  if (!el) return tl;
  const n = Math.max(4, (el.textContent || "").length);
  let rect = rectOpt;

  tl.set(el, { autoAlpha: 1 });
  tl.fromTo(
    el,
    { clipPath: "inset(-20% 100% -20% -5%)" },
    {
      clipPath: "inset(-20% -5% -20% -5%)",
      duration,
      ease: smooth ? "power2.out" : `steps(${n})`,
      onStart() {
        if (!rect) {
          const r = el.getBoundingClientRect();
          rect = { left: r.left, top: r.top, width: r.width, height: r.height };
        }
        if (caret) gsap.set(caret, { autoAlpha: 1 });
      },
      onUpdate() {
        const r = this.ratio;
        if (caret) caret.style.left = `${r * 100}%`;
        if (agent !== null && rect) swarm.placeAtRect(agent, rect, r, 0.8, 4, 0);
      },
      onComplete() {
        if (caret) gsap.set(caret, { autoAlpha: 0 });
        gsap.set(el, { clearProps: "clipPath" });
      },
    }
  );
  return tl;
}
