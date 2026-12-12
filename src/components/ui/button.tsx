import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export const buttonVariants = cva("dsai-button", {
  variants: {
    variant: {
      default: "dsai-button--primary",
      primary: "dsai-button--primary",
      destructive: "dsai-button--destructive",
      outline: "dsai-button--outline",
      secondary: "dsai-button--secondary",
      ghost: "dsai-button--quiet",
      quiet: "dsai-button--quiet",
      link: "dsai-button--link",
      language: "dsai-button--language",
      icon: "dsai-button--icon",
    },
    size: {
      default: "",
      sm: "dsai-button--small",
      small: "dsai-button--small",
      lg: "dsai-button--large",
      icon: "dsai-button--icon",
      "icon-sm": "dsai-button--small dsai-button--icon",
      "icon-lg": "dsai-button--large dsai-button--icon",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>
  & VariantProps<typeof buttonVariants>
  & { asChild?: boolean };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot : "button";
    return <Component ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  },
);

Button.displayName = "Button";
