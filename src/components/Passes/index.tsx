import { useMemo } from "react";

import Loader from "@/components/Reused/Loader";
import { MEMBERSHIP_TIERS } from "@/config/membershipTiers";
import { site } from "@/config/site";
import { useUserQuery } from "@/context/useUserQuery";
import { useAllPrograms } from "@/hooks/useAllPrograms";
import { filmsWithin, isSubset } from "@/utilities/catalogueTree";

import styles from "./index.module.css";
import PassTicket, { type TicketStatus } from "./PassTicket";
import VerifyEmail from "./VerifyEmail";
import WhatOpens from "./WhatOpens";

/** The box office: four passes, what each one opens, and what happens when it runs out. */
const Passes = () => {
  const { allPrograms } = useAllPrograms();
  const { user } = useUserQuery();

  const passes = useMemo(
    () =>
      allPrograms
        ? MEMBERSHIP_TIERS.flatMap((tier) => {
            const program = allPrograms[tier.id];
            return program ? [{ tier, program, films: filmsWithin(tier.id, allPrograms) }] : [];
          })
        : [],
    [allPrograms],
  );

  if (!allPrograms) return <Loader />;

  const held = passes.filter(({ tier }) => user?.programs?.[tier.id]?.isMembership);
  const statusOf = ({ tier, films }: (typeof passes)[number]): TicketStatus => {
    const grant = user?.programs?.[tier.id];
    if (grant?.isMembership) return { state: "held", until: grant.expiryDate };
    const wider = held.find((pass) => isSubset(films, pass.films));
    return wider ? { state: "included", by: wider.tier.name } : { state: "none" };
  };

  return (
    <div className={styles.page}>
      <title>{`Passes | ${site.name}`}</title>
      <meta
        name="description"
        content="Four passes to an openly licensed film library, what each one opens, and what stays yours when it ends."
      />
      <header className={styles.intro}>
        <h1>Four passes, nothing to pay</h1>
        <p>
          The passes are props: there is no checkout and nobody will ask for a card. They are here
          because a library is only as good as its rules, and these are the rules at work. Guests
          are handed the Festival Pass at the door.
        </p>
      </header>
      <VerifyEmail />
      <ul className={styles.tickets}>
        {passes.map((pass) => (
          <PassTicket
            key={pass.tier.id}
            tier={pass.tier}
            program={pass.program}
            films={pass.films}
            catalogue={allPrograms}
            status={statusOf(pass)}
          />
        ))}
      </ul>
      <WhatOpens passes={passes} catalogue={allPrograms} />
      <section className={styles.rules} aria-labelledby="when-it-ends">
        <h2 id="when-it-ends">When a pass runs out</h2>
        <dl>
          <div>
            <dt>Most films leave with it</dt>
            <dd>
              Whatever a pass opened closes the same day, through every director and series in
              between.
            </dd>
          </div>
          <div>
            <dt>Some are yours to keep</dt>
            <dd>
              Sintel comes through Colin Levy marked as a keeper. It stays after the pass has gone.
            </dd>
          </div>
          <div>
            <dt>Some have a date of their own</dt>
            <dd>
              A season closes on one day for everybody, and the Sardinian films are on loan and
              leave early.
            </dd>
          </div>
          <div>
            <dt>Late arrivals are not included</dt>
            <dd>A film added after your ticket ended does not open with the old ticket.</dd>
          </div>
          <div>
            <dt>A premiere needs a seat</dt>
            <dd>
              Sprite Fright stays shut, pass or no pass, until your seat is confirmed. The guest has
              one.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
};

export default Passes;
