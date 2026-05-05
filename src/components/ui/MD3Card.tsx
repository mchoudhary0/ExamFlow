import { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { motion } from "motion/react";

interface MD3CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: "elevated" | "filled" | "outlined";
}

export const MD3Card = ({ children, className, onClick, variant = "elevated" }: MD3CardProps) => {
  const variants = {
    elevated: "bg-white md-shadow-1 hover:md-shadow-2",
    filled: "bg-md-surface-variant hover:md-shadow-1",
    outlined: "border border-md-outline bg-transparent hover:bg-md-surface-variant/20",
  };

  return (
    <motion.div
      whileHover={onClick ? { y: -2 } : {}}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={cn(
        "rounded-[28px] overflow-hidden p-6 transition-all",
        variants[variant],
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </motion.div>
  );
};
