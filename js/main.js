(function () {
  var bgm = document.getElementById("bgm");
  var soundBtn = document.getElementById("soundBtn");
  var openLetter = document.getElementById("openLetter");
  var progress = document.getElementById("progress");
  var audioHint = document.getElementById("audioHint");
  var boot = document.getElementById("boot");
  var bootCount = document.getElementById("bootCount");
  var qq = "1311831475";
  var typedDone = false;
  var progressTicking = false;

  document.querySelectorAll(".letter-aside, .quiet-card, .prompt-box, .phone-shell, .choices > h2, .choice-grid, .choice-reply, .archive__head, .archive-list, .archive-note, .ballpit-copy, .finale .kicker, .final-note, .actions, .sign").forEach(function (el) {
    el.classList.add("reveal");
  });

  setupBoot();
  setupAmbient();
  setupObservers();
  setupInteractions();
  setupRibbon();
  setupDotNav();
  setupBackToTop();
  setupHeartBtn();
  if (window.createBallpit) window.createBallpit(document.getElementById("ballpit"));

  /* ═══════════════════════════════════════════════
     Interactions
     ═══════════════════════════════════════════════ */

  function setupInteractions() {
    ["pointerdown", "touchstart"].forEach(function (name) {
      openLetter.addEventListener(name, primeAudio, { passive: true, once: true });
      soundBtn.addEventListener(name, primeAudio, { passive: true });
    });

    openLetter.addEventListener("click", function () {
      openLetter.classList.add("is-open");
      playMusic();
      setTimeout(function () {
        document.getElementById("intro").scrollIntoView({ behavior: "smooth", block: "start" });
      }, 520);
    });

    soundBtn.addEventListener("click", function () {
      if (bgm.paused) playMusic();
      else {
        bgm.pause();
        soundBtn.classList.remove("is-playing");
        soundBtn.title = "播放音乐";
      }
    });

    document.querySelectorAll(".choice").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll(".choice").forEach(function (item) { item.classList.remove("is-picked"); });
        btn.classList.add("is-picked");
        typeInto(document.getElementById("choiceReply"), btn.dataset.reply, 70);
      });
    });

    document.querySelectorAll(".archive-row").forEach(function (row) {
      row.addEventListener("click", function () {
        document.querySelectorAll(".archive-row").forEach(function (item) { item.classList.remove("is-picked"); });
        row.classList.add("is-picked");
        typeInto(document.getElementById("archiveNote"), row.dataset.note, 70);
      });
    });

    document.getElementById("easterBtn").addEventListener("click", function () {
      document.getElementById("easterText").classList.toggle("is-open");
    });

    document.getElementById("copyBtn").addEventListener("click", function () {
      copyText("林同学交作业了，罗同学请验收。QQ：" + qq, this);
    });

    var qqLink = document.getElementById("qqLink");
    qqLink.addEventListener("click", function (e) {
      var isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (!isMobile) {
        e.preventDefault();
        var qqNum = this.getAttribute("data-qq");
        copyText("QQ：" + qqNum, this);
        this.textContent = "QQ号已复制：" + qqNum;
        setTimeout(function () { qqLink.textContent = "验收一下"; }, 2000);
      }
    });

    window.addEventListener("scroll", requestProgressUpdate, { passive: true });
    updateProgress();
  }

  /* ═══════════════════════════════════════════════
     Boot / Loading
     ═══════════════════════════════════════════════ */

  function setupBoot() {
    if (!boot || !bootCount) return;
    var value = 0;
    var timer = setInterval(function () {
      value += Math.ceil((100 - value) * .16) || 1;
      if (value >= 100) {
        value = 100;
        clearInterval(timer);
        setTimeout(function () { boot.classList.add("is-done"); }, 260);
      }
      bootCount.textContent = String(value).padStart(3, "0");
    }, 28);
  }

  /* ═══════════════════════════════════════════════
     Audio
     ═══════════════════════════════════════════════ */

  function primeAudio() {
    try {
      bgm.muted = false;
      bgm.volume = .72;
      bgm.load();
    } catch (e) {}
  }

  function playMusic() {
    bgm.volume = 0;
    if (bgm.readyState < 2) {
      try { bgm.load(); } catch (e) {}
    }
    bgm.play().then(function () {
      var vol = 0;
      var fadeIn = setInterval(function () {
        vol += 0.03;
        if (vol >= 0.72) { vol = 0.72; clearInterval(fadeIn); }
        bgm.volume = vol;
      }, 50);
      soundBtn.classList.add("is-playing");
      soundBtn.title = "暂停音乐";
      if (audioHint) audioHint.textContent = "音乐已开始。向下滑，慢慢看。";
    }).catch(function () {
      soundBtn.classList.remove("is-playing");
      soundBtn.title = "点这里播放音乐";
      if (audioHint) audioHint.textContent = "如果 QQ 里没有声音，点右上角粉色按钮播放。";
    });
  }

  /* ═══════════════════════════════════════════════
     Intersection Observers
     ═══════════════════════════════════════════════ */

  function setupObservers() {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        if (entry.target.id === "finale" && !typedDone) {
          typedDone = true;
          setTimeout(function () {
            typeInto(document.getElementById("typedLine"), "罗同学，验收一下我的第一次主动？", 90);
          }, 280);
        }
      });
    }, { threshold: .22 });

    document.querySelectorAll(".reveal, .panel").forEach(function (el) {
      revealObserver.observe(el);
    });

    var lineObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var nodes = entry.target.querySelectorAll(".mask-line, .bubble");
        nodes.forEach(function (node, index) {
          setTimeout(function () { node.classList.add("is-in"); }, index * 210);
        });
      });
    }, { threshold: .35 });

    document.querySelectorAll(".intro, .chat").forEach(function (el) {
      lineObserver.observe(el);
    });
  }

  /* ═══════════════════════════════════════════════
     Scroll Progress + Interlude Parallax
     ═══════════════════════════════════════════════ */

  function requestProgressUpdate() {
    if (progressTicking) return;
    progressTicking = true;
    requestAnimationFrame(function () {
      progressTicking = false;
      updateProgress();
      updateInterludes();
    });
  }

  function updateProgress() {
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    progress.style.width = Math.max(0, Math.min(100, ratio * 100)) + "%";
  }

  function updateInterludes() {
    var isSmall = window.innerWidth < 760;
    var maxShift = isSmall ? 32 : 90;
    document.querySelectorAll(".interlude").forEach(function (el) {
      var rect = el.getBoundingClientRect();
      var view = window.innerHeight || 1;
      var progress = (view - rect.top) / (view + rect.height);
      var shift = (progress - .5) * maxShift;
      shift = Math.sign(shift) * Math.pow(Math.abs(shift) / maxShift, 0.7) * maxShift;
      el.style.setProperty("--interlude-shift", shift.toFixed(2) + "px");
    });
  }

  /* ═══════════════════════════════════════════════
     Typewriter
     ═══════════════════════════════════════════════ */

  function typeInto(el, text, speed) {
    if (!el) return;
    el.textContent = "";
    var i = 0;
    var timer = setInterval(function () {
      el.textContent += text.charAt(i);
      i += 1;
      if (i >= text.length) clearInterval(timer);
    }, speed);
  }

  /* ═══════════════════════════════════════════════
     Copy to Clipboard
     ═══════════════════════════════════════════════ */

  function copyText(text, btn) {
    function done() {
      var old = btn.textContent;
      btn.textContent = "已复制";
      setTimeout(function () { btn.textContent = old; }, 1600);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }

    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
  }

  /* ═══════════════════════════════════════════════
     Ambient Canvas (background ribbons)
     ═══════════════════════════════════════════════ */

  function setupAmbient() {
    var canvas = document.getElementById("ambient");
    var ctx = canvas.getContext("2d");
    var isSmall = window.matchMedia("(max-width: 760px)").matches;
    var width = 0;
    var height = 0;
    var dpr = 1;
    var t = 0;
    var last = 0;
    var ambientActive = true;

    if ("IntersectionObserver" in window) {
      var ambientObserver = new IntersectionObserver(function (entries) {
        ambientActive = entries[0].isIntersecting;
      }, { threshold: 0 });
      ambientObserver.observe(canvas);
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame() {
      if (document.hidden || !ambientActive) {
        requestAnimationFrame(frame);
        return;
      }
      var now = performance.now();
      var interval = isSmall ? 1000 / 18 : 1000 / 30;
      if (now - last < interval) {
        requestAnimationFrame(frame);
        return;
      }
      last = now;
      t += .005;
      ctx.clearRect(0, 0, width, height);
      drawRibbon(width * .5, height * .48, Math.min(width, height) * (isSmall ? .34 : .42), t);
      requestAnimationFrame(frame);
    }

    function drawRibbon(cx, cy, size, time) {
      for (var i = 0; i < 5; i++) {
        ctx.beginPath();
        for (var a = 0; a <= Math.PI * 2 + .08; a += .045) {
          var wave = Math.sin(a * 3 + time * (1.2 + i * .18)) * (18 + i * 4);
          var r = size * (.54 + i * .075) + wave;
          var x = cx + Math.cos(a + time * .18) * r * (1.35 - i * .04);
          var y = cy + Math.sin(a - time * .12) * r * (.52 + i * .045);
          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(246,169,196," + (.035 + i * .014) + ")";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    window.addEventListener("resize", resize);
    resize();
    frame();
  }

  /* ═══════════════════════════════════════════════
     Ribbon Divider — 流动环形丝带分隔符
     ═══════════════════════════════════════════════ */

  function setupRibbon() {
    var dividers = document.querySelectorAll(".ribbon-divider");
    if (!dividers.length) return;

    dividers.forEach(function (el) {
      var canvas = el.querySelector(".ribbon-canvas");
      if (!canvas) return;
      var ctx = canvas.getContext("2d");
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var width = 0;
      var height = 0;
      var angle = 0;
      var raf = 0;
      var active = true;

      function resize() {
        var rect = canvas.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function draw() {
        ctx.clearRect(0, 0, width, height);

        var isPink = el.classList.contains("pink");
        var cx = width * .5;
        var cy = height * .5;

        // Draw 3 flowing elliptical rings
        for (var r = 0; r < 3; r++) {
          var rx = Math.min(width * .48, height * 1.4) - r * 24;
          var ry = height * .32 - r * 4;
          var phase = angle + r * 1.2;

          ctx.beginPath();
          ctx.ellipse(cx, cy, Math.max(rx, 20), Math.max(ry, 8), phase * .3, 0, Math.PI * 2);

          var alpha = isPink ? (.08 + r * .025) : (.1 + r * .03);
          var strokeColor = isPink
            ? "rgba(26,7,16," + alpha + ")"
            : "rgba(246,169,196," + alpha + ")";

          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = 1.5 + r * .4;
          ctx.shadowColor = isPink ? "rgba(26,7,16,.18)" : "rgba(246,169,196,.22)";
          ctx.shadowBlur = 12 + r * 6;
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }

      function step() {
        if (!active || document.hidden) {
          raf = requestAnimationFrame(step);
          return;
        }
        angle += .006;
        draw();
        raf = requestAnimationFrame(step);
      }

      if ("IntersectionObserver" in window) {
        var obs = new IntersectionObserver(function (entries) {
          active = entries[0].isIntersecting;
        }, { rootMargin: "120px 0px" });
        obs.observe(el);
      }

      resize();
      window.addEventListener("resize", resize);
      raf = requestAnimationFrame(step);
    });
  }

  /* ═══════════════════════════════════════════════
     Dot Navigation — 右侧圆点导航
     ═══════════════════════════════════════════════ */

  function setupDotNav() {
    var nav = document.getElementById("dotNav");
    if (!nav) return;

    var panels = document.querySelectorAll(".panel");
    var dots = [];

    panels.forEach(function (panel, i) {
      var dot = document.createElement("button");
      dot.className = "dot-nav__dot";
      dot.setAttribute("aria-label", "跳转到第" + (i + 1) + "页");
      dot.addEventListener("click", function () {
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      nav.appendChild(dot);
      dots.push({ dot: dot, panel: panel });
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        dots.forEach(function (d) {
          d.dot.classList.toggle("is-active", d.panel === entry.target);
        });
      });
    }, { threshold: .35 });

    panels.forEach(function (p) { observer.observe(p); });
  }

  /* ═══════════════════════════════════════════════
     Back To Top
     ═══════════════════════════════════════════════ */

  function setupBackToTop() {
    var btn = document.getElementById("backToTop");
    if (!btn) return;

    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        btn.classList.toggle("is-visible", window.scrollY > window.innerHeight * .7);
      });
    }, { passive: true });

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ═══════════════════════════════════════════════
     Heart Button — 点赞
     ═══════════════════════════════════════════════ */

  function setupHeartBtn() {
    var btn = document.getElementById("heartBtn");
    var count = document.getElementById("heartCount");
    if (!btn || !count) return;

    var key = "late-letter-liked";
    var countKey = "late-letter-heart-count";
    var liked = localStorage.getItem(key) === "1";
    var num = parseInt(localStorage.getItem(countKey), 10) || 0;

    if (liked) btn.classList.add("is-liked");
    count.textContent = num;

    btn.addEventListener("click", function () {
      liked = !liked;
      if (liked) {
        num += 1;
        btn.classList.add("is-liked");
      } else {
        num = Math.max(0, num - 1);
        btn.classList.remove("is-liked");
      }
      localStorage.setItem(key, liked ? "1" : "0");
      localStorage.setItem(countKey, String(num));
      count.textContent = num;
    });
  }
})();
