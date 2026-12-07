import { ShearingMachineSelector } from "@/components/category-page/ShearingMachineSelector";
import { PressBrakeBendingForceCalculator } from "@/components/category-page/PressBrakeBendingForceCalculator";
import { FiberLaserPowerCalculator } from "@/components/category-page/FiberLaserPowerCalculator";
import { CategorySection } from "@/components/category-page/SectionPrimitives";
import type { CategoryShearingSelectorContent } from "@/lib/category-page/types";
import type { PageNode } from "@/lib/page-builder/schema";

export function CategoryShearingSelectorSection({
  node,
  content,
}: {
  node: PageNode;
  content: CategoryShearingSelectorContent;
}) {
  return (
    <CategorySection
      node={node}
      anchorId={content.anchorId}
      className={`categoryShearingSelector${content.layout === "PRESS_BRAKE_TONNAGE_CALCULATOR" ? " categoryPressBrakeForceSection" : ""}${content.layout === "LASER_POWER_CALCULATOR" ? " categoryLaserPowerSection" : ""}`}
    >
      <div className="categoryShearingSelectorHeader">
        <div className="categoryShearingSelectorShell">
          <p data-page-text="eyebrow" className="categoryShearingSelectorEyebrow">{content.eyebrow}</p>
          <h2 data-page-text="title" className="categoryShearingSelectorTitle">{content.title}</h2>
          <p data-page-text="description" className="categoryShearingSelectorDescription">{content.description}</p>
        </div>
      </div>
      <div className="categoryShearingSelectorBody">
        <div className="categoryShearingSelectorShell">
          {content.layout === "PRESS_BRAKE_TONNAGE_CALCULATOR" && content.calculator
            ? <PressBrakeBendingForceCalculator content={content} />
            : content.layout === "LASER_POWER_CALCULATOR" && content.laserCalculator
              ? <FiberLaserPowerCalculator content={content} />
              : <ShearingMachineSelector content={content} />}
        </div>
      </div>
    </CategorySection>
  );
}
