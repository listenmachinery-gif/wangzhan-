import { ShearingMachineSelector } from "@/components/category-page/ShearingMachineSelector";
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
    <CategorySection node={node} anchorId={content.anchorId} className="categoryShearingSelector">
      <div className="categoryShearingSelectorHeader">
        <div className="categoryShearingSelectorShell">
          <p data-page-text="eyebrow" className="categoryShearingSelectorEyebrow">{content.eyebrow}</p>
          <h2 data-page-text="title" className="categoryShearingSelectorTitle">{content.title}</h2>
          <p data-page-text="description" className="categoryShearingSelectorDescription">{content.description}</p>
        </div>
      </div>
      <div className="categoryShearingSelectorBody">
        <div className="categoryShearingSelectorShell">
          <ShearingMachineSelector content={content} />
        </div>
      </div>
    </CategorySection>
  );
}
