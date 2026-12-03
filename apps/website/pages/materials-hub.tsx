import SitePage from "../components/SitePage";
import { MATERIALS_MAIN } from "../lib/materials";

export default function MaterialsHub() {
  return (
    <SitePage
      title="Materials hub | Material selection showroom | Charter Property Repairs"
      description="See, touch and compare the flooring, tiles, doors and bathrooms we use, with a VR guided bathroom showroom and room visualisations. Charter Property Repairs, Norwich."
      main={MATERIALS_MAIN}
      current="/materials-hub"
    />
  );
}
