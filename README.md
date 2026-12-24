# QuantumGuard Bridge website

Source of https://quantumguardbridge.com: product pages and the 8-dimension PQC readiness self-assessment.

```bash
cd web
npm ci
npm test
npm run dev
```

Publish with **Actions > Deploy site to GitHub Pages > Run workflow**.

The assessment runs in the visitor's browser. Online scans and ordering need a separate service; set the repository
variable `VITE_API_BASE` to its address. Without it, those pages offer email instead.
