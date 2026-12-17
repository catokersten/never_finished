// ─────────────────────────────────────────────────────────────
//  THE ARCHIVE — one line per edition.
//  The overview page is generated entirely from this list.
//
//  TO ADD A NEW WEEK:
//    1. create data/routes/route-08.js (copy route-07.js as a start)
//    2. create the folder edition-08/ with its own index.html
//    3. add one import and one entry below
//  Nothing else changes. Old editions never read this file.
// ─────────────────────────────────────────────────────────────

import route01 from './routes/route-01.js';
import route02 from './routes/route-02.js';
import route03 from './routes/route-03.js';
import route04 from './routes/route-04.js';
import route05 from './routes/route-05.js';
import route06 from './routes/route-06.js';
import route07 from './routes/route-07.js';

export const EDITIONS = [
  {
    number: 1,
    path: 'edition-01/',
    focus: 'Text only, exactly one screen',
    property: 'typography · screen space',
    route: route01,
  },
  {
    number: 2,
    path: 'edition-02/',
    focus: 'Photographs determine the layout',
    property: 'images · composition',
    route: route02,
  },
  {
    number: 3,
    path: 'edition-03/',
    focus: 'Mobile and desktop, two readings',
    property: 'responsive design',
    route: route03,
  },
  {
    number: 4,
    path: 'edition-04/',
    focus: 'The click must mean something',
    property: 'interaction · sound',
    route: route04,
  },
  {
    number: 5,
    path: 'edition-05/',
    focus: 'The page is one day',
    property: 'scrolling · time',
    route: route05,
  },
  {
    number: 6,
    path: 'edition-06/',
    focus: 'The page is a map',
    property: 'geography · layout',
    route: route06,
  },
  {
    number: 7,
    path: 'edition-07/',
    focus: 'Time changes the page',
    property: 'local time · chance',
    route: route07,
  },
];
