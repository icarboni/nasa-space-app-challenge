import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Image credits",
  description: "Where the planet images in AstrON come from, and their licences.",
};

const CREDITS = [
  {
    bodies: "Sun, Mercury, Venus, Earth, the Moon, Mars, Jupiter, Saturn and Uranus",
    source: "Solar System Scope",
    href: "https://www.solarsystemscope.com/textures/",
    licence: "CC BY 4.0",
    licenceHref: "https://creativecommons.org/licenses/by/4.0/",
    changes:
      "Resized and compressed. Venus, Earth, Mars, Jupiter and Saturn were recoloured, and the contrast of Saturn's bands was raised.",
  },
  {
    bodies: "Ceres, Haumea, Makemake and Eris",
    source: "Solar System Scope",
    href: "https://www.solarsystemscope.com/textures/",
    licence: "CC BY 4.0",
    licenceHref: "https://creativecommons.org/licenses/by/4.0/",
    changes: "Artist's impressions, not photographs. Resized and compressed.",
  },
  {
    bodies: "Pluto",
    source: "New Horizons Team: NASA, Johns Hopkins APL, SwRI, LPI and USGS Astrogeology",
    href: "https://astrogeology.usgs.gov/search/map/pluto_new_horizons_lorri_mvic_global_mosaic_300m",
    changes:
      "Resized and compressed. The original is black and white, so the colour was added for this app. The far south was never photographed and is filled with a plain tone.",
  },
  {
    bodies: "Neptune, Io, Europa, Ganymede, Callisto, Titan, Enceladus, Triton and Charon",
    source: "From the original 2024 hackathon project",
    changes: "The original source was not recorded.",
  },
];

export default function CreditsPage() {
  return (
    <main className="mx-auto min-h-dvh max-w-2xl px-5 pb-20 pt-6 md:pt-14">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link href="/">
          <ArrowLeft />
          Back to the solar system
        </Link>
      </Button>
      <h1 className="mt-8 font-display text-title">Image credits</h1>
      <dl className="mt-10 space-y-9">
        {CREDITS.map(({ bodies, source, href, licence, licenceHref, changes }) => (
          <div key={bodies}>
            <dt className="text-pretty text-lg font-medium">{bodies}</dt>
            <dd className="mt-2 leading-relaxed text-muted-foreground">
              {href ? (
                <a href={href} className="text-primary underline underline-offset-4">
                  {source}
                </a>
              ) : (
                source
              )}
              {licence && (
                <>
                  {", "}
                  <a href={licenceHref} className="text-primary underline underline-offset-4">
                    {licence}
                  </a>
                </>
              )}
              . {changes}
            </dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
