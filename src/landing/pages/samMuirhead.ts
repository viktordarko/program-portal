import { DIRECTORS } from "@/catalogue/directors";

import { copy, page, programme, row, split, statement, ticker } from "../kit";

const SCARF = { ground: "#b82c22", ink: "#ffffff" };
const MINT = { ground: "#cfe6d6", ink: "#112b1e" };

export default page({
  slug: "sam-muirhead",
  name: "Sam Muirhead",
  description:
    "In 2012 Sam Muirhead set out to spend a year using only open source products, and filmed the people who make them.",
  banner: "muirhead-printer",
  palette: DIRECTORS["sam-muirhead"].palette,
  parts: [
    split({
      kicker: "Filmmaker",
      lines: ["Sam", "Muirhead"],
      intro:
        "A New Zealander in Berlin who set out in 2012 to spend a year using only open source products, and to film the people who make them.",
      picture: "muirhead-printer",
      // Two people stand behind the machine. A narrow window has room for one of them.
      keep: "calc(50% - clamp(0px, (78rem - 100dvw) * 99, 12rem)) center",
      actions: [
        { watch: "reprap", label: "Watch six printers get built" },
        { to: "/landing/knitting-machines", label: "The knitting films" },
      ],
    }),
    ticker(["Open software", "Open hardware", "Open data", "Open doors"]),
    row({
      heading: "Knitting machines",
      note: "2 films",
      text: "An old knitting machine, a laptop, and somebody patient enough to introduce them. The result is a scarf you can scan.",
      picture: "muirhead-qr",
      actions: [{ to: "/landing/knitting-machines", label: "See the series" }],
      tone: SCARF,
    }),
    row({
      heading: "Open workshops",
      note: "3 films",
      text: "Six printers in two days. A coding class with free notes. Two days of teaching public data to speak. Three rooms in Berlin with the door left open.",
      picture: "muirhead-class",
      actions: [{ to: "/landing/open-workshops", label: "See the series" }],
      tone: MINT,
      flip: true,
    }),
    statement("The camera work follows the same rule"),
    copy([
      "The films were cut in Kdenlive, mixed in Audacity and made on Ubuntu, and they are shared under a licence that asks you to pass on the same freedom. If you reuse them, your version has to stay open as well.",
    ]),
    programme("Five films", [
      { name: "Knitting machines", note: "2 films", to: "/landing/knitting-machines" },
      { name: "Open workshops", note: "3 films", to: "/landing/open-workshops" },
    ]),
  ],
});
