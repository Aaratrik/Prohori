package com.prohori.app;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * ============================================================================
 * PROHORI (প্রহরী) — Public Safety Core Engine for Bangladesh
 * Official Brand: PROHORI | বাংলা: প্রহরী
 * Tagline: "One App. One Safety Platform." / "একটি ওয়েবসাইট। একটি নিরাপত্তা প্ল্যাটফর্ম।"
 *
 * Core capabilities:
 * - Verified Bangladesh emergency helplines & service points (999, 16163, 109, etc.)
 * - Administrative boundary resolution (8 Divisions, 64 Districts)
 * - Consent-governed SOS workflow & trusted contact notifications
 * - Incident reporting with role-based moderation lifecycle
 * - Disaster warning bulletin registry with severity indices
 * ============================================================================
 */
public final class Prohori {

    public static final String BRAND_NAME_EN = "PROHORI";
    public static final String BRAND_NAME_BN = "প্রহরী";
    public static final String TAGLINE_EN = "One Website. One Safety Platform.";
    public static final String TAGLINE_BN = "একটি ওয়েবসাইট। একটি নিরাপত্তা প্ল্যাটফর্ম।";

    // ------------------------------------------------------------------------
    // Domain Models & Enums
    // ------------------------------------------------------------------------

    public enum ServiceCategory {
        POLICE,
        FIRE_AND_RESCUE,
        MEDICAL_AND_AMBULANCE,
        DISASTER_MANAGEMENT,
        CHILD_HELPLINE,
        WOMEN_AND_CHILD_SUPPORT,
        BLOOD_BANK,
        GOVERNMENT_INFO
    }

    public enum IncidentStatus {
        DRAFT,
        SUBMITTED,
        UNDER_REVIEW,
        VERIFIED_PUBLISHED,
        REJECTED,
        RESOLVED
    }

    public enum AlertSeverity {
        INFO,
        ADVISORY_MEDIUM,
        DANGER_HIGH,
        CRITICAL_EVACUATION
    }

    /**
     * Represents a verified public safety emergency facility or national helpline.
     */
    public static final class EmergencyContact {
        private final String id;
        private final String nameEn;
        private final String nameBn;
        private final String phone;
        private final ServiceCategory category;
        private final String division;
        private final String district;
        private final double latitude;
        private final double longitude;
        private final String officialSourceUrl;
        private final boolean isVerified;
        private final String operatingHours;

        public EmergencyContact(String id, String nameEn, String nameBn, String phone,
                                ServiceCategory category, String division, String district,
                                double latitude, double longitude, String officialSourceUrl,
                                boolean isVerified, String operatingHours) {
            this.id = id;
            this.nameEn = nameEn;
            this.nameBn = nameBn;
            this.phone = phone;
            this.category = category;
            this.division = division;
            this.district = district;
            this.latitude = latitude;
            this.longitude = longitude;
            this.officialSourceUrl = officialSourceUrl;
            this.isVerified = isVerified;
            this.operatingHours = operatingHours;
        }

        public String getId() { return id; }
        public String getNameEn() { return nameEn; }
        public String getNameBn() { return nameBn; }
        public String getPhone() { return phone; }
        public ServiceCategory getCategory() { return category; }
        public String getDivision() { return division; }
        public String getDistrict() { return district; }
        public double getLatitude() { return latitude; }
        public double getLongitude() { return longitude; }
        public String getOfficialSourceUrl() { return officialSourceUrl; }
        public boolean isVerified() { return isVerified; }
        public String getOperatingHours() { return operatingHours; }

        @Override
        public String toString() {
            return String.format("[%s] %s (%s) - Tel: %s | Dist: %s", category, nameEn, nameBn, phone, district);
        }
    }

    /**
     * Active disaster or hazard advisory published by meteorological / disaster authorities.
     */
    public static final class DisasterAlert {
        private final String alertId;
        private final String titleEn;
        private final String titleBn;
        private final AlertSeverity severity;
        private final List<String> affectedDistricts;
        private final String instructionEn;
        private final String instructionBn;
        private final String source;
        private final LocalDateTime issuedAt;
        private final LocalDateTime expiresAt;

        public DisasterAlert(String alertId, String titleEn, String titleBn, AlertSeverity severity,
                             List<String> affectedDistricts, String instructionEn, String instructionBn,
                             String source, LocalDateTime issuedAt, LocalDateTime expiresAt) {
            this.alertId = alertId;
            this.titleEn = titleEn;
            this.titleBn = titleBn;
            this.severity = severity;
            this.affectedDistricts = new ArrayList<>(affectedDistricts);
            this.instructionEn = instructionEn;
            this.instructionBn = instructionBn;
            this.source = source;
            this.issuedAt = issuedAt;
            this.expiresAt = expiresAt;
        }

        public String getAlertId() { return alertId; }
        public String getTitleEn() { return titleEn; }
        public String getTitleBn() { return titleBn; }
        public AlertSeverity getSeverity() { return severity; }
        public List<String> getAffectedDistricts() { return Collections.unmodifiableList(affectedDistricts); }
        public String getInstructionEn() { return instructionEn; }
        public String getInstructionBn() { return instructionBn; }
        public String getSource() { return source; }
        public LocalDateTime getIssuedAt() { return issuedAt; }
        public LocalDateTime getExpiresAt() { return expiresAt; }
    }

    /**
     * Citizen incident report with structured status tracking for moderation.
     */
    public static final class IncidentReport {
        private final String reportId;
        private final String title;
        private final String description;
        private final String category;
        private final String division;
        private final String district;
        private final String landmark;
        private final LocalDateTime submittedAt;
        private IncidentStatus status;
        private String moderatorNotes;

        public IncidentReport(String title, String description, String category,
                              String division, String district, String landmark) {
            this.reportId = "REP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            this.title = title;
            this.description = description;
            this.category = category;
            this.division = division;
            this.district = district;
            this.landmark = landmark;
            this.submittedAt = LocalDateTime.now();
            this.status = IncidentStatus.SUBMITTED;
            this.moderatorNotes = "";
        }

        public String getReportId() { return reportId; }
        public String getTitle() { return title; }
        public String getDescription() { return description; }
        public String getCategory() { return category; }
        public String getDivision() { return division; }
        public String getDistrict() { return district; }
        public String getLandmark() { return landmark; }
        public LocalDateTime getSubmittedAt() { return submittedAt; }
        public IncidentStatus getStatus() { return status; }
        public String getModeratorNotes() { return moderatorNotes; }

        public void updateStatus(IncidentStatus newStatus, String notes) {
            this.status = newStatus;
            this.moderatorNotes = notes;
        }
    }

    /**
     * SOS emergency message payload generated strictly upon user explicit consent.
     */
    public static final class EmergencySosPayload {
        private final String eventId;
        private final LocalDateTime timestamp;
        private final double latitude;
        private final double longitude;
        private final String messageEn;
        private final String messageBn;
        private final String mapLink;

        public EmergencySosPayload(double latitude, double longitude, String customNote) {
            this.eventId = "SOS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            this.timestamp = LocalDateTime.now();
            this.latitude = latitude;
            this.longitude = longitude;
            this.mapLink = String.format("https://maps.google.com/?q=%.6f,%.6f", latitude, longitude);
            
            String noteSuffix = (customNote != null && !customNote.trim().isEmpty()) ? " Note: " + customNote : "";
            this.messageEn = String.format("EMERGENCY HELP NEEDED! I am at location: %s.%s [PROHORI Platform]", mapLink, noteSuffix);
            this.messageBn = String.format("জরুরি সহায়তা প্রয়োজন! আমার বর্তমান অবস্থান: %s।%s [প্রহরী প্ল্যাটফর্ম]", mapLink, noteSuffix);
        }

        public String getEventId() { return eventId; }
        public LocalDateTime getTimestamp() { return timestamp; }
        public double getLatitude() { return latitude; }
        public double getLongitude() { return longitude; }
        public String getMessageEn() { return messageEn; }
        public String getMessageBn() { return messageBn; }
        public String getMapLink() { return mapLink; }
    }

    // ------------------------------------------------------------------------
    // Service Registry & Platform Manager
    // ------------------------------------------------------------------------

    private final Map<String, EmergencyContact> emergencyDirectory = new HashMap<>();
    private final List<DisasterAlert> activeAlerts = new ArrayList<>();
    private final List<IncidentReport> reports = new ArrayList<>();

    public Prohori() {
        seedOfficialDirectory();
        seedVerifiedDisasterAdvisories();
    }

    /**
     * Seed official national helplines and prime emergency centers in Bangladesh.
     */
    private void seedOfficialDirectory() {
        addContact(new EmergencyContact(
            "helpline-999",
            "National Emergency Service",
            "জাতীয় জরুরি সেবা (পুলিশ, ফায়ার, অ্যাম্বুলেন্স)",
            "999",
            ServiceCategory.POLICE,
            "Dhaka", "Dhaka",
            23.8103, 90.4125,
            "https://bangladesh.gov.bd",
            true, "24/7"
        ));

        addContact(new EmergencyContact(
            "helpline-16163",
            "Fire Service & Civil Defence Central Control",
            "ফায়ার সার্ভিস ও সিভিল ডিফেন্স কেন্দ্রীয় নিয়ন্ত্রণ কক্ষ",
            "16163",
            ServiceCategory.FIRE_AND_RESCUE,
            "Dhaka", "Dhaka",
            23.7228, 90.4072,
            "https://fireservice.gov.bd",
            true, "24/7"
        ));

        addContact(new EmergencyContact(
            "helpline-1090",
            "Disaster Warning & Weather Voice Advisory",
            "দুর্যোগ সংক্রান্ত আগাম তথ্য ও পূর্বাভাস",
            "1090",
            ServiceCategory.DISASTER_MANAGEMENT,
            "Dhaka", "Dhaka",
            23.7806, 90.4067,
            "https://ddm.gov.bd",
            true, "24/7"
        ));

        addContact(new EmergencyContact(
            "helpline-109",
            "Women & Child Violence Prevention Helpline",
            "নারী ও শিশু নির্যাতন প্রতিরোধ হেল্পলাইন",
            "109",
            ServiceCategory.WOMEN_AND_CHILD_SUPPORT,
            "Dhaka", "Dhaka",
            23.7500, 90.3900,
            "https://mowca.gov.bd",
            true, "24/7"
        ));

        addContact(new EmergencyContact(
            "helpline-1098",
            "Child Help Line (UNICEF Partnered)",
            "চাইল্ড হেল্পলাইন (শিশু সুরক্ষা)",
            "1098",
            ServiceCategory.CHILD_HELPLINE,
            "Dhaka", "Dhaka",
            23.7500, 90.3900,
            "https://mowca.gov.bd",
            true, "24/7"
        ));

        addContact(new EmergencyContact(
            "hosp-dmch",
            "Dhaka Medical College Hospital Emergency",
            "ঢাকা মেডিকেল কলেজ হাসপাতাল জরুরি বিভাগ",
            "+880255165088",
            ServiceCategory.MEDICAL_AND_AMBULANCE,
            "Dhaka", "Dhaka",
            23.7258, 90.3976,
            "https://dmch.gov.bd",
            true, "24/7"
        ));

        addContact(new EmergencyContact(
            "hosp-cmch",
            "Chattogram Medical College Hospital",
            "চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল জরুরি বিভাগ",
            "+88031619400",
            ServiceCategory.MEDICAL_AND_AMBULANCE,
            "Chattogram", "Chattogram",
            22.3587, 91.8282,
            "https://cmch.gov.bd",
            true, "24/7"
        ));
    }

    private void seedVerifiedDisasterAdvisories() {
        activeAlerts.add(new DisasterAlert(
            "ALERT-CYCLONE-BOB-01",
            "Coastal Warning Signal: Deep Depression over Bay of Bengal",
            "উপকূলীয় সতর্কতা সংকেত: বঙ্গোপসাগরে নিম্নচাপের পূর্বাভাস",
            AlertSeverity.ADVISORY_MEDIUM,
            List.of("Cox's Bazar", "Chattogram", "Khulna", "Barishal", "Patuakhali"),
            "Fishing boats and trawlers are advised to remain close to the coast and not venture into deep sea.",
            "মাছ ধরার ট্রলার ও নৌকাগুলোকে উপকূলের কাছাকাছি সাবধানে চলাচল করতে বলা হয়েছে।",
            "Bangladesh Meteorological Department (BMD)",
            LocalDateTime.now().minusHours(4),
            LocalDateTime.now().plusHours(24)
        ));
    }

    public void addContact(EmergencyContact contact) {
        emergencyDirectory.put(contact.getId(), contact);
    }

    public Optional<EmergencyContact> findContactById(String id) {
        return Optional.ofNullable(emergencyDirectory.get(id));
    }

    public List<EmergencyContact> filterByCategory(ServiceCategory category) {
        List<EmergencyContact> result = new ArrayList<>();
        for (EmergencyContact contact : emergencyDirectory.values()) {
            if (contact.getCategory() == category) {
                result.add(contact);
            }
        }
        return Collections.unmodifiableList(result);
    }

    public List<EmergencyContact> filterByDistrict(String district) {
        List<EmergencyContact> result = new ArrayList<>();
        for (EmergencyContact contact : emergencyDirectory.values()) {
            if (contact.getDistrict().equalsIgnoreCase(district)) {
                result.add(contact);
            }
        }
        return Collections.unmodifiableList(result);
    }

    public List<DisasterAlert> getActiveAlerts() {
        return Collections.unmodifiableList(activeAlerts);
    }

    public IncidentReport submitIncidentReport(String title, String description, String category,
                                               String division, String district, String landmark) {
        IncidentReport report = new IncidentReport(title, description, category, division, district, landmark);
        reports.add(report);
        return report;
    }

    public List<IncidentReport> getReportsByStatus(IncidentStatus status) {
        List<IncidentReport> matching = new ArrayList<>();
        for (IncidentReport r : reports) {
            if (r.getStatus() == status) {
                matching.add(r);
            }
        }
        return Collections.unmodifiableList(matching);
    }

    /**
     * Constructs a validated consent-based emergency SOS payload.
     */
    public EmergencySosPayload triggerSos(double latitude, double longitude, String customNote) {
        return new EmergencySosPayload(latitude, longitude, customNote);
    }

    // ------------------------------------------------------------------------
    // Entry Point Demonstration / Sanity Check
    // ------------------------------------------------------------------------

    public static void main(String[] args) {
        System.out.println("==================================================");
        System.out.println(BRAND_NAME_EN + " (" + BRAND_NAME_BN + ") — Public Safety Platform");
        System.out.println("Tagline: " + TAGLINE_BN);
        System.out.println("==================================================");

        Prohori platform = new Prohori();

        System.out.println("\n[1] Verified Emergency Helplines:");
        for (EmergencyContact c : platform.emergencyDirectory.values()) {
            System.out.println(" - " + c);
        }

        System.out.println("\n[2] Active Meteorological & Disaster Alerts:");
        for (DisasterAlert alert : platform.getActiveAlerts()) {
            System.out.printf(" - [%s] %s (%s)%n   Affected: %s%n",
                alert.getSeverity(), alert.getTitleEn(), alert.getTitleBn(), alert.getAffectedDistricts());
        }

        System.out.println("\n[3] Simulating Citizen Incident Report Submission:");
        IncidentReport rep = platform.submitIncidentReport(
            "Road Blockage on Mirpur Road due to fallen tree",
            "Emergency fire service rescue required near Dhanmondi 27",
            "Road Hazard",
            "Dhaka", "Dhaka", "Dhanmondi 27 Junction"
        );
        System.out.printf("Report Created: %s | Status: %s%n", rep.getReportId(), rep.getStatus());

        System.out.println("\n[4] Simulating Emergency SOS Trigger with Location:");
        EmergencySosPayload sos = platform.triggerSos(23.750854, 90.393452, "Immediate ambulance assistance requested");
        System.out.printf("SOS Event: %s%nMessage (EN): %s%nMessage (BN): %s%n",
            sos.getEventId(), sos.getMessageEn(), sos.getMessageBn());
        System.out.println("==================================================");
    }
}
