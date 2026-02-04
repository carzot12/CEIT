import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Moon, LogOut } from "lucide-react";
import { motion } from "framer-motion";

interface FarewellModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmLogout: () => void;
}

export function FarewellModal({ isOpen, onClose, onConfirmLogout }: FarewellModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border-2 border-primary/20">
        <div className="bg-gradient-to-br from-slate-100 via-slate-50 to-background dark:from-slate-800 dark:via-slate-900 dark:to-background p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.6 }}
            className="mx-auto mb-6 w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center"
          >
            <Moon className="w-10 h-10 text-primary" />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-display font-bold text-foreground mb-3">
              Das wars für heute?
            </h2>
            <p className="text-lg text-muted-foreground mb-2">
              Okay, dann bis später...
            </p>
            <p className="text-xl text-primary font-bold mb-6">
              KJ ruft!
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex gap-3 justify-center"
          >
            <Button 
              variant="outline"
              onClick={onClose}
              data-testid="button-farewell-cancel"
            >
              Doch nicht
            </Button>
            <Button 
              onClick={onConfirmLogout}
              className="px-6"
              data-testid="button-farewell-confirm"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Tschüss!
            </Button>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
