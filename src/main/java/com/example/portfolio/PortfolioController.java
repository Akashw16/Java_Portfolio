package com.example.portfolio;

import java.util.List;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PortfolioController {
    public record SkillGroup(String name, List<String> skills) {}
    public record ToolGroup(String name, List<String> tools) {}
    public record Experience(String role, String company, String dates, String project, List<String> highlights) {}
    public record CaseStudy(String title, String category, String severity, String description,
                            String impact, String remediation, String status) {}

    @GetMapping("/")
    public String home(Model model) {
        model.addAttribute("name", "Akash Wani");
        model.addAttribute("skillGroups", List.of(
            new SkillGroup("Application & API Security", List.of("Web and API VAPT", "OWASP Top 10", "Black, grey, and white box testing", "Authentication and authorization", "JWT, MFA, RBAC", "IDOR / BOLA", "Secure SDLC")),
            new SkillGroup("Mobile Application Security", List.of("Android and iOS assessments", "Certificate pinning assessment", "Android root-detection assessment", "Manifest and exported component review", "iOS ATS configuration review")),
            new SkillGroup("Identity & Access Security", List.of("IAM / PAM / IGA / MIM", "RBAC and Active Directory", "Digital vault workflows", "Machine identity", "ADCS and certificate management")),
            new SkillGroup("Network & Code Security", List.of("Network penetration testing", "Vulnerability assessment", "Port and service scanning", "SAST with SonarQube", "Java secure code review", "Finding reports and retesting"))
        ));
        model.addAttribute("toolGroups", List.of(
            new ToolGroup("Web & API", List.of("Burp Suite Professional", "OWASP ZAP", "Postman", "SQLMap")),
            new ToolGroup("Network", List.of("Nmap", "Wireshark", "Nessus")),
            new ToolGroup("Mobile", List.of("MobSF", "Frida", "ADB", "APKTool", "Genymotion")),
            new ToolGroup("SAST", List.of("SonarQube")),
            new ToolGroup("Programming", List.of("Java", "Basic Python", "Bash")),
            new ToolGroup("Identity security", List.of("IAM", "PAM", "IGA", "MIM", "RBAC", "Active Directory", "ADCS"))
        ));
        model.addAttribute("experiences", List.of(
            new Experience("Security Engineer", "Assimilate Technologies Pvt. Ltd.", "January 2026 – Present", "Enterprise IAM/PAM Project", List.of(
                "Test security across IAM, PAM, IGA, MIM, RBAC, Active Directory, vault, and certificate workflows.",
                "Assess authentication, MFA, JWT validation, authorization, tenant isolation, secrets, and mobile MFA applications.",
                "Support more than 10 offline deployment test cycles; document findings, recommend fixes, and retest remediation."
            )),
            new Experience("Security Engineer", "Brain Vision Technology", "November 2023 – January 2026", "Banking, Finance & HRMS", List.of(
                "Performed black-box, grey-box, and white-box testing across 10+ web, API, Android, and iOS applications.",
                "Tested SQL injection, XSS, IDOR, BOLA, SSRF, authentication, mobile controls, and network exposure.",
                "Used SonarQube for SAST and reviewed Java code; prepared 10+ VAPT reports and retested fixes with developers."
            ))
        ));
        model.addAttribute("cases", List.of(
            new CaseStudy("JWT Signature Validation Weakness", "Authentication", "Critical", "In an Enterprise IAM/PAM Project assessment, token validation weaknesses included signature verification, algorithm handling, and expiration checks.", "Weak validation can allow an attacker to impersonate users or retain access beyond the intended token lifetime.", "Enforce an explicit algorithm allowlist, verify signatures and claims on every request, reject expired tokens, and test negative token cases.", "Company-derived draft · authorization required before public disclosure"),
            new CaseStudy("MFA Enforcement Gap", "Authentication", "Critical", "A protected API accepted a session token before the multi-factor authentication flow had completed.", "A user who has only passed the first authentication step may reach functionality intended to require MFA.", "Track authentication assurance server-side and deny protected access until MFA completion is verified for the session.", "Company-derived draft · authorization required before public disclosure"),
            new CaseStudy("Role Enforcement and Privilege Escalation", "Authorization", "Critical", "Assessment identified weaknesses in role enforcement that could expose administrative data or permit role manipulation.", "Insufficient server-side authorization can let a lower-privileged account perform administrative actions.", "Authorize every operation on the server using trusted identity and role data; apply least privilege and test role boundaries.", "Company-derived draft · authorization required before public disclosure"),
            new CaseStudy("Cross-Tenant Object Access", "Authorization", "Critical", "Object-level authorization weaknesses exposed data belonging to other users or tenants in an Enterprise IAM/PAM Project assessment.", "Cross-tenant access can breach confidentiality and undermine tenant isolation.", "Derive tenant scope from the authenticated principal, enforce ownership checks on every object, and test cross-tenant denial paths.", "Company-derived draft · authorization required before public disclosure"),
            new CaseStudy("Credential and Secret Exposure", "Secrets", "Severity not stated", "Assessment identified API credentials, AWS key information, and hardcoded session tokens in source or configuration material.", "Exposed secrets can enable unauthorized access and persist as a risk if copied into other systems.", "Revoke and rotate exposed credentials, move secrets to managed storage, restrict access, and scan repositories and build artifacts.", "Company-derived draft · authorization required before public disclosure"),
            new CaseStudy("Android Exported Activity Exposure", "Mobile", "Medium", "An exported activity exposure was identified during assessment of the Android MFA application.", "An externally reachable component without suitable controls may expose sensitive application behavior.", "Set components non-exported by default and require explicit permission and input validation for any component that must be exported.", "Company-derived draft · authorization required before public disclosure"),
            new CaseStudy("iOS App Transport Security Configuration", "Mobile", "Medium", "An App Transport Security configuration weakness was identified during review of the iOS MFA application.", "Weak transport configuration can reduce protection for data exchanged with application services.", "Use secure transport defaults, avoid broad exceptions, and verify certificate and TLS behavior in release builds.", "Company-derived draft · authorization required before public disclosure"),
            new CaseStudy("Certificate Pinning Assessment", "Mobile", "Assessment activity", "TLS interception and certificate pinning controls were assessed in the mobile MFA applications.", "This describes assessment scope and does not claim a successful bypass as a confirmed finding.", "Document observed controls and evidence; ensure certificate validation is correctly implemented and retest in release builds.", "Assessment activity only · no confirmed bypass claimed"),
            new CaseStudy("Android Root-Detection Assessment", "Mobile", "Assessment activity", "Android root-detection controls were assessed in the mobile MFA application.", "This describes assessment scope and does not claim a successful bypass as a confirmed finding.", "Treat device-state checks as a risk signal, apply server-side controls to sensitive operations, and validate behavior across supported devices.", "Assessment activity only · no confirmed bypass claimed"),
            new CaseStudy("iOS Local Networking Configuration", "Mobile", "Low–Medium", "The iOS local networking configuration was reviewed for production hardening.", "Unnecessary local network access can increase exposure to nearby or untrusted networks.", "Disable local networking exceptions that are not required in production and verify the final release configuration.", "Company-derived draft · authorization required before public disclosure"),
            new CaseStudy("Web and API Assessment Findings", "Web / API", "Severity varies", "Across professional assessments, testing covered SQL injection, stored and reflected XSS, IDOR, BOLA, SSRF, password reset poisoning, open redirects, file upload, OTP logic, missing API authentication, CORS, and session management.", "Impact depends on the affected feature and data; findings can threaten confidentiality, integrity, or account security.", "Validate inputs, enforce object and function authorization, secure authentication and session flows, constrain outbound requests, and apply risk-based retesting.", "Generalized experience · no client, endpoint, PoC, or CVSS disclosed"),
            new CaseStudy("Mobile Security Control Assessments", "Mobile", "Assessment activity", "Mobile work included TLS interception and certificate pinning assessment, Android root-detection assessment, and review of iOS local networking configuration.", "These activities assess resilience and release configuration; they are not presented as confirmed bypass findings here.", "Document observed controls and evidence, distinguish test coverage from validated findings, and harden production configuration based on results.", "Assessment scope only · bypasses not claimed as confirmed findings")
        ));
        model.addAttribute("methodology", List.of("Scope & authorization", "Reconnaissance", "Authentication", "Authorization", "Input handling", "Validate safely", "Assess risk", "Report clearly", "Remediate", "Retest"));
        return "index";
    }
}
