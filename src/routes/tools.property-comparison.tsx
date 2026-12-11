import { createFileRoute } from "@tanstack/react-router";
import { PropertyComparisonTool } from "@/components/tools/PropertyComparisonTool";
import { canonicalLink } from "@/lib/seo";
export const Route=createFileRoute("/tools/property-comparison")({head:()=>({meta:[{title:"Property Comparison Tool | Rylestate"},{name:"description",content:"Compare up to four property listings side by side with rental yields, annual costs, estimated cash flow, and mortgage assumptions."},{property:"og:title",content:"Property Comparison Tool | Rylestate"},{property:"og:description",content:"Compare Rylestate listings or enter your own property details."},{name:"robots",content:"index,follow"}],links:[canonicalLink("/tools/property-comparison")]}),component:PropertyComparisonTool});
