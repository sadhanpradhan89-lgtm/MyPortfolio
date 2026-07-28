
    /* =====================================
       PRELOADER
       - live particle network on canvas
       - percentage counter that eases to 100
       - typed terminal boot log
       - segmented progress bar lit in sync
       - press Esc / click "skip" to jump ahead
       - exits via a curtain-wipe transition
    ===================================== */

    (function () {

      const MIN_DISPLAY_MS = 2600;

      const preloader = document.getElementById('preloader');
      const percentEl = document.getElementById('preloaderPercent');
      const logEl = document.getElementById('preloaderLog');
      const barSegments = document.querySelectorAll('#preloaderBar span');
      const skipBtn = document.getElementById('preloaderSkip');
      const canvas = document.getElementById('preloader-canvas');

      let finished = false;
      let skipped = false;

      const startTime = performance.now();


      /* -------- particle network -------- */

      const ctx = canvas.getContext('2d');
      let particles = [];
      let rafId = null;

      function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }

      function initParticles() {
        const count = window.innerWidth < 700 ? 34 : 60;
        particles = Array.from({ length: count }, () => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.6 + 0.6
        }));
      }

      function stepParticles() {

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
          if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(76, 241, 255, 0.55)';
          ctx.fill();

        });

        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {

            const a = particles[i];
            const b = particles[j];

            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 130) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = `rgba(76, 241, 255, ${0.12 * (1 - dist / 130)})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }

          }
        }

        if (!finished) {
          rafId = requestAnimationFrame(stepParticles);
        }

      }

      const reducedMotion =
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!reducedMotion) {
        resizeCanvas();
        initParticles();
        stepParticles();
        window.addEventListener('resize', resizeCanvas, { passive: true });
      }


      /* -------- typed boot log -------- */

      const bootLines = [
        'mounting core modules',
        'loading MERN runtime',
        'compiling UI components',
        'connecting AI subsystems',
        'warming up render engine',
        'finalizing interface'
      ];

      let lineIndex = 0;

      function typeNextLine() {

        if (skipped || lineIndex >= bootLines.length) return;

        const line = document.createElement('div');
        line.className = 'preloader-log-line';
        line.innerHTML =
          `<span class="lp">></span>${bootLines[lineIndex]}<span class="lok">[OK]</span>`;

        logEl.appendChild(line);

        // keep only the last few lines visible, terminal-style
        while (logEl.children.length > 5) {
          logEl.removeChild(logEl.firstChild);
        }

        lineIndex++;

        if (lineIndex < bootLines.length) {
          setTimeout(typeNextLine, MIN_DISPLAY_MS / bootLines.length);
        }

      }

      typeNextLine();


      /* -------- percentage + segmented bar -------- */

      function updateProgress(pct) {

        const clamped = Math.min(Math.max(pct, 0), 100);

        percentEl.textContent = `${Math.floor(clamped)}%`;

        const litCount = Math.round(
          (clamped / 100) * barSegments.length
        );

        barSegments.forEach((seg, i) => {
          seg.classList.toggle('lit', i < litCount);
        });

      }

      function driveProgress() {

        if (finished) return;

        const elapsed = performance.now() - startTime;
        const pct = (elapsed / MIN_DISPLAY_MS) * 100;

        updateProgress(pct);

        if (pct < 100) {
          requestAnimationFrame(driveProgress);
        }

      }

      requestAnimationFrame(driveProgress);


      /* -------- exit -------- */

      function hidePreloader(force) {

        if (finished) return;

        const elapsed = performance.now() - startTime;
        const remaining = force ? 0 : Math.max(MIN_DISPLAY_MS - elapsed, 0);

        setTimeout(() => {

          finished = true;

          updateProgress(100);

          if (rafId) cancelAnimationFrame(rafId);

          preloader.classList.add('hide');

          document.documentElement.classList.remove('is-loading');

          setTimeout(() => preloader.remove(), 950);

        }, remaining);

      }

      function skipPreloader() {
        skipped = true;
        hidePreloader(true);
      }

      skipBtn.addEventListener('click', skipPreloader);

      window.addEventListener('keydown', e => {
        if (e.key === 'Escape') skipPreloader();
      });

      if (document.readyState === 'complete') {

        hidePreloader(false);

      } else {

        window.addEventListener('load', () => hidePreloader(false));

        // safety net: never block longer than 7s
        // even if some asset never finishes loading
        setTimeout(() => hidePreloader(true), 7000);

      }

    })();


    /* =====================================
       PROJECT CARD CURSOR GLOW
    ===================================== */

    document
      .querySelectorAll('.card')
      .forEach(card => {

        card.addEventListener(
          'mousemove',
          e => {

            const rect =
              card.getBoundingClientRect();

            const x =
              e.clientX - rect.left;

            const y =
              e.clientY - rect.top;

            card.style.setProperty(
              '--mx',
              `${x}px`
            );

            card.style.setProperty(
              '--my',
              `${y}px`
            );

          }
        );

      });


    /* =====================================
       NAVBAR SCROLL EFFECT
    ===================================== */

    const nav =
      document.querySelector('nav');

    window.addEventListener(
      'scroll',
      () => {

        if (window.scrollY > 50) {

          nav.classList.add('scrolled');

        } else {

          nav.classList.remove('scrolled');

        }

      }
    );


    /* =====================================
       SECTION SCROLL REVEAL
    ===================================== */

    const sections =
      document.querySelectorAll('section');

    const observer =
      new IntersectionObserver(
        entries => {

          entries.forEach(entry => {

            if (entry.isIntersecting) {

              entry.target
                .classList
                .add('visible');

            }

          });

        },
        {
          threshold: 0.12
        }
      );


    sections.forEach(section => {

      if (!section.classList.contains('hero')) {

        section.classList.add('reveal');

        observer.observe(section);

      }

    });


    /* =====================================
       TERMINAL REVEAL
    ===================================== */

    const terminal =
      document.querySelector('.terminal pre');

    if (terminal) {

      const terminalObserver =
        new IntersectionObserver(
          entries => {

            entries.forEach(entry => {

              if (entry.isIntersecting) {

                terminal.classList.add(
                  'visible-terminal'
                );

                terminalObserver.unobserve(
                  entry.target
                );

              }

            });

          },
          {
            threshold: 0.3
          }
        );

      terminalObserver.observe(terminal);

    }


    /* =====================================
       SCROLL TO TOP
    ===================================== */

    const scrollTop =
      document.getElementById(
        'scrollTop'
      );

    window.addEventListener(
      'scroll',
      () => {

        if (window.scrollY > 500) {

          scrollTop.classList.add('show');

        } else {

          scrollTop.classList.remove('show');

        }

      }
    );


    scrollTop.addEventListener(
      'click',
      () => {

        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });

      }
    );


    /* =====================================
       BUTTON RIPPLE POSITION
    ===================================== */

    document
      .querySelectorAll('.btn')
      .forEach(button => {

        button.addEventListener(
          'mousemove',
          e => {

            const rect =
              button.getBoundingClientRect();

            const x =
              e.clientX - rect.left;

            const y =
              e.clientY - rect.top;

            button.style.setProperty(
              '--x',
              `${x}px`
            );

            button.style.setProperty(
              '--y',
              `${y}px`
            );

          }
        );

      });


    /* =====================================
       CUSTOM CURSOR GLOW
    ===================================== */

    const cursorGlow =
      document.createElement('div');

    cursorGlow.className =
      'cursor-glow';

    document.body.appendChild(
      cursorGlow
    );


    window.addEventListener(
      'mousemove',
      e => {

        cursorGlow.style.left =
          `${e.clientX}px`;

        cursorGlow.style.top =
          `${e.clientY}px`;

      }
    );


    /* =====================================
       ACTIVE NAV LINK
    ===================================== */

    const navLinks =
      document.querySelectorAll(
        '.navlinks a'
      );

    const pageSections =
      document.querySelectorAll(
        'section[id]'
      );


    const sectionObserver =
      new IntersectionObserver(
        entries => {

          entries.forEach(entry => {

            if (entry.isIntersecting) {

              navLinks.forEach(link => {

                link.style.color = '';

              });


              const active =
                document.querySelector(
                  `.navlinks a[href="#${entry.target.id}"]`
                );


              if (active) {

                active.style.color =
                  'var(--cyan)';

              }

            }

          });

        },
        {
          threshold: 0.45
        }
      );


    pageSections.forEach(section => {

      sectionObserver.observe(section);

    });


    /* =====================================
       HERO PARALLAX
    ===================================== */

    const hero =
      document.querySelector('.hero');

    const orbs =
      document.querySelectorAll(
        '.glow-orb'
      );


    window.addEventListener(
      'scroll',
      () => {

        const scroll =
          window.scrollY;


        if (
          scroll <
          window.innerHeight
        ) {

          hero.style.transform =
            `translateY(${scroll * 0.08}px)`;


          orbs.forEach(
            (orb, index) => {

              const amount =
                index === 0
                  ? scroll * 0.04
                  : scroll * -0.03;

              orb.style.marginTop =
                `${amount}px`;

            }
          );

        }

      }
    );


    /* =====================================
       KEYBOARD SHORTCUT
       H = HOME
    ===================================== */

    document.addEventListener(
      'keydown',
      e => {

        if (
          e.key.toLowerCase() === 'h' &&
          ![
            'INPUT',
            'TEXTAREA'
          ].includes(
            document.activeElement.tagName
          )
        ) {

          window.location.hash =
            'top';

        }

      }
    );
    /* =====================================
   JARVIS STAT COUNTERS
===================================== */

const counters =
  document.querySelectorAll('.stat-number');

const counterObserver =
  new IntersectionObserver(
    entries => {

      entries.forEach(entry => {

        if (!entry.isIntersecting) return;

        const counter = entry.target;

        const target =
          Number(counter.dataset.count);

        let current = 0;

        const duration = 1800;

        const start = performance.now();

        function updateCounter(time) {

          const progress =
            Math.min(
              (time - start) / duration,
              1
            );

          const eased =
            1 - Math.pow(1 - progress, 3);

          current =
            Math.floor(target * eased);

          counter.textContent =
            current.toLocaleString();

          if (progress < 1) {

            requestAnimationFrame(
              updateCounter
            );

          } else {

            counter.textContent =
              target.toLocaleString();

          }

        }

        requestAnimationFrame(
          updateCounter
        );

        counterObserver.unobserve(counter);

      });

    },
    {
      threshold: 0.5
    }
  );


counters.forEach(counter => {

  counterObserver.observe(counter);

});