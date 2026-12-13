import type { Identity } from './political.ts'
export const guides: Record<number, string> = {
  490: 'congo-democratic-republic',
  434: 'benin',
  775: 'burma',
  696: 'united-arab-emirates',
  510: 'tanzania',
  365: 'russia',
  640: 'turkey',
  255: 'germany',
  452: 'ghana',
  630: 'iran',
  780: 'sri-lanka',
  800: 'thailand',
}
export function nameOf(r: Identity, y: number) {
  switch (r.gwcode) {
    case 710:
      return y <= 1900
        ? 'Qing dynasty'
        : y >= 1960
          ? 'People’s Republic of China'
          : r.country_name
    case 365:
      return y < 1918 ? 'Russian Empire' : y < 1992 ? 'Soviet Union' : 'Russia'
    case 640:
      return y < 1923 ? 'Ottoman Empire' : 'Turkey'
    case 255:
      return y < 1919 ? 'German Empire' : 'Germany'
    case 452:
      return y < 1957 ? 'Gold Coast' : 'Ghana'
    case 780:
      return y < 1972 ? 'Ceylon' : 'Sri Lanka'
    case 800:
      return y <= 1939 ? 'Siam' : 'Thailand'
    case 630:
      return y < 1935 ? 'Persia' : 'Iran'
    case 325:
      return 'Italy'
    case 775:
      return y < 1989 ? 'Burma' : 'Myanmar'
    case 490:
      return y < 1908
        ? 'Congo Free State'
        : y <= 1960
          ? 'Belgian Congo'
          : y < 1997
            ? 'Zaire'
            : 'Democratic Republic of the Congo'
    case 434:
      return y <= 1975 ? 'Dahomey' : 'Benin'
    case 696:
      return y < 1971 ? 'Trucial States' : 'United Arab Emirates'
    case 439:
      return y < 1985 ? 'Upper Volta' : 'Burkina Faso'
    case 510:
      return y < 1918
        ? 'German East Africa'
        : y < 1965
          ? 'Tanganyika'
          : 'Tanzania'
    case 572:
      return y < 2019 ? 'Swaziland' : 'Eswatini'
    default:
      return r.country_name
  }
}
