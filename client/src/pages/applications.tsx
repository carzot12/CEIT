import { useApplications, useUpdateApplication } from "@/hooks/use-applications";
import { Layout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building, MapPin, Calendar, GripVertical } from "lucide-react";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

const STATUS_COLUMNS = [
  { id: 'applied', label: 'Applied', color: 'bg-blue-50 border-blue-200 text-blue-700' },
  { id: 'interviewing', label: 'Interviewing', color: 'bg-orange-50 border-orange-200 text-orange-700' },
  { id: 'offer', label: 'Offer Received', color: 'bg-green-50 border-green-200 text-green-700' },
  { id: 'rejected', label: 'Rejected', color: 'bg-red-50 border-red-200 text-red-700' },
] as const;

export default function ApplicationsPage() {
  const { data: applications, isLoading } = useApplications();
  const { mutate: updateStatus } = useUpdateApplication();
  const { toast } = useToast();

  const handleStatusChange = (appId: number, newStatus: string) => {
    updateStatus(
      { id: appId, status: newStatus as any },
      {
        onSuccess: () => {
          toast({
            title: "Status Updated",
            description: `Application moved to ${newStatus}`,
          });
        },
        onError: () => {
          toast({
            title: "Update Failed",
            description: "Could not update application status",
            variant: "destructive",
          });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-full">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-slate-100/50 rounded-xl p-4 h-[600px]">
              <Skeleton className="h-8 w-32 mb-4" />
              <Skeleton className="h-32 w-full mb-4" />
              <Skeleton className="h-32 w-full" />
            </div>
          ))}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="h-full flex flex-col">
        <div className="mb-6">
          <h1 className="text-3xl font-display font-bold text-slate-900">Application Tracker</h1>
          <p className="text-slate-500">Manage your pipeline from application to offer.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 flex-1 overflow-x-auto pb-4">
          {STATUS_COLUMNS.map(column => {
            const columnApps = applications?.filter(app => app.status === column.id) || [];
            
            return (
              <div key={column.id} className="flex flex-col h-full min-w-[300px]">
                <div className={`p-3 rounded-t-xl border-t border-x ${column.color} flex justify-between items-center bg-white`}>
                  <h3 className="font-bold uppercase tracking-wider text-sm">{column.label}</h3>
                  <Badge variant="secondary" className="bg-white/50 backdrop-blur-sm">
                    {columnApps.length}
                  </Badge>
                </div>
                
                <div className="flex-1 bg-slate-100/50 border border-slate-200 rounded-b-xl p-3 space-y-3 min-h-[500px]">
                  <AnimatePresence>
                    {columnApps.map(app => (
                      <motion.div
                        key={app.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Card className="shadow-sm hover:shadow-md border-slate-200 transition-all">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold text-slate-900 leading-tight">
                                {app.internship.title}
                              </h4>
                              <GripVertical className="w-4 h-4 text-slate-300 cursor-grab" />
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm text-slate-600 mb-3 font-medium">
                              <Building className="w-3.5 h-3.5" />
                              {app.internship.company}
                            </div>

                            <div className="space-y-1 mb-4">
                              <div className="flex items-center gap-2 text-xs text-slate-400">
                                <MapPin className="w-3 h-3" />
                                {app.internship.location}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-slate-400">
                                <Calendar className="w-3 h-3" />
                                Applied {format(new Date(app.appliedAt!), 'MMM d, yyyy')}
                              </div>
                            </div>

                            <Select 
                              defaultValue={app.status} 
                              onValueChange={(val) => handleStatusChange(app.id, val)}
                            >
                              <SelectTrigger className="h-8 text-xs bg-slate-50 border-slate-200">
                                <SelectValue placeholder="Move to..." />
                              </SelectTrigger>
                              <SelectContent>
                                {STATUS_COLUMNS.map(opt => (
                                  <SelectItem key={opt.id} value={opt.id}>
                                    Move to {opt.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  {columnApps.length === 0 && (
                    <div className="text-center py-8 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-lg">
                      No applications
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
