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

- Keep land calculations in a shared browser-safe data module; derive activation metrics only from supplied, dated source records. Do not generate baseline histories or impact figures.
- Keep PHL risk, officer verification, harvest-window and policy calculations in shared data modules. Do not bundle synthetic records or simulated national metrics in user-facing views.
- Keep the compliance schema and crop-specific formal matching gate in a browser-safe module; any future match decision must use connected, verified lab records so pending or failed tests cannot display as permitted matches.
- Keep calculation contracts reusable, but do not seed partner CPI scenarios, officer activity, lab results, or farmer-impact claims. Show unavailable states until verified sources are connected.
