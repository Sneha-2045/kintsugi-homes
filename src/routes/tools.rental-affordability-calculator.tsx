import { createFileRoute } from "@tanstack/react-router";
import { InvestmentCalculator, calculatorInfo } from "@/components/tools/InvestmentCalculator";
import { canonicalLink } from "@/lib/seo";
const info=calculatorInfo["rental-affordability-calculator"];
export const Route=createFileRoute("/tools/rental-affordability-calculator")({head:()=>({meta:[{title:`${info.title} | Rylestate`},{name:"description",content:info.description},{property:"og:title",content:`${info.title} | Rylestate`},{property:"og:description",content:info.description},{name:"robots",content:"index,follow"}],links:[canonicalLink(info.path)]}),component:()=> <InvestmentCalculator calculatorId="rental-affordability-calculator"/>});
