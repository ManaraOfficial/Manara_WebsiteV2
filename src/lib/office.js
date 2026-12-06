// Office location (shared with MRDS – Manaslu Rural Development Society Nepal,
// Baniyatar, Tokha, Kathmandu 44600). Used by the Contact page map and the footer address.
const LAT = 27.754346
const LNG = 85.3193354

export const OFFICE_MAP_URL =
  'https://www.google.com/maps/place/MRDS+MANASLU+RURAL+DEVELOPMENT+SOCIETY+NEPAL/@27.754346,85.3193354,17z/data=!4m6!3m5!1s0x39eb1fdaf5dcb1ab:0x10ba09738fe3132b!8m2!3d27.754346!4d85.3193354!16s%2Fg%2F11jzdgw7b7'

// Opens Google Maps with a route from the visitor's location to the office.
export const OFFICE_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${LAT},${LNG}`

// Official Google Maps embed (Share → Embed a map) for the MRDS place, so the
// map shows the office's name and a Directions button.
export const OFFICE_MAP_EMBED =
  'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3530.798967476507!2d85.3193354!3d27.754346!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39eb1fdaf5dcb1ab%3A0x10ba09738fe3132b!2sMRDS%20MANASLU%20RURAL%20DEVELOPMENT%20SOCIETY%20NEPAL!5e0!3m2!1sen!2snp!4v1796562849631!5m2!1sen!2snp'
