import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/lg/Shell";
import { Advisory } from "@/components/lg/Badges";
import { FarmerChat } from "@/components/lg/Compliance";
import { CURRENT_FARMER_ID, farmerById } from "@/data/mock";

export const Route = createFileRoute("/farmer/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Farmer WhatsApp updates — LocalGrow" },
      {
        name: "description",
        content:
          "Low-data farmer updates for verified buyer matches, NARDI crop-batch results, harvest timing and PHL risk.",
      },
      { property: "og:title", content: "Farmer WhatsApp updates — LocalGrow" },
      {
        property: "og:description",
        content:
          "A simple messaging view for Botswana farmers; extension officers handle field data entry.",
      },
    ],
  }),
  component: FarmerDashboard,
});

function FarmerDashboard() {
  const farmer = farmerById(CURRENT_FARMER_ID);
  return (
    <AppShell
      role="farmer"
      title={`Dumela, ${farmer.name.split(" ")[0]}`}
      subtitle={`${farmer.location}, ${farmer.district} · Your market, harvest and PHL updates in one simple message feed.`}
      visual={{
        src: "/images/grower-at-work.webp",
        alt: "A grower tending a mixed vegetable plot",
        caption: "A grower tending a mixed vegetable plot.",
      }}
    >
      <FarmerChat />
      <div className="mx-auto mt-5 max-w-2xl">
        <Advisory>
          Preview of the WhatsApp channel using sample messages. The live WhatsApp and USSD
          connection is not switched on yet.
        </Advisory>
        <div className="mt-2">
          <Advisory>Delivery and payment are arranged directly with the buyer or partner.</Advisory>
        </div>
      </div>
    </AppShell>
  );
}
