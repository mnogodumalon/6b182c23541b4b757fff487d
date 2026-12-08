// Generated from the plan — the page „veranstaltung-anmelden“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { DesignedDisplay } from '@/components/public/DesignedDisplay';
import { PAGE_BLOCKS } from '@/config/designs';
import { useVeranstaltungAnmeldenPage } from '@/lib/journey/pages/VeranstaltungAnmelden';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry, display: DesignedDisplay } as unknown as BlockDrawers;

export default function VeranstaltungAnmelden() {
  return <DesignedPage slug="veranstaltung-anmelden" blocks={PAGE_BLOCKS['veranstaltung-anmelden']} page={useVeranstaltungAnmeldenPage()} draw={DRAW} />;
}
