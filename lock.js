/* =========================================================
   EDIT ME: this is the passcode that unlocks the letter
   ========================================================= */
const PASSCODE = "020405";

/* =========================================================
   EDIT ME: email delivery & EmailJS credentials
   =========================================================
   TESTING (default):
     IS_PRODUCTION = false  →  letter sent to chamomile843716@gmail.com

   READY TO DEPLOY:
     Change IS_PRODUCTION to true  →  letter sent to gabrilloaika05@gmail.com

   Confirmation emails always go to keneyias666@gmail.com (unchanged).
   ========================================================= */

   const goodbyePoemText = `
   In the bleak midwinter
   Frosty wind made moan
   Earth stood hard as iron
   Water like a stone.
   
   Snow had fallen,
   Snow on snow,
   Snow on snow
   In the bleak midwinter.
   
   Long ago, what can I give her
   Poor as I am,
   If I were a shepherd, I would bring a lamb
   If I were a wise man, I would do my part
   Yet what I can give her
   Give my heart ( ˘͈ ᵕ ˘͈♡).
   `;

   function typeWriter(element, text, speed = 0.5) {
    element.innerHTML = "";
    let i = 0;

    function type() {
        if (i < text.length) {
            if (text.charAt(i) === "\n") {
                element.innerHTML += "<br>";
            } else {
                element.innerHTML += text.charAt(i);
            }

            i++;
            setTimeout(type, speed);
        }
    }

    type();
}


const IS_PRODUCTION = false;

const TEST_RECIPIENT = "chamomile843716@gmail.com";
const PRODUCTION_RECIPIENT = "gabrilloaika05@gmail.com";
const NOTIFY_EMAIL = "keneyias666@gmail.com";

const LETTER_RECIPIENT = IS_PRODUCTION ? PRODUCTION_RECIPIENT : TEST_RECIPIENT;

const EMAILJS_PUBLIC_KEY = "myynSOOxJSf3ML-zV";
const EMAILJS_SERVICE_ID = "service_ukaznf7";
const EMAILJS_TEMPLATE_ID = "template_okrtvgd";

document.addEventListener("DOMContentLoaded", () => {
  // --- DOM Elements ---
  const lockScreen = document.getElementById("lockScreen");
  const loadingScreen = document.getElementById("loadingScreen");
  const envelopeScreen = document.getElementById("envelopeScreen");
  const goodbyeScreen = document.getElementById("goodbyeScreen");
  const letterModal = document.getElementById("letterModal");
  
  const dotsWrap = document.getElementById("passcodeDots");
  const dots = dotsWrap.querySelectorAll(".dot");
  const lockError = document.getElementById("lockError");
  const hintText = document.getElementById("hintText");
  
  const envelope = document.getElementById("envelope");
  const closeBtn = document.getElementById("closeBtn");
  const lockExitBtn = document.getElementById("lockExitBtn");
  const exitBtn = document.getElementById("exitBtn");
  const reopenBtn = document.getElementById("reopenBtn");
  
  const audio = document.getElementById("songAudio");
  
  const codeLength = dots.length;
  let entered = "";
  let hintShown = false;
  let audioFadeInterval = null;

  // --- Initialize Ambient Falling Particles (Petals, Lavender, Chamomile) ---
  const petalField = document.getElementById("ambientPetals");
  const petalTypes = ["petal", "petal gold", "petal sage", "lavender-bud", "chamomile-bud"];
  for (let i = 0; i < 20; i++) {
    const p = document.createElement("div");
    p.className = "particle " + petalTypes[Math.floor(Math.random() * petalTypes.length)];
    p.style.left = Math.random() * 100 + "vw";
    p.style.animationDuration = 8 + Math.random() * 12 + "s";
    p.style.animationDelay = -(Math.random() * 20) + "s";
    p.style.transform = `scale(${0.5 + Math.random() * 0.8})`;
    petalField.appendChild(p);
  }

  // --- Seamless Screen Transition Helper ---
  function transitionScreen(fromScreen, toScreen, callback) {
    // 1. Fade out active screen
    fromScreen.style.opacity = "0";
    fromScreen.style.transform = "scale(0.96) translateY(-10px)";
    
    setTimeout(() => {
      // 2. Hide old screen and show new screen (hidden initially in opacity)
      fromScreen.hidden = true;
      toScreen.hidden = false;
      toScreen.style.opacity = "0";
      toScreen.style.transform = "scale(1.04) translateY(10px)";
      
      if (callback) callback();
      
      // 3. Trigger reflow and fade in new screen
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          toScreen.style.opacity = "1";
          toScreen.style.transform = "scale(1) translateY(0)";
        });
      });
    }, 600); // Matches the 0.6s transition duration in style.css
  }

  // --- Continuous Audio Autoplay / Control ---
  function attemptPlay() {
    if (audio.paused) {
      clearInterval(audioFadeInterval);
      audio.volume = 1;
      const playPromise = audio.play();
      if (playPromise && playPromise.catch) {
        playPromise.catch(() => {
          // If autoplay is blocked, attach one-time event listeners for first interaction
          const startOnInteraction = () => {
            audio.play();
            cleanupInteractionListeners();
          };
          
          document.addEventListener("click", startOnInteraction, { once: true });
          document.addEventListener("keydown", startOnInteraction, { once: true });
          document.addEventListener("touchstart", startOnInteraction, { once: true });
          
          function cleanupInteractionListeners() {
            document.removeEventListener("click", startOnInteraction);
            document.removeEventListener("keydown", startOnInteraction);
            document.removeEventListener("touchstart", startOnInteraction);
          }
        });
      }
    } else {
      // If it was faded out, smoothly fade back up to full volume
      clearInterval(audioFadeInterval);
      let fadeUpInterval = setInterval(() => {
        if (audio.volume < 0.95) {
          audio.volume += 0.05;
        } else {
          audio.volume = 1;
          clearInterval(fadeUpInterval);
        }
      }, 30);
    }
  }

  function fadeOutAudio() {
    clearInterval(audioFadeInterval);
    audioFadeInterval = setInterval(() => {
      if (audio.volume > 0.05) {
        audio.volume -= 0.05;
      } else {
        audio.volume = 0;
        audio.pause();
        clearInterval(audioFadeInterval);
      }
    }, 30); // Fades volume to 0 over ~600ms
  }

  // Start attempt play immediately on script load
  attemptPlay();

  // --- Cassette Player Widget Controls ---
  const cassetteTapeWidget = document.getElementById("cassetteTapeWidget");
  if (cassetteTapeWidget) {
    cassetteTapeWidget.addEventListener("click", () => {
      if (audio.paused) {
        attemptPlay();
      } else {
        audio.pause();
      }
    });

    // Support keyboard activation for accessibility
    cassetteTapeWidget.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        cassetteTapeWidget.click();
      }
    });
  }

  // Synchronize audio play/pause state with cassette wheels spinning
  audio.addEventListener("play", () => {
    if (cassetteTapeWidget) cassetteTapeWidget.classList.add("playing");
  });
  audio.addEventListener("pause", () => {
    if (cassetteTapeWidget) cassetteTapeWidget.classList.remove("playing");
  });
  if (!audio.paused) {
    if (cassetteTapeWidget) cassetteTapeWidget.classList.add("playing");
  }

  // --- Lock Screen Logic ---
  document.getElementById("keypad").addEventListener("click", (e) => {
    // Attempt to start audio on keypad button clicks too, in case event propagation is weird
    attemptPlay();
    
    const btn = e.target.closest(".key");
    if (!btn) return;
    const key = btn.dataset.key;

    if (key === "hint") {
      hintShown = !hintShown;
      hintText.classList.toggle("show", hintShown);
      return;
    }
    if (key === "back") {
      entered = entered.slice(0, -1);
      renderDots();
      return;
    }
    if (entered.length >= codeLength) return;

    entered += key;
    renderDots();

    if (entered.length === codeLength) {
      setTimeout(checkPasscode, 180);
    }
  });

  function renderDots() {
    dots.forEach((d, i) => d.classList.toggle("filled", i < entered.length));
  }

  function checkPasscode() {
    if (entered === PASSCODE) {
      unlock();
    } else {
      lockError.classList.add("show");
      dots.forEach((d) => d.classList.add("shake"));
      setTimeout(() => {
        dots.forEach((d) => d.classList.remove("shake"));
        lockError.classList.remove("show");
        entered = "";
        renderDots();
      }, 650);
    }
  }

  function unlock() {
    transitionScreen(lockScreen, loadingScreen, () => {
      attemptPlay();
      setTimeout(() => {
        transitionScreen(loadingScreen, envelopeScreen);
      }, 5500);
    });
  }

  // --- Envelope and Modal Screen Logic ---
  function openEnvelope() {
    envelope.classList.add("open");
    attemptPlay();
    setTimeout(showModal, 650);
  }

  const letterCardInner = document.getElementById("letterCardInner");
  const flipNextBtn = document.getElementById("flipNextBtn");
  const flipPrevBtn = document.getElementById("flipPrevBtn");

  function flipForward() {
    letterCardInner.classList.add("flipped");
  }

  function flipBackward() {
    letterCardInner.classList.remove("flipped");
  }

  function showModal() {
    letterModal.hidden = false;
    // Replay bouquet pop animation each time the modal opens
    letterModal.querySelectorAll(".modal-bouquet").forEach((el) => {
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = "";
    });
  }

  function closeModal() {
    letterModal.hidden = true;
    envelope.classList.remove("open");
    // Reset page flip to front on close
    flipBackward();
  }

  envelope.addEventListener("click", () => {
    if (!envelope.classList.contains("open")) openEnvelope();
  });
  envelope.addEventListener("keypress", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !envelope.classList.contains("open")) {
      openEnvelope();
    }
  });

  closeBtn.addEventListener("click", closeModal);
  letterModal.addEventListener("click", (e) => {
    if (e.target === letterModal) closeModal();
  });

  // Flip buttons click bindings
  flipNextBtn.addEventListener("click", flipForward);
  flipPrevBtn.addEventListener("click", flipBackward);

  // Swipe gesture detection to flip pages left/right
  let touchStartX = 0;
  let touchStartY = 0;

  letterModal.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  letterModal.addEventListener("touchend", (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const touchEndY = e.changedTouches[0].screenY;
    
    const diffX = touchEndX - touchStartX;
    const diffY = touchEndY - touchStartY;
    
    // Check if the swipe was horizontal and large enough (threshold: 40px)
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
      if (diffX < 0) {
        // Swipe Left -> turn page forward
        flipForward();
      } else {
        // Swipe Right -> turn page backward
        flipBackward();
      }
    }
  }, { passive: true });

  // --- Exit and Goodbye Flows ---
  lockExitBtn.addEventListener("click", () => {
    transitionScreen(lockScreen, goodbyeScreen);
  });

  exitBtn.addEventListener("click", () => {
    closeModal();

    transitionScreen(envelopeScreen, goodbyeScreen, () => {
        const poemElement = document.getElementById("goodbyePoem");
        typeWriter(poemElement, goodbyePoemText, 45);
    });
});

  reopenBtn.addEventListener("click", () => {
    // Close the browser window/tab
    window.close();
    // Fallback if window.close is blocked by browser sandboxing
    setTimeout(() => {
      window.location.href = "about:blank";
    }, 250);
  });

  // --- EmailJS (config at top of file — flip IS_PRODUCTION when deploying) ---
  if (typeof emailjs !== "undefined") {
    emailjs.init({
        publicKey: EMAILJS_PUBLIC_KEY
    });
}

  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function compileLetterPlain() {
    const parts = [];
    letterModal.querySelectorAll(".letter-page").forEach((page) => {
      const eyebrow = page.querySelector(".modal-eyebrow");
      if (eyebrow) parts.push(eyebrow.textContent.trim());
      page.querySelectorAll(".letter-body p").forEach((p) => {
        const text = p.textContent.trim();
        if (text) parts.push(text);
      });
    });
    return parts.join("\n\n");
  }

  function compileLetterHtml() {
    let pagesHtml = "";

    letterModal.querySelectorAll(".letter-page").forEach((page, index) => {
      const eyebrow = page.querySelector(".modal-eyebrow");
      const eyebrowHtml = eyebrow
        ? `<p style="margin:0 0 18px;text-align:center;font-family:'IM Fell English',Georgia,'Times New Roman',serif;font-style:italic;font-size:15px;color:#8a7459;letter-spacing:0.04em;">${escapeHtml(eyebrow.textContent.trim())}</p>`
        : "";

      let bodyHtml = "";
      page.querySelectorAll(".letter-body p").forEach((p) => {
        const text = escapeHtml(p.textContent.trim()).replace(/\n/g, "<br>");
        if (!text) return;

        if (p.classList.contains("letter-signature")) {
          bodyHtml += `<p style="margin:20px 0 0;text-align:right;font-family:'Pinyon Script','Dancing Script',cursive;font-size:24px;font-style:italic;line-height:1.4;color:#2b1f15;">${text}</p>`;
        } else {
          bodyHtml += `<p style="margin:0 0 14px;font-family:'Pinyon Script','Dancing Script',cursive;font-size:21px;line-height:1.45;color:#2b1f15;">${text}</p>`;
        }
      });

      const divider = index > 0
        ? `<div style="height:1px;margin:26px 0 22px;background:linear-gradient(90deg,transparent,rgba(91,70,54,0.22),transparent);"></div>`
        : "";

      pagesHtml += divider + eyebrowHtml + bodyHtml;
    });

    return [
      "<!DOCTYPE html>",
      "<html lang=\"en\">",
      "<head>",
      "<meta charset=\"UTF-8\">",
      "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1.0\">",
      "<link href=\"https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=Pinyon+Script&display=swap\" rel=\"stylesheet\">",
      "</head>",
      "<body style=\"margin:0;padding:28px 16px;background-color:#2d231e;\">",
      "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"max-width:520px;margin:0 auto;\">",
      "<tr><td style=\"padding:0;\">",
      "<div style=\"background:linear-gradient(170deg,#f6edd5 0%,#ebe0bd 60%,#ddcd9c 100%);",
      "border:1.5px solid rgba(91,70,54,0.28);border-radius:8px;",
      "padding:34px 30px 28px;",
      "box-shadow:0 18px 40px rgba(91,70,54,0.28),0 4px 10px rgba(0,0,0,0.12);\">",
      "<div style=\"text-align:center;margin-bottom:10px;font-size:18px;color:#8e77aa;letter-spacing:8px;\">&#9829; &#9829;</div>",
      "<div style=\"border:1.5px solid rgba(91,70,54,0.22);border-radius:4px;padding:22px 20px;",
      "background:rgba(255,250,235,0.35);\">",
      pagesHtml,
      "</div>",
      "</div>",
      "<p style=\"margin:16px 0 0;text-align:center;font-family:'IM Fell English',Georgia,serif;",
      "font-style:italic;font-size:12px;color:#a69279;\">written in the quiet margins of distance</p>",
      "</td></tr></table>",
      "</body>",
      "</html>"
    ].join("");
  }

  function compileNotifyHtml(recipient) {
    return [
      "<div style=\"font-family:'IM Fell English',Georgia,serif;background:#f6edd5;",
      "border:1px solid rgba(91,70,54,0.25);border-radius:6px;padding:20px;color:#5b4636;\">",
      "<p style=\"margin:0 0 10px;font-size:16px;color:#8a7459;font-style:italic;\">Send confirmation</p>",
      "<p style=\"margin:0;font-size:15px;line-height:1.5;\">",
      "The love letter was successfully delivered to ",
      "<strong style=\"color:#9a3d36;\">", escapeHtml(recipient), "</strong>.",
      "</p></div>"
    ].join("");
  }

  const sendEmailBtn = document.getElementById("sendEmailBtn");
  if (sendEmailBtn) {
    sendEmailBtn.addEventListener("click", () => {
      if (typeof emailjs === "undefined") {
        alert("EmailJS SDK failed to load. Check your internet connection.");
        return;
      }
      if (EMAILJS_PUBLIC_KEY === "YOUR_PUBLIC_KEY") {
        alert("EmailJS is not configured! Please see the walkthrough for the step-by-step guide to set up your free Service ID, Template ID, and Public Key.");
        return;
      }

      sendEmailBtn.disabled = true;
      sendEmailBtn.innerText = "Sending...";

      const letterPlain = compileLetterPlain();
      const letterHtml = compileLetterHtml();

      emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        to_name: "Ma'am Aika",
        from_name: "Elias Gbas",
        to_email: LETTER_RECIPIENT,
        subject: "A Letter for Ma'am Aika",
        message: letterPlain,
        message_html: letterHtml,
        reply_to: NOTIFY_EMAIL
      }).then(() => {
        return emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
          to_name: "Elias Gbas",
          from_name: "Love Letter App",
          to_email: NOTIFY_EMAIL,
          subject: "Love Letter Sent — Confirmation",
          message: "The love letter was successfully sent to " + LETTER_RECIPIENT + ".",
          message_html: compileNotifyHtml(LETTER_RECIPIENT),
          reply_to: LETTER_RECIPIENT
        });
      }).then(() => {
        sendEmailBtn.innerText = "✉ Sent!";
        alert(`The letter has been sent to ${LETTER_RECIPIENT}. A confirmation was sent to ${NOTIFY_EMAIL}.`);
        setTimeout(() => {
          sendEmailBtn.disabled = false;
          sendEmailBtn.innerText = "✉ Send to Email";
        }, 3000);
      }).catch((err) => {
        console.error("EmailJS Error:", err);
        alert("Failed to send email. Please check your template parameters and public key settings.");
        sendEmailBtn.disabled = false;
        sendEmailBtn.innerText = "✉ Send to Email";
      });
    });
  }
});
