
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { mockAlerts } from "@/lib/mock-data";
import { formatDistanceToNow } from "date-fns";

export default function Notifications() {
  const recentAlerts = mockAlerts.slice(0, 7);

  const getSeverityIcon = (severity: 'low' | 'medium' | 'high') => {
    switch (severity) {
      case 'low':
        return <ShieldAlert className="h-5 w-5 text-gray-500" />;
      case 'medium':
        return <ShieldAlert className="h-5 w-5 text-yellow-500" />;
      case 'high':
        return <ShieldAlert className="h-5 w-5 text-destructive" />;
    }
  };
   const getSeverityBadge = (severity: 'low' | 'medium' | 'high') => {
    switch (severity) {
      case 'low':
        return <Badge variant="secondary">Low</Badge>;
      case 'medium':
        return <Badge variant="outline" className="bg-yellow-400/20 text-yellow-600 border-yellow-400/50">Medium</Badge>;
      case 'high':
        return <Badge variant="destructive">High</Badge>;
    }
  };

  return (
    <div className="flex flex-col h-full py-4">
        <div className="flex-grow space-y-4">
            {recentAlerts.map((alert) => (
              <div key={alert.id} className="flex items-start gap-4">
                <div className="flex-shrink-0 pt-1">
                    {getSeverityIcon(alert.severity)}
                </div>
                <div className="flex-grow">
                    <p className="font-semibold text-sm">Alert on {alert.nodeId}</p>
                    <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                    </p>
                </div>
                <div className="flex-shrink-0">
                    {getSeverityBadge(alert.severity)}
                </div>
              </div>
            ))}
        </div>
        <div className="mt-auto">
            <Button asChild className="w-full">
              <Link href="/alerts">
                View All Alerts
                <ArrowRight className="ml-2" />
              </Link>
            </Button>
        </div>
    </div>
  );
}
