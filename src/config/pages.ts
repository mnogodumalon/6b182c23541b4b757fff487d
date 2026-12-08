/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "programmuebersicht": {
    "slug": "programmuebersicht",
    "shape": "list",
    "frame": {
      "link": {
        "name": "veranstaltung",
        "entity": "veranstaltungen",
        "labelField": "titel"
      }
    },
    "sources": [
      {
        "role": "directory",
        "entity": "veranstaltungen",
        "columns": [
          "titel",
          "sparte",
          "datum",
          "veranstalter",
          "beschreibung"
        ],
        "title": "titel",
        "filterable": [],
        "searchable": [],
        "geo": null,
        "linked": true
      },
      {
        "role": "display",
        "entity": "programmpunkte",
        "columns": [
          "veranstaltung",
          "beginn",
          "titel",
          "spielort",
          "beschreibung"
        ],
        "title": "titel",
        "sort": "beginn",
        "refs": {
          "veranstaltung": {
            "entity": "veranstaltungen",
            "title": "titel"
          },
          "spielort": {
            "entity": "spielorte",
            "title": "bezeichnung"
          }
        },
        "per": "veranstaltung"
      },
      {
        "role": "display",
        "entity": "spielorte",
        "columns": [
          "bezeichnung",
          "strasse",
          "hausnummer",
          "postleitzahl",
          "stadt",
          "beschreibung"
        ],
        "title": "bezeichnung",
        "sort": null
      }
    ],
    "creates": [],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {
      "programmpunkte": [
        "veranstaltung"
      ]
    }
  },
  "veranstaltung-anmelden": {
    "slug": "veranstaltung-anmelden",
    "shape": "entry",
    "frame": {
      "link": {
        "name": "veranstaltung",
        "entity": "veranstaltungen",
        "labelField": "titel"
      }
    },
    "sources": [
      {
        "role": "subject",
        "entity": "veranstaltungen",
        "parentRef": null,
        "mode": "all",
        "conditions": [],
        "maxRecords": null,
        "title": "titel",
        "body": [
          "sparte",
          "datum",
          "veranstalter",
          "beschreibung",
          "maximale_plaetze"
        ],
        "scopedByDoor": false,
        "self": true
      },
      {
        "role": "display",
        "entity": "programmpunkte",
        "columns": [
          "beginn",
          "titel",
          "beschreibung"
        ],
        "title": "titel",
        "sort": "beginn",
        "per": "veranstaltung"
      }
    ],
    "creates": [
      {
        "role": "main",
        "entity": "anmeldungen",
        "fields": [
          {
            "key": "vorname",
            "required": true
          },
          {
            "key": "nachname",
            "required": true
          },
          {
            "key": "email",
            "required": true
          },
          {
            "key": "anzahl_personen",
            "required": true
          },
          {
            "key": "bemerkung",
            "required": false
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": {
          "field": "veranstaltung",
          "preset": true
        },
        "shownRef": "veranstaltung"
      }
    ],
    "selections": [
      {
        "kind": "one",
        "field": "veranstaltung",
        "source": "veranstaltungen"
      }
    ],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {
      "veranstaltungen": [
        "maximale_plaetze"
      ],
      "programmpunkte": [
        "veranstaltung"
      ]
    },
    "choices": [
      {
        "id": "anmeldung-plaetze",
        "on": {
          "part": "main",
          "field": "veranstaltung"
        },
        "source": {
          "kind": "shown"
        },
        "taken": {
          "entity": "anmeldungen",
          "per": "veranstaltung",
          "keys": [],
          "free": null,
          "skip": null
        },
        "max": {
          "each": null,
          "stock": {
            "field": "maximale_plaetze",
            "mode": "count",
            "quantity": "anzahl_personen",
            "waitlist": null
          },
          "perSend": null
        }
      }
    ]
  }
};
