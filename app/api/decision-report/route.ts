import { NextResponse } from "next/server";

function generateContextualReport(analyticsType: string, data: Array<Record<string, string | number>>): string {
  if (!data || data.length === 0) return "No data available to generate a decision report.";

  const total = data.reduce((sum, d) => sum + Number(d.value), 0);
  const sorted = [...data].sort((a, b) => Number(b.value) - Number(a.value));
  const top = sorted.slice(0, 3);
  const topName = (d: Record<string, string | number>) => String(d.name ?? "").replace("\n", " ");
  const topShare = total > 0 ? Math.round((Number(top[0]?.value || 0) / total) * 100) : 0;

  const reports: Record<string, string> = {
    "Complaint Trend": `Complaint trend analysis shows "${topName(top[0])}" with ${top[0]?.value} reports (${topShare}% of total). ${top[1] ? `"${topName(top[1])}" follows with ${top[1]?.value} reports.` : ""} Recommend prioritizing recurring spikes with dynamic resource allocation.`,
    "Resolution Progress": `Resolution progress: ${top[0]?.value} items in the leading category "${topName(top[0])}". Overall resolution rate needs improvement. Deploy additional teams to clear backlog.`,
    "Issue Distribution": `Issue distribution is dominated by "${topName(top[0])}" (${top[0]?.value} reports, ${topShare}% share). "${top[1] ? topName(top[1]) : "Other issues"}" and "${top[2] ? topName(top[2]) : "others"}" require balanced attention across departments.`,
    "Priority Distribution": `Priority breakdown: "${topName(top[0])}" accounts for ${top[0]?.value} reports. High and critical priority items need immediate SLA-driven escalation. Allocate overtime crews for critical backlogs.`,
    "Department Performance": `Department analysis: "${topName(top[0])}" leads with ${top[0]?.value} units. Review performance metrics, identify bottlenecks, and reallocate resources to underperforming departments.`,
    "Budget Analysis": `Budget analysis indicates "${topName(top[0])}" requires ₹${(Number(top[0]?.value || 0) * 5000).toLocaleString("en-IN")} in estimated costs. Optimize spending across ${total} total report categories.`,
    "Worker Performance": `Worker performance: "${topName(top[0])}" scores ${top[0]?.value}. Top performers handle ${topShare}% of workload. Balance assignments for equitable distribution.`,
    "Municipality Ranking": `Municipality ranking shows "${topName(top[0])}" at ${top[0]?.value} points. Improve health score through faster resolution times and citizen satisfaction programs.`,
    "Infrastructure Health": `Infrastructure health: "${topName(top[0])}" rated at ${top[0]?.value}/100 issues. Critical infrastructure needs immediate inspection and preventive maintenance scheduling.`,
    "Recurring Problems": `Recurring problems: "${topName(top[0])}" appears ${top[0]?.value} times. Implement root cause analysis and long-term mitigation strategies for chronic issues.`,
    "Prediction": `Prediction model: "${topName(top[0])}" expected to increase by ${Math.round(Number(top[0]?.value || 0) * 0.15)} units next quarter. Pre-deploy resources to high-risk zones.`,
    "Heatmap": `Heatmap analysis: "${topName(top[0])}" hotspots concentrated in areas with ${top[0]?.value} reports. Focus patrolling and rapid response in these zones.`
  };

  return reports[analyticsType] || `${analyticsType}: "${topName(top[0])}" is the leading signal with ${top[0]?.value} reports (${topShare}% of total). Prioritize high-severity clusters, add rapid-response teams, and shift budget toward recurring infrastructure faults.`;
}

export async function POST(request: Request) {
  const { analyticsType, data } = await request.json();
  const report = generateContextualReport(analyticsType, Array.isArray(data) ? data : []);
  return NextResponse.json({ report });
}
