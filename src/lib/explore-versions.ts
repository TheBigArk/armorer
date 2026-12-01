// The dates shown are identifiers for the source editions used by this site,
// not claims about the first publication of each complete text.
export const versions = [
  { id: 'gnv', code: 'GNV', name: 'Geneva Bible', year: 1599, base: '/gnv/' },
  { id: 'kjv', code: 'KJV', name: 'King James Version', year: 1769, base: '/' },
  { id: 'wbt', code: 'WBT', name: "Webster's Bible", year: 1833, base: '/wbt/' },
  { id: 'rv', code: 'RV', name: 'English Revised Version', year: 1885, base: '/rv/' },
  { id: 'dby', code: 'DBY', name: 'Darby Bible', year: 1890, base: '/dby/' },
  { id: 'ylt', code: 'YLT', name: "Young's Literal Translation", year: 1898, base: '/ylt/' },
  { id: 'drb', code: 'DRB', name: 'Douay–Rheims Bible', year: 1899, base: '/drb/' },
  { id: 'asv', code: 'ASV', name: 'American Standard Version', year: 1901, base: '/asv/' },
  { id: 'web', code: 'WEB', name: 'World English Bible', year: 2020, base: '/web/' },
  { id: 'bsb', code: 'BSB', name: 'Berean Standard Bible', year: 2023, base: '/bsb/' }
] as const;
