/**
 * PROHORI (প্রহরী) — Bilingual Localization Engine (i18n)
 * Supports full English and বাংলা switching across the entire UI.
 */

const PROHORI_I18N = {
  currentLang: localStorage.getItem('prohori_lang') || 'bn', // Default to Bangla as per primary target audience

  bnDigits: ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'],

  toBnNumber(num) {
    if (num === null || num === undefined) return '';
    return String(num).replace(/[0-9]/g, (d) => this.bnDigits[parseInt(d, 10)]);
  },

  formatNumber(num) {
    if (this.currentLang === 'bn') {
      return this.toBnNumber(num);
    }
    return String(num);
  },

  translations: {
    en: {
      brand_name: "PROHORI",
      brand_name_bn: "প্রহরী",
      brand_tagline: "One Website. One Safety Platform.",
      official_disclaimer_banner: "Official Public Safety & Emergency Resource Directory for Bangladesh.",
      
      // Navigation
      nav_home: "Home",
      nav_emergency: "Emergency Center",
      nav_map: "Interactive Map",
      nav_services: "Nearby Services",
      nav_alerts: "Disaster & Alerts",
      nav_guides: "Safety Guides",
      nav_reports: "Incident Reporting",
      nav_planner: "Preparedness Planner",
      nav_blood: "Blood Directory",
      nav_missing: "Missing Persons",
      nav_about: "About & Sources",
      nav_signin: "Sign In",
      nav_dashboard: "My Dashboard",
      nav_admin: "Admin Center",

      // Hero
      hero_badge: "Bangladesh Public Safety Platform",
      hero_title: "Your Safety, Our Priority.",
      hero_subtitle: "Emergency resources, safety information, an interactive map of Bangladesh, and essential assistance in one accessible platform.",
      hero_btn_emergency: "Emergency Center",
      hero_btn_map: "Explore Bangladesh Map",
      hero_btn_services: "Find Nearby Services",
      hero_btn_learn: "Safety Knowledge",
      
      // Hero stats
      stat_divisions: "8 Divisions",
      stat_districts: "64 Districts",
      stat_helpline: "24/7 Helplines",
      stat_verified: "100% Sourced",

      // SOS card
      sos_card_title: "Emergency Assistance",
      sos_card_desc: "Need immediate help? Trigger verified emergency protocols or call national responders.",
      sos_button_label: "EMERGENCY SOS",
      sos_button_sub: "PRESS FOR OPTIONS",
      sos_disclaimer: "Informational platform. Always call 999 for life-threatening emergencies.",

      // Quick Access Panel
      quick_access_title: "National Emergency Helplines",
      quick_access_sub: "DIRECT VERIFIED CHANNELS",
      quick_access_desc: "Toll-free and verified national emergency hotlines operated by official government and civic authorities across Bangladesh.",
      call_now: "Call",
      verified_badge: "VERIFIED",
      official_source: "Source",
      last_verified: "Verified",

      // Services & Map
      map_section_title: "Interactive Bangladesh Safety Map",
      map_section_sub: "GEOGRAPHIC DISCOVERY",
      map_section_desc: "Locate fire stations, government hospitals, police stations, cyclone shelters, and verified blood banks across all 64 districts.",
      filter_all: "All Layers",
      filter_hospitals: "Hospitals",
      filter_police: "Police Stations",
      filter_fire: "Fire & Rescue",
      filter_shelters: "Disaster Shelters",
      filter_blood: "Blood Banks",
      locate_me: "Locate Me",
      reset_view: "Reset View",
      search_placeholder_map: "Search division, district, or facility...",
      view_full_directory: "View Full Directory",
      distance_km: "km away",
      no_results_found: "No services found matching your criteria.",
      verified_service_points: "Verified Service Points",
      toggle_side_panel: "Side Panel",
      hide_side_panel: "Hide Side Panel",
      show_side_panel: "Show Side Panel",

      // Alerts
      alerts_section_title: "Live Alerts & Public Warnings",
      alerts_section_sub: "OFFICIAL DISASTER MANAGEMENT NOTICES",
      alerts_section_desc: "Verified advisories aggregated from the Department of Disaster Management (DDM), Meteorological Dept, and Fire Service.",
      severity_high: "HIGH SEVERITY",
      severity_medium: "MEDIUM ADVISORY",
      severity_low: "INFO NOTICE",
      affected_areas: "Affected Areas",
      issued_at: "Issued",
      expires_at: "Expires",
      no_active_alerts: "No active hazard warnings at this moment. Stay safe and prepared.",

      // Safety Education
      guides_section_title: "Safety Education Library",
      guides_section_sub: "DISASTER & CIVIC RESILIENCE",
      guides_section_desc: "Step-by-step practical preparedness guides written for Bangladeshi families, students, and communities.",
      read_guide: "Read Full Guide",
      read_time_min: "min read",

      // Incident Reporting
      report_section_title: "Community Incident Reporting",
      report_section_sub: "RESPONSIBLE CITIZEN REPORTING",
      report_section_desc: "Report hazards, road blocks, fires, and civic emergencies to raise verified awareness. All submissions go through strict moderation before publication.",
      btn_submit_report: "Report an Incident",
      report_field_category: "Incident Category",
      report_field_title: "Title / Short Summary",
      report_field_desc: "Detailed Description",
      report_field_division: "Division",
      report_field_district: "District",
      report_field_location: "Exact Area / Landmark",
      report_field_photo: "Photo Evidence (Optional)",
      report_field_consent: "I confirm this information is truthful and will be submitted for moderation without false allegations.",
      report_submit_action: "Submit for Moderation",
      report_status_submitted: "Submitted for Review",
      report_status_verified: "Verified & Published",
      report_privacy_notice: "Your personal phone number and exact identity are strictly kept confidential and not published publicly.",

      // Missing Person
      missing_section_title: "Verified Missing Persons Information",
      missing_section_sub: "SAFEGUARDED PUBLIC DIRECTORY",
      missing_section_desc: "Moderated missing person notices with verified police case references. Strictly audited to protect vulnerable individuals.",
      missing_last_seen: "Last Seen",
      missing_contact_authority: "Reporting Authority",
      missing_case_no: "GD / Case No",

      // Blood Directory
      blood_section_title: "Blood Donation & Bank Directory",
      blood_section_sub: "VOLUNTARY & VERIFIED CENTERS",
      blood_section_desc: "Find verified hospital blood transfusion units and recognized civic voluntary organizations.",
      blood_group: "Blood Group",
      blood_org: "Hospital / Organization",

      // Planner & Checklists
      planner_section_title: "Family Emergency Preparedness Planner",
      planner_section_sub: "ACTIONABLE RESILIENCE",
      planner_section_desc: "Prepare your household emergency kit, save vital documents, and rehearse emergency rendezvous points.",
      btn_print_plan: "Print / Save PDF Plan",
      checklist_completed: "Completed",
      
      // User Dashboard & Contacts
      dash_title: "Personal Safety Dashboard",
      dash_contacts_title: "Trusted Emergency Contacts",
      dash_contacts_sub: "Contacts who will receive your emergency location alert during an SOS.",
      btn_add_contact: "Add Trusted Contact",
      dash_sharing_history: "Location Sharing Audit Trail",
      dash_privacy_settings: "Privacy & Data Controls",
      btn_export_data: "Export My Data (JSON)",
      btn_delete_account: "Delete My Account & History",

      // Admin Center
      admin_title: "Administrative Moderation & Operations",
      admin_sub: "ROLE-BASED VERIFICATION PORTAL",
      admin_tab_overview: "System Health & Metrics",
      admin_tab_reports: "Incident Moderation Queue",
      admin_tab_alerts: "Publish Disaster Notice",
      admin_tab_services: "Service Directory Records",
      admin_tab_audit: "Security Audit Logs",
      admin_action_approve: "Approve & Publish",
      admin_action_reject: "Reject Submission",
      admin_action_flag: "Flag for Investigation",

      // Common Controls
      search: "Search",
      filter: "Filter",
      close: "Close",
      cancel: "Cancel",
      confirm: "Confirm",
      save: "Save",
      submit: "Submit",
      back: "Back",
      loading: "Loading information...",
      error_generic: "An error occurred. Please try again.",
      success_generic: "Operation completed successfully.",
      high_contrast: "High Contrast",
      text_size: "Text Size",
      footer_rights: "PROHORI Public Safety Project. Open-access civic initiative for Bangladesh.",
      footer_disclaimer: "Disclaimer: PROHORI is an informational and technological directory platform. It does not replace 999 police, ambulance, or fire dispatch."
    },

    bn: {
      brand_name: "প্রহরী",
      brand_name_bn: "PROHORI",
      brand_tagline: "একটি ওয়েবসাইট। একটি নিরাপত্তা প্ল্যাটফর্ম।",
      official_disclaimer_banner: "বাংলাদেশের সামগ্রিক নাগরিক নিরাপত্তা ও জরুরি সেবার নির্ভরযোগ্য তথ্যভাণ্ডার।",
      
      // Navigation
      nav_home: "মূলপাতা",
      nav_emergency: "জরুরি সেন্টার",
      nav_map: "বাংলাদেশ মানচিত্র",
      nav_services: "নিকটস্থ সেবা",
      nav_alerts: "দুর্যোগ ও সতর্কতা",
      nav_guides: "নিরাপত্তা নির্দেশিকা",
      nav_reports: "ঘটনা রিপোর্ট",
      nav_planner: "জরুরি প্রস্তুতি পরিকল্পক",
      nav_blood: "ব্লাড ব্যাংক ডিরেক্টরি",
      nav_missing: "সন্ধান ও নিখোঁজ তথ্য",
      nav_about: "পরিচিতি ও তথ্যসূত্র",
      nav_signin: "লগইন",
      nav_dashboard: "আমার ড্যাশবোর্ড",
      nav_admin: "অ্যাডমিন প্যানেল",

      // Hero
      hero_badge: "জাতীয় জননিরাপত্তা প্ল্যাটফর্ম",
      hero_title: "নিরাপত্তার প্রয়োজনে, প্রহরী আপনার পাশে।",
      hero_subtitle: "জরুরি সেবা, নিরাপত্তার তথ্য, বাংলাদেশের মানচিত্র এবং প্রয়োজনীয় সহায়তা—একটি সহজ ও নির্ভরযোগ্য ওয়েবসাইটে।",
      hero_btn_emergency: "জরুরি সেবা কেন্দ্র",
      hero_btn_map: "বাংলাদেশের মানচিত্র দেখুন",
      hero_btn_services: "নিকটস্থ সেবা খুঁজুন",
      hero_btn_learn: "নিরাপত্তা শিক্ষা",
      
      // Hero stats
      stat_divisions: "৮টি বিভাগ",
      stat_districts: "৬৪টি জেলা",
      stat_helpline: "২৪/৭ হেল্পলাইন",
      stat_verified: "১০০% যাচাইকৃত",

      // SOS card
      sos_card_title: "জরুরি সহায়তা পদ্ধতি",
      sos_card_desc: "তাৎক্ষণিক সহায়তা প্রয়োজন? জরুরি এসওএস অপশন বেছে নিন অথবা জাতীয় জরুরি নম্বরে কল করুন।",
      sos_button_label: "জরুরি এসওএস",
      sos_button_sub: "অপশন দেখতে চাপুন",
      sos_disclaimer: "তথ্যমূলক প্ল্যাটফর্ম। জীবন-সংশ্লিষ্ট জরুরি পরিস্থিতিতে সরাসরি ৯৯৯ নম্বরে কল করুন।",

      // Quick Access Panel
      quick_access_title: "জাতীয় জরুরি হেল্পলাইনসমূহ",
      quick_access_sub: "যাচাইকৃত হটলাইন ও নম্বর",
      quick_access_desc: "বাংলাদেশ সরকার ও দায়িত্বশীল সরকারি সংস্থাসমূহ কর্তৃক পরিচালিত জরুরি ও টোল-ফ্রি হেল্পলাইনসমূহ।",
      call_now: "কল করুন",
      verified_badge: "যাচাইকৃত",
      official_source: "উৎস",
      last_verified: "যাচাইয়ের তারিখ",

      // Services & Map
      map_section_title: "ইন্টারেক্টিভ বাংলাদেশ নিরাপত্তা মানচিত্র",
      map_section_sub: "ভৌগোলিক অনুসন্ধান",
      map_section_desc: "৬৪ জেলার হাসপাতাল, ফায়ার স্টেশন, থানা, সাইক্লোন শেল্টার এবং ব্লাড ব্যাংকের সঠিক অবস্থান ও যোগাযোগ তথ্য।",
      filter_all: "সকল লেয়ার",
      filter_hospitals: "হাসপাতাল",
      filter_police: "থানা ও পুলিশ",
      filter_fire: "ফায়ার ও উদ্ধার",
      filter_shelters: "দুর্যোগ আশ্রয়কেন্দ্র",
      filter_blood: "ব্লাড ব্যাংক",
      locate_me: "আমার বর্তমান অবস্থান",
      reset_view: "মানচিত্র রিস্টার্ট",
      search_placeholder_map: "বিভাগ, জেলা অথবা প্রতিষ্ঠানের নাম খুঁজুন...",
      view_full_directory: "সম্পূর্ণ তালিকা দেখুন",
      distance_km: "কিমি দূরত্বে",
      no_results_found: "আপনার অনুসন্ধানের সাথে মিল রেখে কোনো সেবা পাওয়া যায়নি।",
      verified_service_points: "যাচাইকৃত সেবাকেন্দ্রসমূহ",
      toggle_side_panel: "সাইড প্যানেল",
      hide_side_panel: "সাইড প্যানেল লুকান",
      show_side_panel: "সাইড প্যানেল দেখান",

      // Alerts
      alerts_section_title: "সরাসরি সতর্কতা ও সরকারি বিজ্ঞপ্তি",
      alerts_section_sub: "দুর্যোগ ব্যবস্থাপনা ও আবহাওয়া অধিদপ্তর",
      alerts_section_desc: "দুর্যোগ ব্যবস্থাপনা অধিদপ্তর (DDM), আবহাওয়া অধিদপ্তর ও ফায়ার সার্ভিস থেকে প্রাপ্ত নির্ভরযোগ্য তথ্য।",
      severity_high: "উচ্চ বিপদ সংকেত",
      severity_medium: "সতর্কতামূলক বার্তা",
      severity_low: "তথ্য বিজ্ঞপ্তি",
      affected_areas: "প্রভাবিত এলাকাসমূহ",
      issued_at: "প্রকাশের সময়",
      expires_at: "মেয়াদ",
      no_active_alerts: "বর্তমানে কোনো বিপদ সংকেত নেই। নিরাপদ ও সতর্ক থাকুন।",

      // Safety Education
      guides_section_title: "নিরাপত্তা শিক্ষা ও সচেতনতা লাইব্রেরি",
      guides_section_sub: "দুর্যোগ ও ব্যক্তিগত সচেতনতা",
      guides_section_desc: "ভূমিকম্প, বন্যা, অগ্নিকাণ্ড, প্রাথমিক চিকিৎসা ও ব্যক্তিগত সুরক্ষার সহজ ব্যবহারিক নির্দেশিকা।",
      read_guide: "সম্পূর্ণ নির্দেশিকা পড়ুন",
      read_time_min: "মিনিট পড়ার সময়",

      // Incident Reporting
      report_section_title: "নাগরিক ঘটনা রিপোর্টিং",
      report_section_sub: "দায়িত্বশীল নাগরিক অংশগ্রহণ",
      report_section_desc: "রাস্তায় দুর্ঘটনা, অগ্নিকাণ্ড, জলাবদ্ধতা বা বিপদ সম্পর্কে রিপোর্ট করুন। যাচাইয়ের পর তথ্য প্রকাশ করা হয়।",
      btn_submit_report: "নতুন রিপোর্ট জমা দিন",
      report_field_category: "ঘটনার ধরন / ক্যাটাগরি",
      report_field_title: "শিরোনাম / সংক্ষিপ্ত বিবরণ",
      report_field_desc: "বিস্তারিত বিবরণ",
      report_field_division: "বিভাগ",
      report_field_district: "জেলা",
      report_field_location: "নির্দিষ্ট এলাকা / ল্যান্ডমার্ক",
      report_field_photo: "ছবি বা প্রমাণক (ঐচ্ছিক)",
      report_field_consent: "আমি নিশ্চিত করছি যে এই তথ্য সত্য এবং কোনো বিভ্রান্তিকর অভিযোগ নয়।",
      report_submit_action: "পর্যালোচনার জন্য জমা দিন",
      report_status_submitted: "পর্যালোচনাধীন",
      report_status_verified: "যাচাইকৃত ও প্রকাশিত",
      report_privacy_notice: "আপনার ব্যক্তিগত নাম ও ফোন নম্বর সম্পূর্ণ গোপন রাখা হয় এবং কখনোই জনসমক্ষে প্রকাশ করা হয় না।",

      // Missing Person
      missing_section_title: "যাচাইকৃত সন্ধান ও নিখোঁজ সংক্রান্ত তথ্য",
      missing_section_sub: "সংবেদনশীল ও দায়িত্বশীল ডিরেক্টরি",
      missing_section_desc: "থানার জিডি বা উপযুক্ত যাচাই সাপেক্ষে প্রকাশিত নিখোঁজ ব্যক্তির তথ্য।",
      missing_last_seen: "সর্বশেষ দেখা গেছে",
      missing_contact_authority: "তদন্তকারী কর্তৃপক্ষ",
      missing_case_no: "জিডি / মামলা নম্বর",

      // Blood Directory
      blood_section_title: "রক্তদান ও ব্লাড ব্যাংক ডিরেক্টরি",
      blood_section_sub: "যাচাইকৃত স্বেচ্ছাসেবী কেন্দ্র",
      blood_section_desc: "জরুরি রক্ত পরিসঞ্চালন কেন্দ্র এবং স্বীকৃত স্বেচ্ছাসেবী রক্তদাতা সংগঠনের সঠিক যোগাযোগ।",
      blood_group: "রক্তের গ্রুপ",
      blood_org: "হাসপাতাল / সংগঠন",

      // Planner & Checklists
      planner_section_title: "পারিবারিক জরুরি প্রস্তুতি পরিকল্পক",
      planner_section_sub: "প্রস্তুতিই নিরাপত্তা",
      planner_section_desc: "জরুরি কিট বা গো-ব্যাগ তৈরি করুন, প্রয়োজনীয় দলিল গুছিয়ে রাখুন এবং পরিবারের যোগাযোগ পরিকল্পনা সাজান।",
      btn_print_plan: "পরিকল্পনা প্রিন্ট বা সংরক্ষণ করুন",
      checklist_completed: "সম্পন্ন হয়েছে",
      
      // User Dashboard & Contacts
      dash_title: "ব্যক্তিগত নিরাপত্তা ড্যাশবোর্ড",
      dash_contacts_title: "বিশ্বস্ত জরুরি পরিচিতি (Trusted Contacts)",
      dash_contacts_sub: "এসওএস সংকেত পাঠালে যাদের কাছে আপনার অবস্থান ও বার্তা পাঠানো হবে।",
      btn_add_contact: "নতুন পরিচিতি যোগ করুন",
      dash_sharing_history: "অবস্থান শেয়ারের বিবরণ",
      dash_privacy_settings: "গোপনীয়তা ও ডেটা সেটিংস",
      btn_export_data: "আমার ডেটা ডাউনলোড (JSON)",
      btn_delete_account: "অ্যাকাউন্ট ও সকল হিস্ট্রি মুছে ফেলুন",

      // Admin Center
      admin_title: "অ্যাডমিনিস্ট্রেটিভ নিয়ন্ত্রণ ও মডারেশন",
      admin_sub: "নিরাপদ পরিচালনা ব্যবস্থা",
      admin_tab_overview: "সার্বিক অবস্থা ও পরিসংখ্যান",
      admin_tab_reports: "রিপোর্ট যাচাইকরণ কিউ",
      admin_tab_alerts: "দুর্যোগ সতর্কতা প্রকাশ",
      admin_tab_services: "জরুরি সেবা ডাটাবেজ",
      admin_tab_audit: "অডিট ও সিকিউরিটি লগ",
      admin_action_approve: "অনুমোদন ও প্রকাশ",
      admin_action_reject: "বাতিল করুন",
      admin_action_flag: "তদন্তের জন্য মার্ক করুন",

      // Common Controls
      search: "অনুসন্ধান",
      filter: "ফিল্টার",
      close: "বন্ধ করুন",
      cancel: "বাতিল",
      confirm: "নিশ্চিত করুন",
      save: "সংরক্ষণ",
      submit: "জমা দিন",
      back: "পেছনে",
      loading: "তথ্য লোড হচ্ছে...",
      error_generic: "একটি ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      success_generic: "কাজটি সফলভাবে সম্পন্ন হয়েছে।",
      high_contrast: "উচ্চ বৈসাদৃশ্য (হাই-কনট্রাস্ট)",
      text_size: "অক্ষরের আকার",
      footer_rights: "প্রহরী পাবলিক সেফটি প্ল্যাটফর্ম। বাংলাদেশের একটি উন্মুক্ত নাগরিক উদ্যোগ।",
      footer_disclaimer: "সতর্কবার্তা: প্রহরী একটি সহায়ক তথ্য ও প্রযুক্তি প্ল্যাটফর্ম। এটি পুলিশ, ফায়ার সার্ভিস বা অ্যাম্বুলেন্স পাঠানোর বিকল্প নয়।"
    }
  },

  setLanguage(lang) {
    if (lang !== 'en' && lang !== 'bn') return;
    this.currentLang = lang;
    localStorage.setItem('prohori_lang', lang);
    document.documentElement.lang = lang;
    
    if (lang === 'bn') {
      document.body.classList.add('lang-bn');
    } else {
      document.body.classList.remove('lang-bn');
    }

    this.applyTranslations();

    // Dispatch an event so all components update accordingly
    window.dispatchEvent(new CustomEvent('prohori:languageChanged', { detail: { lang } }));
  },

  t(key) {
    const dict = this.translations[this.currentLang] || this.translations.en;
    if (dict && dict[key]) {
      return dict[key];
    }
    // Fallback to English
    return this.translations.en[key] || key;
  },

  applyTranslations() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const translation = this.t(key);
      if (translation) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          if (el.getAttribute('placeholder')) {
            el.setAttribute('placeholder', translation);
          }
        } else {
          el.textContent = translation;
        }
      }
    });

    const placeholders = document.querySelectorAll('[data-i18n-placeholder]');
    placeholders.forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const translation = this.t(key);
      if (translation) {
        el.setAttribute('placeholder', translation);
      }
    });

    // Update active state in toggle buttons
    const langBtns = document.querySelectorAll('.lang-toggle-btn span');
    langBtns.forEach((span) => {
      const l = span.getAttribute('data-lang');
      if (l === this.currentLang) {
        span.classList.add('active');
      } else {
        span.classList.remove('active');
      }
    });
  },

  init() {
    // Respect stored language
    this.setLanguage(this.currentLang);
  }
};

window.PROHORI_I18N = PROHORI_I18N;
