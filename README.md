
# Security Engineer Portfolio

A single-page portfolio for Akash Wani, built with Java 17, Spring Boot, and Thymeleaf.

## Run locally

Requires JDK 17+ and Maven. From this directory run:

```powershell
mvn spring-boot:run
```

Then visit http://localhost:8080.

## Personalize

The homepage content is supplied by `PortfolioController.java`; the layout is in `src/main/resources/templates/index.html`, with styles and interactions in `src/main/resources/static/`. Update those files when changing resume details or contact links.

The case studies are anonymized drafts derived from professional experience. Company-derived findings are marked for authorization review before public disclosure. They omit CVSS scores, client/product identifiers, endpoints, and exploit steps. Mobile pinning and root-detection entries are described as assessment activities, not confirmed bypass vulnerabilities. Severity appears only where the supplied resume or prompt gave a level.

The contact form opens a prefilled email draft in the visitor's email application. It does not transmit or store messages on the server. The CEH badge in the hero is a stylized web treatment; the uploaded badge image can be used as the visual asset if preferred.

# Java_Portfolio

