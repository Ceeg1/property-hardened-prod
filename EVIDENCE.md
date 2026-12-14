# Production Hardening & Resilience Evidence

## Chaos & Resilience Drill Log

### Drill 1: Database Disconnect & Self-Healing Test
- **Action:** Stopped `db` container (`docker compose -f docker-compose.prod.yml stop db`) while application was active.
- **Observation:** Frontend caught the HTTP 500 error cleanly without crashing to a blank screen, displaying the `role="alert"` (`aria-live="assertive"`) banner ("Service Temporarily Unavailable") and keyboard-focusable `Retry Connection` button.
- **Recovery:** Restarted `db` (`docker compose -f docker-compose.prod.yml start db`), waited 5 seconds, tabbed to `Retry Connection`, and pressed `Enter`. The alert cleared and property listings re-populated immediately.
- **Result:** PASS

### Drill 2: Malformed Media & Upstream API Resilience
- **Action:** Verified `PropertyImage` fallback handler (`onError` / missing URL) renders the inline SVG `"Property Photo Unavailable"` placeholder while preserving card layout and `alt` attributes; verified `POST /api/admin/trigger-sync` handles requests gracefully without crashing the API container.
- **Result:** PASS

### Drill 3: Blindfolded Keyboard & Screen Reader Defense (macOS VoiceOver)
| Task | What to Do | Expected Announcement / Behavior | Pass / Fail |
| :--- | :--- | :--- | :--- |
| 1. Landmark Navigation | Navigate through page structure (`Ctrl + Option + Right Arrow`) | Announces main landmark, level-1 heading, and property/sponsor sections | PASS |
| 2. Filter / Action Controls | Tab through interactive buttons and links | Announces accessible button/link labels clearly without unlabeled controls | PASS |
| 3. Sponsor Identification | Step into the sponsor listing section | Clearly announces `"Sponsored:"` before sponsor details | PASS |
| 4. Property Card Facts | Step through property listing items | Reads image alt text, property title, city, bedrooms, and monthly rent cleanly without raw HTML | PASS |
| 5. Keyboard Activation | Focus interactive button (`Check connection again` / `Retry Connection`) and press `Space` or `Enter` | Triggers connection check / recovery via keyboard alone | PASS |
