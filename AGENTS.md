<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep land calculations and illustrative pilot records in a shared browser-safe data module; all land views derive metrics from it to avoid inconsistent impact figures.
- PHL risk, officer verification, harvest-window and policy metrics live in src/data/phl.ts; views derive from it so figures stay consistent.
- Keep illustrative lab results and the crop-specific formal matching gate in a browser-safe compliance module; matching, assessment and partner views must derive from the same records so pending or failed tests cannot display as permitted matches.
- Keep partner CPI scenarios and officer activity derived from shared policy data; simulated national trends must not be treated as measured farmer impact.
