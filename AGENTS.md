# JOOGLE Contributor Notes

- Frontend lives in `web/`
- Backend lives in `server/`
- Use conventional commits and keep commits atomic

## Typescript

- Keep the clicker minimal and fast
- prefer arrow functions, FP, options objects over long positional arguments
- Never use round borders or transition animation
- Use minimal semantic HTML with custom black-and-white svg icon
- Site UI must be extremely terse with ZERO description
- Run `vp check`, `vp test run`, `vp run build`, `pnpm test:e2e` (in `web/`), and `cargo test` before finishing
