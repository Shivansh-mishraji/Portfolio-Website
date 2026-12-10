# Futuristic Portfolio Preview

A responsive, interactive portfolio redesign for Shivansh Mishra. This preview is intentionally isolated from the existing root site while it is reviewed.

## Preview

When the Vercel branch deployment is ready, open:

`/redesign-preview/`

## Content and project sources

The showcase is based on the portfolio repository and the public repositories currently accessible on the connected GitHub account. It includes the AI-Powered Resume Analyzer, INFINITY · The Transmigrator, Nyaya Mitra (clearly labelled in development), Contact Forge, and other experiments. INFINITY is described as an in-development project, not as a finished commercial release.

## Interaction and accessibility

- Responsive desktop and mobile navigation.
- CSS-based 3D portrait interaction for pointer devices.
- Reduced-motion preference support.
- Scroll progress, back-to-top control, and keyboard skip link.
- Contact form with delivery status and a direct-email fallback.

## Local preview

From the repository root:

```bash
npm install
npm run dev
```

Then open `/redesign-preview/` in the Vite development server.

## Deployment and safety

The preview is mirrored under `public/redesign-preview/` so Vite/Vercel can serve it as a static route. All redesign work remains on `feat/futuristic-portfolio-redesign`; the original `main` branch and production root page are not changed. Confirm the branch deployment and test the contact form in a real browser before considering a production switch.
