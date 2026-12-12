/**
 * PROHORI (প্রহরী) — Emergency SOS & Assistance Workflow
 * Includes:
 * 1. Web Audio API siren alert synthesizer (no external audio assets required)
 * 2. Consent-based GPS coordinates capture
 * 3. Formatted emergency dispatch message for SMS / WhatsApp / Copy
 * 4. False-alarm prevention with 5-second cancel countdown
 * 5. Transparent disclosures (informational aid, not replacement for 999)
 */

const PROHORI_SOS = {
  countdownTimer: null,
  countdownSeconds: 5,
  audioCtx: null,
  oscillator: null,
  gainNode: null,
  isAlarmSounding: false,
  currentCoords: null,

  // Initialize or start Web Audio Siren
  startSiren() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!this.audioCtx) {
        this.audioCtx = new AudioContext();
      }

      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      if (this.isAlarmSounding) return;

      this.oscillator = this.audioCtx.createOscillator();
      this.gainNode = this.audioCtx.createGain();

      this.oscillator.type = 'sawtooth';
      
      // Siren frequency modulation between 650Hz and 950Hz
      const now = this.audioCtx.currentTime;
      this.oscillator.frequency.setValueAtTime(700, now);

      let up = true;
      this.sirenInterval = setInterval(() => {
        if (!this.oscillator || !this.audioCtx) return;
        const t = this.audioCtx.currentTime;
        if (up) {
          this.oscillator.frequency.exponentialRampToValueAtTime(950, t + 0.35);
        } else {
          this.oscillator.frequency.exponentialRampToValueAtTime(650, t + 0.35);
        }
        up = !up;
      }, 400);

      this.gainNode.gain.setValueAtTime(0.3, now); // comfortable non-deafening volume
      this.oscillator.connect(this.gainNode);
      this.gainNode.connect(this.audioCtx.destination);
      this.oscillator.start();
      this.isAlarmSounding = true;

      // Update button visual
      const sirenBtn = document.getElementById('toggleSirenBtn');
      if (sirenBtn) {
        sirenBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i> Stop Siren';
        sirenBtn.classList.add('btn-emergency');
      }
    } catch (e) {
      console.warn('AudioContext not allowed or not supported:', e);
    }
  },

  stopSiren() {
    if (this.sirenInterval) {
      clearInterval(this.sirenInterval);
      this.sirenInterval = null;
    }
    if (this.oscillator) {
      try {
        this.oscillator.stop();
        this.oscillator.disconnect();
      } catch (e) {}
      this.oscillator = null;
    }
    this.isAlarmSounding = false;

    const sirenBtn = document.getElementById('toggleSirenBtn');
    if (sirenBtn) {
      sirenBtn.innerHTML = '<i class="fa-solid fa-bullhorn"></i> Test Emergency Siren';
      sirenBtn.classList.remove('btn-emergency');
    }
  },

  toggleSiren() {
    if (this.isAlarmSounding) {
      this.stopSiren();
    } else {
      this.startSiren();
    }
  },

  // Open the primary SOS Assistance Dialog
  openSosModal() {
    const modal = document.getElementById('sosModal');
    if (!modal) return;

    this.countdownSeconds = 5;
    const cdDisplay = document.getElementById('sosCountdownVal');
    const cdWrapper = document.getElementById('sosCountdownArea');
    const actionWrapper = document.getElementById('sosActionArea');

    if (cdWrapper && actionWrapper && cdDisplay) {
      cdWrapper.style.display = 'block';
      actionWrapper.style.display = 'none';
      cdDisplay.textContent = this.countdownSeconds;

      // Start countdown to prevent accidental clicks
      clearInterval(this.countdownTimer);
      this.countdownTimer = setInterval(() => {
        this.countdownSeconds--;
        cdDisplay.textContent = this.countdownSeconds;

        if (this.countdownSeconds <= 0) {
          clearInterval(this.countdownTimer);
          cdWrapper.style.display = 'none';
          actionWrapper.style.display = 'block';
          this.executeAssistanceWorkflow();
        }
      }, 1000);
    }

    modal.classList.add('open');
  },

  cancelCountdown() {
    clearInterval(this.countdownTimer);
    const modal = document.getElementById('sosModal');
    if (modal) modal.classList.remove('open');
    this.stopSiren();
    PROHORI_APP.showToast('SOS trigger cancelled.', 'info');
  },

  closeSosModal() {
    clearInterval(this.countdownTimer);
    this.stopSiren();
    const modal = document.getElementById('sosModal');
    if (modal) modal.classList.remove('open');
  },

  // Executes assistance: retrieves GPS location if allowed, compiles message
  executeAssistanceWorkflow() {
    const coordsDisplay = document.getElementById('sosCoordsText');
    const messageDisplay = document.getElementById('sosMessagePreview');

    if (coordsDisplay) {
      coordsDisplay.textContent = 'Requesting location with your permission...';
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(5);
          const lng = pos.coords.longitude.toFixed(5);
          this.currentCoords = { lat, lng };

          if (coordsDisplay) {
            coordsDisplay.innerHTML = `<strong style="color:var(--success);"><i class="fa-solid fa-check"></i> Location Attached:</strong> Lat ${lat}, Lng ${lng}`;
          }
          this.updateMessagePreview(lat, lng);
        },
        (err) => {
          if (coordsDisplay) {
            coordsDisplay.innerHTML = `<span style="color:var(--warning);"><i class="fa-solid fa-triangle-exclamation"></i> Location access not granted. Continuing without coordinates.</span>`;
          }
          this.updateMessagePreview(null, null);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    } else {
      this.updateMessagePreview(null, null);
    }
  },

  updateMessagePreview(lat, lng) {
    const isBn = PROHORI_I18N.currentLang === 'bn';
    const timeStr = new Date().toLocaleString();
    let text = '';

    if (isBn) {
      text = `[জরুরি সতর্কতা - প্রহরী]\nআমি একটি জরুরি পরিস্থিতিতে রয়েছি এবং তাৎক্ষণিক সহায়তা প্রয়োজন!\nসময়: ${timeStr}\n`;
      if (lat && lng) {
        text += `আমার বর্তমান অবস্থান:\nhttps://maps.google.com/?q=${lat},${lng}\n`;
      }
      text += `দয়া করে অবিলম্বে যোগাযোগ করুন বা জাতীয় ৯৯৯ নম্বরে জানান।`;
    } else {
      text = `[EMERGENCY ALERT - PROHORI]\nI am in an emergency situation and require immediate assistance!\nTime: ${timeStr}\n`;
      if (lat && lng) {
        text += `My Live Coordinates:\nhttps://maps.google.com/?q=${lat},${lng}\n`;
      }
      text += `Please contact me or call Bangladesh 999 immediately.`;
    }

    const messageDisplay = document.getElementById('sosMessagePreview');
    if (messageDisplay) {
      messageDisplay.value = text;
    }

    // Update contacts list in modal
    this.renderModalContacts();
  },

  renderModalContacts() {
    const listEl = document.getElementById('sosContactsPills');
    if (!listEl) return;
    const contacts = PROHORI_DB.getContacts().filter(c => c.enabled);

    listEl.innerHTML = '';
    if (contacts.length === 0) {
      listEl.innerHTML = `<span style="color:var(--text-muted);font-size:12px;">No trusted contacts added yet. <a href="#dashboard" onclick="PROHORI_SOS.closeSosModal(); PROHORI_APP.navigate('dashboard');">Add in Dashboard</a></span>`;
      return;
    }

    contacts.forEach(c => {
      const pill = document.createElement('div');
      pill.style.cssText = 'background:var(--surface-alt); padding:5px 10px; border-radius:15px; font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:6px; border:1px solid var(--border);';
      pill.innerHTML = `<i class="fa-solid fa-user-shield" style="color:var(--secondary);"></i> ${c.name} (${c.phone})`;
      listEl.appendChild(pill);
    });
  },

  copyEmergencyMessage() {
    const messageDisplay = document.getElementById('sosMessagePreview');
    if (messageDisplay) {
      messageDisplay.select();
      navigator.clipboard.writeText(messageDisplay.value).then(() => {
        PROHORI_APP.showToast('Emergency message copied to clipboard!', 'success');
      });
    }
  },

  shareViaWhatsApp() {
    const messageDisplay = document.getElementById('sosMessagePreview');
    if (messageDisplay) {
      const encoded = encodeURIComponent(messageDisplay.value);
      window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
    }
  },

  shareViaSMS() {
    const messageDisplay = document.getElementById('sosMessagePreview');
    const contacts = PROHORI_DB.getContacts().filter(c => c.enabled);
    const phones = contacts.map(c => c.phone).join(',');
    if (messageDisplay) {
      const encoded = encodeURIComponent(messageDisplay.value);
      window.location.href = `sms:${phones}?body=${encoded}`;
    }
  }
};

window.PROHORI_SOS = PROHORI_SOS;
