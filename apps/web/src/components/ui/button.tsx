import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { cn } from "@/lib/utils"

import { buttonVariants, type ButtonVariantsProps } from "./button-variants"

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof ButtonPrimitive> & ButtonVariantsProps) {
  return (
    <ButtonPrimitive
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button }
