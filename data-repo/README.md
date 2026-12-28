# movara-data

Privé. Hier bewaart de app Movara je gegevens.

- `data/movara.json`: alles wat je vastlegt. De app schrijft dit bestand.
- `fotos/`: voortgangsfoto's.
- `inbox/garmin.json`: wat deze repo bij Garmin ophaalt, als je bij Settings, Secrets and variables, Actions een `GARMIN_PERSONAL_API_KEY` hebt gezet. Eerste keer een langere periode ophalen: Actions, Garmin ophalen, Run workflow.
- `inbox/commit.json`: je trainingen uit COMMIT, als je daar ook `COMMIT_EMAIL` en `COMMIT_PASSWORD` hebt gezet. Eerste keer: Actions, COMMIT ophalen, Run workflow. Ouder dan een jaar ophalen kan met een hoger aantal dagen.
- `ophalen/verzoek.json`: hiermee vraagt de app bij het openen om nieuwe gegevens. Daarnaast haalt de workflow Ophalen overdag om de twee uur op.

Zet deze repo nooit op openbaar.
