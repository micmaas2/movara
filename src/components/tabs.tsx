import { SectionTabs } from "./client";
import { PageHeader } from "./ui";

export const CoachTabs = () => <SectionTabs tabs={[{ href: "/coach", label: "Inzichten" }, { href: "/coach/chat", label: "Vragen" }, { href: "/coach/adviezen", label: "Adviezen" }]} />;
/** Titel, weg terug en tabjes, op elke pagina van Instellingen hetzelfde. */
export const SettingsTabs = () => <><PageHeader back={{ href: "/", label: "Home" }} title="Instellingen" /><SectionTabs tabs={[{ href: "/instellingen", label: "Profiel" }, { href: "/instellingen/voeding", label: "Voeding" }, { href: "/instellingen/integraties", label: "Koppelingen" }, { href: "/instellingen/gegevens", label: "Gegevens" }]} /></>;
