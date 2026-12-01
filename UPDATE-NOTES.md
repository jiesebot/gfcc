# December 2026 update

- The supplied public calendar ID is configured; Google Calendar supplies the live agenda and month embeds. The calendar must be public. No private API key is needed.
- Two added issue sections: voting accessibility and community building. Specific proposals are drafts for review. The earlier policy sections are preserved.
- Civics arcade: independent educational page, with neutral questions, three games, no accounts or persistent data. It uses original canvas illustrations and works on a static host. The basketball and runner have untimed question modes. Official sources are linked on the page.
- The previously discussed owner-occupied property-tax exemption is not added as a commitment; it was an exploratory proposal and would need further review.
- Deploy the entire archive to the GitHub Pages publishing directory. Keep `.nojekyll` and all relative paths. The existing candidate bio, contact and endorsement confirmation settings remain as they were.
- The actual live calendar's public visibility must be checked in a signed-out browser after deployment.

## Verification
Local file links and JavaScript syntax checked. Browser DOM tests with inlined local CSS and scripts covered 320–1440px widths, the calendar URL configuration, both practice quizzes, runner controls and budget validation. Local HTTP navigation was blocked by the test environment, so live GitHub and Google iframe rendering were not verified.
