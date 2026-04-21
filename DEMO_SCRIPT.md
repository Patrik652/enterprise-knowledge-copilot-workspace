# Demo Script

## 60-sekundová verzia

1. Otvorím `Login` a prihlásim sa ako `Employee`.
2. Vo `Workspace` spustím otázku o služobnej ceste do zahraničia.
3. Ukážem, že odpoveď je grounded, má citácie a každá citácia otvára konkrétny zdroj.
4. Z odpovede otvorím akciu `Vytvoriť žiadosť o služobnú cestu`.
5. Odošlem formulár a ukážem request ID.
6. V `Settings` prepnem rolu na `Admin`.
7. V `Sources` ukážem `Re-ingest source` a v `Insights` knowledge gaps.

## 2-3 minútová verzia

1. Začnem na `Login` a poviem, že ide o lokálne MVP interného knowledge copilota bez externých API kľúčov.
2. Prihlásim sa ako `Employee` a otvorím `Workspace`.
3. Kliknem na sample question `Aký je proces služobnej cesty do zahraničia?`.
4. Ukážem, že odpoveď nie je generický chat, ale skladá sa z top 3 interných zdrojov.
5. Kliknem na prvú citáciu a ukážem ownera, department, validitu a source type.
6. Otvorím workflow akciu `Vytvoriť žiadosť o služobnú cestu`.
7. Doplňím formulár, odošlem ho a ukážem mock request ID.
8. Prejdem do `History` a ukážem, že sa uložilo nové vlákno, systémová správa aj travel request.
9. V `Settings` prepnem session na `Admin`.
10. Otvorím `Sources`, ukážem stale zdroj `benefits-overview-2026` a spustím `Re-ingest source`.
11. Otvorím `Insights` a ukážem KPI, unanswered otázky a demo eval.
12. Na záver zhrniem, že demo spája grounded knowledge assistance, workflow action a admin governance v jednom čistom toku.
