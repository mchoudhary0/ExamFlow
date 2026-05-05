import { motion } from "motion/react";
import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "../../lib/utils";

interface MD3ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "tonal" | "outline" | "text";
  size?: "sm" | "md" | "lg";
}

export const MD3Button = forwardRef<HTMLButtonElement, MD3ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants = {
      primary: "bg-md-primary text-md-on-primary md-shadow-1 hover:md-shadow-2",
      secondary: "bg-md-secondary text-md-on-secondary md-shadow-1 hover:md-shadow-2",
      tonal: "bg-md-primary-container text-md-on-primary-container hover:md-shadow-1",
      outline: "border border-md-outline text-md-primary hover:bg-md-primary-container/20",
      text: "text-md-primary hover:bg-md-primary-container/20",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm rounded-full",
      md: "px-6 py-2.5 text-base font-medium rounded-full",
      lg: "px-8 py-3.5 text-lg font-medium rounded-full",
    };

    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.98 }}
        whileHover={{ scale: 1.01 }}
        className={cn(
          "inline-flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...(props as any)}
      />
    );
  }
);
MD3Button.displayName = "MD3Button";
