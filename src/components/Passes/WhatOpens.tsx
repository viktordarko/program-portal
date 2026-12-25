import type { MembershipConfig } from "@/config/membershipTiers";
import type { Program } from "@/interfaces";
import { filmsWithin } from "@/utilities/catalogueTree";
import { cssVars } from "@/utilities/cssVars";

import styles from "./WhatOpens.module.css";

interface WhatOpensProps {
  passes: readonly { tier: MembershipConfig; films: ReadonlySet<string> }[];
  catalogue: Record<string, Program>;
}

const share = (opened: number, all: number): string => {
  if (opened === 0) return "None";
  return opened === all ? `All ${all}` : `${opened} of ${all}`;
};

/** Every director and season against every pass, counted from the catalogue itself. */
const WhatOpens = ({ passes, catalogue }: WhatOpensProps) => {
  const rows = Object.values(catalogue).filter(
    ({ collection }) => collection === "director" || collection === "season",
  );

  return (
    <section aria-labelledby="what-opens">
      <h2 id="what-opens">Who opens what</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">
              <span className={styles.corner}>Films in</span>
            </th>
            {passes.map(({ tier }) => (
              <th key={tier.id} scope="col">
                <span
                  className={styles.pass}
                  style={cssVars({ "--stock": tier.color, "--color-text": tier.ink })}
                >
                  {tier.name.replace(/ Pass$/u, "")}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ _id, name }) => {
            const all = filmsWithin(_id, catalogue);
            return (
              <tr key={_id}>
                <th scope="row">{name}</th>
                {passes.map(({ tier, films }) => {
                  const opened = [...all].filter((id) => films.has(id)).length;
                  return (
                    <td key={tier.id} className={opened === 0 ? styles.none : undefined}>
                      {share(opened, all.size)}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={styles.note}>
        Two dimensions has a ticket of its own. The guest&apos;s has ended, so you can see what an
        old one leaves behind.
      </p>
    </section>
  );
};

export default WhatOpens;
