import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const openai = new OpenAI({
      baseURL: "https://api.deepseek.com/v1",
      apiKey: process.env.OPENAI_API_KEY,
    });
    const { companyName, startingCash, inflows, outflows, forecastMonths, scenario, assumptions, workingCapitalDays, daysSalesOutstanding, daysPayableOutstanding, inventoryTurnover } = await req.json();

    const inflowsText = Array.isArray(inflows)
      ? inflows.map((i: { source: string; amount: string; frequency: string; notes: string }) =>
          `- ${i.source}: $${Number(i.amount).toLocaleString()} (${i.frequency})${i.notes ? ` - ${i.notes}` : ""}`
        ).join("\n")
      : inflows || "No inflows specified";

    const outflowsText = Array.isArray(outflows)
      ? outflows.map((o: { category: string; amount: string; frequency: string; notes: string }) =>
          `- ${o.category}: $${Number(o.amount).toLocaleString()} (${o.frequency})${o.notes ? ` - ${o.notes}` : ""}`
        ).join("\n")
      : outflows || "No outflows specified";

    const prompt = `You are an expert treasury and cash flow planning analyst. Generate a comprehensive cash flow forecast and working capital planning report.

**Company:** ${companyName || "N/A"}
**Starting Cash:** $${startingCash ? Number(startingCash).toLocaleString() : "N/A"}
**Forecast Period:** ${forecastMonths || 6} months
**Scenario:** ${scenario || "Base Case"}
${assumptions ? `Key Assumptions: ${assumptions}` : ""}
${workingCapitalDays ? `Target Working Capital Days: ${workingCapitalDays}` : ""}
${daysSalesOutstanding ? `Days Sales Outstanding (DSO): ${daysSalesOutstanding} days` : ""}
${daysPayableOutstanding ? `Days Payable Outstanding (DPO): ${daysPayableOutstanding} days` : ""}
${inventoryTurnover ? `Inventory Turnover: ${inventoryTurnover}x` : ""}

**Cash Inflows:**
${inflowsText}

**Cash Outflows:**
${outflowsText}

Generate a comprehensive cash flow forecast including:
1. **Executive Summary** - forecast period cash position, breakeven point, peak cash need
2. **Monthly Cash Flow Forecast** - line-by-line projection for ${forecastMonths || 6} months
3. **Cash Inflow Timing Analysis** - when receivables convert to cash
4. **Cash Outflow Timing Analysis** - payment schedule and seasonal patterns
5. **Working Capital Requirements** - DSO, DPO, inventory days impact on cash
6. **Scenario Analysis** - Base / Optimistic / Pessimistic scenarios
7. **Cash Breakeven Analysis** - minimum revenue needed to cover fixed costs
8. **Liquidity Risk Assessment** - months of cash runway at current burn rate
9. **Working Capital Optimization** - strategies to improve cash conversion cycle
10. **Financing Recommendations** - credit facilities, line of credit sizing
11. **Action Items** - specific steps to maintain healthy cash position

Format as clean markdown with tables and monthly breakdown.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 2500,
    });

    return NextResponse.json({ output: completion.choices[0].message.content });
  } catch (error: unknown) {
    console.error("Error:", error);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
