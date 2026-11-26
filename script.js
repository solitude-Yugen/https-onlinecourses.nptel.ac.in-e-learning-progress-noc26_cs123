document.addEventListener("DOMContentLoaded", () => {
  // Initialize circular progress ring
  const donutFill = document.querySelector(".donut-fill");
  if (donutFill) {
    const radius = donutFill.r.baseVal.value;
    const circumference = 2 * Math.PI * radius;
    const progress = parseFloat(donutFill.dataset.progress) || 0;
    const offset = circumference - (progress / 100) * circumference;

    donutFill.style.strokeDasharray = `${circumference} ${circumference}`;
    donutFill.style.strokeDashoffset = `${offset}`;
  }

  // Accordion dropdown toggle behavior
  const accordionHeaders = document.querySelectorAll(".accordion-header");
  accordionHeaders.forEach((header) => {
    header.addEventListener("click", () => {
      const item = header.closest(".accordion-item");
      const panelId = header.getAttribute("aria-controls");
      const panel = document.getElementById(panelId);
      const isCurrentlyOpen = header.getAttribute("aria-expanded") === "true";

      header.setAttribute("aria-expanded", String(!isCurrentlyOpen));
      item.classList.toggle("is-open", !isCurrentlyOpen);

      if (panel) {
        panel.hidden = isCurrentlyOpen;
      }
    });
  });

  // Accessibility Popover
  const a11yToggle = document.getElementById("accessibility-toggle");
  const a11yPanel = document.getElementById("accessibility-panel");
  const a11yClose = document.getElementById("a11y-close");
  const a11yReset = document.getElementById("a11y-reset");

  const themeLightBtn = document.getElementById("theme-light");
  const themeDarkBtn = document.getElementById("theme-dark");

  const fontDecreaseBtn = document.getElementById("font-decrease");
  const fontNormalBtn = document.getElementById("font-normal");
  const fontIncreaseBtn = document.getElementById("font-increase");
  const fontPercentEl = document.getElementById("font-percent");

  const srSelectionBtn = document.getElementById("sr-selection");
  const srPageBtn = document.getElementById("sr-page");
  const srPauseBtn = document.getElementById("sr-pause");
  const srStopBtn = document.getElementById("sr-stop");
  const srSpeedDownBtn = document.getElementById("sr-speed-down");
  const srSpeedUpBtn = document.getElementById("sr-speed-up");
  const srSpeedText = document.getElementById("sr-speed-text");
  const srSpeedBox = document.getElementById("sr-speed-box");

  let fontScale = 100;
  let speechSpeed = 1.0;

  function setPanelOpen(isOpen) {
    a11yPanel.hidden = !isOpen;
    a11yToggle.setAttribute("aria-expanded", String(isOpen));
  }

  a11yToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    setPanelOpen(a11yPanel.hidden);
  });

  a11yClose.addEventListener("click", () => setPanelOpen(false));

  document.addEventListener("click", (e) => {
    if (!a11yPanel.hidden && !a11yPanel.contains(e.target) && !a11yToggle.contains(e.target)) {
      setPanelOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !a11yPanel.hidden) {
      setPanelOpen(false);
    }
  });

  // Theme toggle
  function setTheme(mode) {
    const isDark = mode === "dark";
    document.body.classList.toggle("dark-theme", isDark);
    themeLightBtn.classList.toggle("is-active", !isDark);
    themeDarkBtn.classList.toggle("is-active", isDark);
  }

  themeLightBtn.addEventListener("click", () => setTheme("light"));
  themeDarkBtn.addEventListener("click", () => setTheme("dark"));

  // Text size controls
  function applyFontScale(newScale) {
    fontScale = Math.min(140, Math.max(80, newScale));
    document.querySelector(".page-container").style.zoom = `${fontScale}%`;
    fontPercentEl.textContent = `${fontScale}%`;

    fontDecreaseBtn.classList.toggle("is-active", fontScale < 100);
    fontNormalBtn.classList.toggle("is-active", fontScale === 100);
    fontIncreaseBtn.classList.toggle("is-active", fontScale > 100);
  }

  fontDecreaseBtn.addEventListener("click", () => applyFontScale(fontScale - 10));
  fontNormalBtn.addEventListener("click", () => applyFontScale(100));
  fontIncreaseBtn.addEventListener("click", () => applyFontScale(fontScale + 10));

  // Screen Reader controls (Web Speech API)
  const synth = window.speechSynthesis;

  function setSpeakingUI(isSpeaking, isPaused = false) {
    srPauseBtn.disabled = !isSpeaking;
    srStopBtn.disabled = !isSpeaking;
    srPauseBtn.classList.toggle("is-muted", !isSpeaking);
    srStopBtn.classList.toggle("is-muted", !isSpeaking);
    srPauseBtn.querySelector("span").textContent = isPaused ? "Resume" : "Pause";
  }

  function speakText(text) {
    if (!synth || !text.trim()) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.rate = speechSpeed;
    utterance.onstart = () => setSpeakingUI(true, false);
    utterance.onpause = () => setSpeakingUI(true, true);
    utterance.onresume = () => setSpeakingUI(true, false);
    utterance.onend = () => setSpeakingUI(false, false);
    utterance.onerror = () => setSpeakingUI(false, false);
    setSpeakingUI(true, false);
    synth.speak(utterance);
  }

  srSelectionBtn.addEventListener("click", () => {
    const selected = window.getSelection ? window.getSelection().toString() : "";
    if (selected.trim()) {
      speakText(selected);
    } else {
      speakText("Please select some text on the page first.");
    }
  });

  srPageBtn.addEventListener("click", () => {
    const mainEl = document.querySelector("main.page-container");
    if (mainEl) {
      speakText(mainEl.innerText);
    }
  });

  srPauseBtn.addEventListener("click", () => {
    if (!synth) return;
    if (synth.paused) {
      synth.resume();
      setSpeakingUI(true, false);
    } else if (synth.speaking) {
      synth.pause();
      setSpeakingUI(true, true);
    }
  });

  srStopBtn.addEventListener("click", () => {
    if (synth) {
      synth.cancel();
    }
    setSpeakingUI(false, false);
  });

  function updateSpeed(newSpeed) {
    speechSpeed = Math.round(Math.min(2.0, Math.max(0.5, newSpeed)) * 10) / 10;
    const formatted = `${speechSpeed.toFixed(1)}\u00d7`;
    srSpeedText.textContent = formatted;
    srSpeedBox.textContent = formatted;
  }

  srSpeedDownBtn.addEventListener("click", () => updateSpeed(speechSpeed - 0.1));
  srSpeedUpBtn.addEventListener("click", () => updateSpeed(speechSpeed + 0.1));

  // Reset all
  a11yReset.addEventListener("click", () => {
    setTheme("light");
    applyFontScale(100);
    updateSpeed(1.0);
    if (synth) {
      synth.cancel();
    }
    setSpeakingUI(false, false);
  });
});


// Course Outline Left Side Panel (course.html)
document.addEventListener("DOMContentLoaded", () => {
  const drawer = document.getElementById("course-drawer");
  const drawerNav = document.getElementById("drawer-nav");
  const drawerToggleBtn = document.getElementById("drawer-toggle-btn");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const viewerBody = document.getElementById("course-viewer-body");
  const materialPill = document.getElementById("material-pill");

  if (!drawer || !drawerNav || !drawerToggleBtn) return;

  const courseSections = [
    {
      title: "About NPTEL",
      items: [{ title: "NPTEL initiative", done: true }]
    },
    {
      title: "How does an NPTEL online course work?",
      items: [
        { title: "Welcome to NPTEL open online course", done: true },
        { title: "Information about the course and accessing the content", done: true },
        { title: "Announcement", done: true },
        { title: "Discussion Forum: Do you have a doubt or question", done: true },
        { title: "Know your scores in the Assignments", done: true },
        { title: "What you should know about the final certification exams", done: true },
        { title: "Certification criteria", done: true },
        { title: "Best practices to maximize the learning from the online course", done: true },
        { title: "Guidelines and Timelines", done: true },
        { title: "MCQ and MSQ Assignment", done: true },
        { title: "Numerical and Short Answer Assignment", done: false },
        { title: "Subjective Assignment (Essay Type)", done: false },
        { title: "Subjective Assignment (Scan and Upload)", done: false },
        { title: "Programming Assignment", done: false }
      ]
    },
    {
      title: "Week 1: Introduction",
      items: [
        { title: "Introduction to the Course", done: true },
        { title: "Introduction to OS", done: true },
        { title: "PC Hardware", done: true },
        { title: "From Programs to Processes", done: true },
        { title: "Sharing the CPU", done: true },
        { title: "Week 1: Lecture notes", done: true },
        { title: "Week 1 Feedback Form : Introduction to Operating Systems!!", done: false },
        { title: "Quiz: Week 1 : Assignment 1", done: true },
        { title: "Week 1: Assignment Solution", done: false }
      ]
    },
    {
      title: "Week 2: Memory Management",
      items: [
        { title: "Introduction", done: true },
        { title: "Virtual Memory", done: true },
        { title: "MMU Mapping", done: true },
        { title: "Segmentation", done: true },
        { title: "Memory Management in xv6", done: true },
        { title: "PC Booting", done: false },
        { title: "Week 2: Lecture notes", done: false },
        { title: "Quiz: Week 2 : Assignment 2", done: true },
        { title: "Week 2: Assignment Solution", done: false }
      ]
    },
    {
      title: "Week 3: Processes",
      items: [
        { title: "Introduction", done: true },
        { title: "Create Execute and Exit from Processes", done: true },
        { title: "System Calls for Process Management", done: true },
        { title: "Week 3: Lecture notes", done: true },
        { title: "Week 3 Feedback Form : Introduction to Operating Systems!!", done: false },
        { title: "Quiz: Week 3 : Assignment 3", done: true },
        { title: "Week 3: Assignment Solution", done: false }
      ]
    },
    {
      title: "Week 4: Interrupts",
      items: [
        { title: "Interrupts", done: true },
        { title: "Interrupt Handling", done: true },
        { title: "Software Interrupts and System calls", done: true },
        { title: "CPU Context switching", done: false },
        { title: "Week 4: Lecture notes", done: true },
        { title: "Week 4 Feedback Form : Introduction to Operating Systems!!", done: false },
        { title: "Quiz: Week 4 : Assignment 4", done: true },
        { title: "Week 4: Assignment Solution", done: false }
      ]
    },
    {
      title: "Week 5: Scheduling",
      items: [
        { title: "CPU Scheduling", done: true },
        { title: "Priority Based Scheduling Algorithms", done: true },
        { title: "Multi-Processor Scheduling", done: true },
        { title: "Scheduling in Linux", done: true },
        { title: "Completely Fair Scheduling", done: false },
        { title: "Week 5: Lecture notes", done: true },
        { title: "Week 5 Feedback Form : Introduction to Operating Systems!!", done: false },
        { title: "Quiz: Week 5 : Assignment 5", done: true },
        { title: "Week 5: Assignment Solution", done: false }
      ]
    },
    {
      title: "Week 6: Synchronization",
      items: [
        { title: "Inter Process Communication", done: true },
        { title: "Synchronization", done: true },
        { title: "Software solutions for critical sections", done: true },
        { title: "Bakery Algorithm", done: true },
        { title: "Hardware Locks", done: true },
        { title: "Mutexes", done: true },
        { title: "Semaphores", done: true },
        { title: "Week 6: Lecture notes", done: false },
        { title: "Week 6 Feedback Form : Introduction to Operating Systems!!", done: false },
        { title: "Quiz: Week 6 : Assignment 6", done: true },
        { title: "Week 6: Assignment Solution", done: false }
      ]
    },
    {
      title: "Week 7: Deadlocks and Threads",
      items: [
        { title: "Dining Philosophers Problem", done: true },
        { title: "Deadlocks", done: true },
        { title: "Dealing with Deadlocks", done: true },
        { title: "Threads Part 1", done: true },
        { title: "Threads Part 2", done: false },
        { title: "Week 7: Lecture notes", done: true },
        { title: "Week 7 Feedback Form : Introduction to Operating Systems!!", done: false },
        { title: "Quiz: Week 7 : Assignment 7", done: true },
        { title: "Week 7 Assignment Solution", done: false }
      ]
    },
    {
      title: "Week 8: Security",
      items: [
        { title: "Operating system security", done: true },
        { title: "Information Flow policies", done: true },
        { title: "Buffer Overflows", done: true },
        { title: "Preventing Buffer Overflow Attacks", done: true },
        { title: "Week 8: Lecture notes", done: true },
        { title: "Week 8 Feedback Form : Introduction to Operating Systems!!", done: false },
        { title: "Quiz: Week 8 : Assignment 8", done: true },
        { title: "Week 8 Assignment Solution", done: false }
      ]
    },
    {
      title: "DOWNLOAD VIDEOS",
      items: [{ title: "MP4 Videos", done: true }]
    },
    {
      title: "Text Transcripts",
      items: [
        { title: "English Transcript", done: true },
        { title: "Telugu Transcript", done: true },
        { title: "Tamil Transcript", done: true },
        { title: "Marathi Transcript", done: true },
        { title: "Hindi Transcript", done: true },
        { title: "Bengali Transcript", done: true },
        { title: "Gujarati Transcript", done: false },
        { title: "Malayalam Transcript", done: false },
        { title: "Kannada Transcript", done: false }
      ]
    },
    {
      title: "Books",
      items: [
        { title: "English Book", done: true },
        { title: "Marathi Book", done: true },
        { title: "Bengali Book", done: true },
        { title: "Hindi Book", done: true },
        { title: "Telugu Book", done: true },
        { title: "Tamil Books", done: true },
        { title: "Gujarathi Books", done: true },
        { title: "Malayalam Book", done: false },
        { title: "Kannada Book", done: false }
      ]
    }
  ];

  const checkSvg = `<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3.5 8.5 6.5 11.5 12.5 4.5"></polyline></svg>`;
  const chevronSvg = `<svg class="drawer-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"></polyline></svg>`;

  courseSections.forEach((section, secIdx) => {
    const secEl = document.createElement("div");
    secEl.className = "drawer-section";

    const secBtn = document.createElement("button");
    secBtn.type = "button";
    secBtn.className = "drawer-section-btn";
    secBtn.setAttribute("aria-expanded", "false");
    secBtn.innerHTML = `${chevronSvg}<span>${section.title}</span>`;

    const listEl = document.createElement("ul");
    listEl.className = "drawer-items";
    listEl.hidden = true;

    section.items.forEach((item, itemIdx) => {
      const li = document.createElement("li");
      const itemBtn = document.createElement("button");
      itemBtn.type = "button";
      itemBtn.className = "drawer-item-btn";
      if (secIdx === 0 && itemIdx === 0) {
        itemBtn.classList.add("is-selected");
      }

      const circleClass = item.done ? "progress-circle is-done" : "progress-circle";
      const circleInner = item.done ? checkSvg : "";
      itemBtn.innerHTML = `<span class="${circleClass}" aria-hidden="true">${circleInner}</span><span>${item.title}</span>`;

      itemBtn.addEventListener("click", () => {
        document.querySelectorAll(".drawer-item-btn.is-selected").forEach((el) => {
          el.classList.remove("is-selected");
        });
        itemBtn.classList.add("is-selected");

        if (materialPill) {
          if (item.title.startsWith("Quiz:")) {
            materialPill.textContent = "Assignment";
          } else if (section.title.startsWith("Week")) {
            materialPill.textContent = "Course Material";
          } else {
            materialPill.textContent = "Reading Material";
          }
        }

        if (viewerBody) {
          if (item.title === "NPTEL initiative") {
            viewerBody.innerHTML = `<p class="course-content-lead"><a href="#nptel-initiative" class="inline-link" onclick="event.preventDefault();">Click here</a> to view the NPTEL and its initiative</p>`;
          } else {
            viewerBody.innerHTML = `
              <h2 class="course-item-heading">${item.title}</h2>
              <p class="course-item-desc">Section: <strong>${section.title}</strong> &middot; Status: <strong>${item.done ? "Completed" : "Pending"}</strong></p>
            `;
          }
        }

        closeDrawer();
      });

      li.appendChild(itemBtn);
      listEl.appendChild(li);
    });

    secBtn.addEventListener("click", () => {
      const isOpen = secBtn.getAttribute("aria-expanded") === "true";
      secBtn.setAttribute("aria-expanded", String(!isOpen));
      secEl.classList.toggle("is-open", !isOpen);
      listEl.hidden = isOpen;
    });

    secEl.appendChild(secBtn);
    secEl.appendChild(listEl);
    drawerNav.appendChild(secEl);
  });

  function openDrawer() {
    drawer.hidden = false;
    drawerBackdrop.hidden = false;
    drawerToggleBtn.setAttribute("aria-expanded", "true");
  }

  function closeDrawer() {
    drawer.hidden = true;
    drawerBackdrop.hidden = true;
    drawerToggleBtn.setAttribute("aria-expanded", "false");
  }

  drawerToggleBtn.addEventListener("click", () => {
    if (drawer.hidden) {
      openDrawer();
    } else {
      closeDrawer();
    }
  });

  drawerBackdrop.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !drawer.hidden) {
      closeDrawer();
    }
  });
});
