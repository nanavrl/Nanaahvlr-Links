const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (finePointer && !reducedMotion) {
  const canvas = document.querySelector("#paw-trail");
  const context = canvas.getContext("2d");
  const particles = [];
  let lastSpawn = 0;

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const spawn = (x, y) => {
    particles.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      size: 8 + Math.random() * 7,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.3 - Math.random() * 0.35,
      life: 1,
      rotation: (Math.random() - 0.5) * 0.7,
      heart: Math.random() > 0.45,
    });
  };

  addEventListener("resize", resize);
  addEventListener("pointermove", (event) => {
    const now = performance.now();
    if (now - lastSpawn > 27) {
      spawn(event.clientX, event.clientY);
      lastSpawn = now;
    }
  });

  const draw = () => {
    context.clearRect(0, 0, innerWidth, innerHeight);

    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life -= 0.018;
      particle.rotation += 0.004;

      if (particle.life <= 0) {
        particles.splice(index, 1);
        continue;
      }

      context.save();
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);
      context.globalAlpha = particle.life * 0.62;
      context.fillStyle = particle.heart ? "#ff4f9a" : "#e87aa8";
      context.font = `${particle.size}px sans-serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(particle.heart ? "♡" : "🐾", 0, 0);
      context.restore();
    }

    requestAnimationFrame(draw);
  };

  resize();
  draw();

  document.querySelectorAll(".link-card").forEach((card) => {
    const current = { rotateX: 0, rotateY: 0, lift: 0, depth: 0, scale: 1 };
    const target = { ...current };
    let frame = 0;
    let hovering = false;

    const render = () => {
      Object.keys(current).forEach((key) => {
        current[key] += (target[key] - current[key]) * 0.17;
      });

      card.style.transform =
        `translate3d(0, ${current.lift}px, ${current.depth}px) ` +
        `rotateX(${current.rotateX}deg) rotateY(${current.rotateY}deg) ` +
        `scale(${current.scale})`;

      const moving = Object.keys(current).some(
        (key) => Math.abs(target[key] - current[key]) > 0.002,
      );

      if (moving || hovering) {
        frame = requestAnimationFrame(render);
      } else {
        card.style.transform = "";
        frame = 0;
      }
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    card.addEventListener("pointerenter", () => {
      hovering = true;
      Object.assign(target, { lift: -8, depth: 35, scale: 1.025 });
      start();
    });

    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      target.rotateX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -3;
      target.rotateY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 3.8;
      start();
    });

    card.addEventListener("pointerleave", () => {
      hovering = false;
      Object.assign(target, { rotateX: 0, rotateY: 0, lift: 0, depth: 0, scale: 1 });
      start();
    });
  });
}
