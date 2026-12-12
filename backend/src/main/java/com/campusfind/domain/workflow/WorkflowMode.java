package com.campusfind.domain.workflow;

public enum WorkflowMode {
    SECURITY_MANAGED(
            "Mode 1 – Security-Managed",
            "Security Officers verify item handovers, review ownership claims and confirm physical collection through CampusFind."
    ),
    STUDENT_REPORTED_SECURITY_COLLECTION(
            "Mode 2 – Student-Reported, Security-Office Collection",
            "Students report found items and confirm physical handover. Owners submit claims and confirm collection. The University Security Team handles physical verification and collection independently, without using the CampusFind website."
    );

    private final String title;
    private final String description;

    WorkflowMode(String title, String description) {
        this.title = title;
        this.description = description;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }
}
