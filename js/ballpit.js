(function () {
  function createBallpit(canvas) {
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    var balls = [];
    var pointer = { x: -9999, y: -9999, active: false };
    var width = 0;
    var height = 0;
    var dpr = 1;
    var active = false;
    var raf = 0;
    var isSmall = window.matchMedia("(max-width: 760px)").matches;

    /* 8 色渐变 — 更深更丰富的粉色调 */
    var colors = [
      "#ffd8e6", "#f6a9c4", "#e6729b", "#cc4d7a",
      "#9b2e4b", "#fff7fb", "#f4c2d4", "#e88aaa"
    ];

    function resize() {
      var rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.25 : 1.6);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      var target = Math.min(isSmall ? 40 : 72, Math.max(isSmall ? 22 : 34, Math.floor(width * height / (isSmall ? 28000 : 20000))));
      while (balls.length < target) {
        var r = 10 + Math.random() * 38;
        balls.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - .5) * .5,
          vy: (Math.random() - .5) * .5,
          r: r,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
      balls.length = target;
    }

    function movePointer(event) {
      var rect = canvas.getBoundingClientRect();
      var touch = event.touches && event.touches[0];
      pointer.x = (touch ? touch.clientX : event.clientX) - rect.left;
      pointer.y = (touch ? touch.clientY : event.clientY) - rect.top;
      pointer.active = true;
    }

    function releasePointer() {
      pointer.active = false;
    }

    function step() {
      if (!active || document.hidden) {
        raf = requestAnimationFrame(step);
        return;
      }
      ctx.clearRect(0, 0, width, height);

      /* 径向渐变背景 — 模拟顶部偏左的光源 */
      var gradient = ctx.createRadialGradient(width * .35, height * .2, 0, width * .5, height * .5, Math.max(width, height) * .8);
      gradient.addColorStop(0, "rgba(246,169,196,.14)");
      gradient.addColorStop(.5, "rgba(126,35,61,.06)");
      gradient.addColorStop(1, "rgba(21,8,17,.02)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      for (var i = 0; i < balls.length; i++) {
        var b = balls[i];
        if (pointer.active) {
          var dx = b.x - pointer.x;
          var dy = b.y - pointer.y;
          var dist = Math.sqrt(dx * dx + dy * dy) || 1;
          var reach = 150;
          if (dist < reach) {
            var force = (1 - dist / reach) * 2.2;
            b.vx += dx / dist * force;
            b.vy += dy / dist * force;
          }
        }

        b.vy += .018;
        b.vx *= .975;
        b.vy *= .975;
        b.x += b.vx;
        b.y += b.vy;

        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .86; }
        if (b.x > width - b.r) { b.x = width - b.r; b.vx = -Math.abs(b.vx) * .86; }
        if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * .86; }
        if (b.y > height - b.r) { b.y = height - b.r; b.vy = -Math.abs(b.vy) * .86; }

        /* 小球径向渐变 — 模拟 3D 光泽 */
        var ballGrad = ctx.createRadialGradient(b.x - b.r * .3, b.y - b.r * .3, b.r * .05, b.x, b.y, b.r);
        ballGrad.addColorStop(0, b.color);
        ballGrad.addColorStop(1, "rgba(21,8,17,.55)");
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = ballGrad;
        ctx.globalAlpha = .28;
        ctx.fill();
        ctx.globalAlpha = .45;
        ctx.strokeStyle = "rgba(255,255,255,.16)";
        ctx.stroke();
      }

      /* 小球之间微弱连线 — 距离 < 100px 时 */
      ctx.globalAlpha = .08;
      ctx.strokeStyle = "rgba(246,169,196,.6)";
      ctx.lineWidth = .6;
      for (var i = 0; i < balls.length; i++) {
        for (var j = i + 1; j < balls.length; j++) {
          var dx = balls[i].x - balls[j].x;
          var dy = balls[i].y - balls[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100 && dist > 1) {
            ctx.beginPath();
            ctx.moveTo(balls[i].x, balls[i].y);
            ctx.lineTo(balls[j].x, balls[j].y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(step);
    }

    canvas.addEventListener("pointermove", movePointer, { passive: true });
    canvas.addEventListener("pointerdown", movePointer, { passive: true });
    canvas.addEventListener("pointerleave", releasePointer);
    canvas.addEventListener("pointerup", releasePointer);
    window.addEventListener("resize", resize);

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        active = entries.some(function (entry) { return entry.isIntersecting; });
      }, { rootMargin: "220px 0px", threshold: .01 });
      observer.observe(canvas);
    } else {
      active = true;
    }

    resize();
    raf = requestAnimationFrame(step);
  }

  window.createBallpit = createBallpit;
})();
