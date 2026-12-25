/**
 * The year of the next 1 January, New York time: the day another year of works enters the public
 * domain in the United States. The one date a countdown on this site can honestly count to.
 */
export const publicDomainYear = (now: Date = new Date()): number =>
  Number(
    new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "America/New_York" }).format(now),
  ) + 1;
