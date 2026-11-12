# Project memory

## Product intent & audience

- Student academic app; signed-in users access only their own academic data.
- Currently 6 student profiles exist in the app's data/database.
- No administration user or admin role is implemented yet.

## Brand personality & voice

- Tone is informative and direct when answering product/capability questions.

## Visual design & UX direction

- No specific UI details inferred this turn beyond stack conventions (Vite + React, Tailwind, Lucide icons, `@/` alias).

## Decisions, constraints & rationale

- All signed-in accounts share the same student profile structure; no role differentiation exists.
- Admin features (admin dashboard, secure admin permissions) are not included and would need to be built separately if requested.
- Stack: Vite + React, JSX, Tailwind CSS, Lucide React icons, `@/` path alias → `src/`; avoid extra UI packages unless necessary.

## Open questions & assumptions

- Whether the user wants to add an admin role/dashboard is unresolved; currently only noted as not implemented.
- Authentication and data layer implementation details are not yet known.