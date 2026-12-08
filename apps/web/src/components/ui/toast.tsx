"use client"

import * as React from "react"
import * as ToastPrimitive from "@ui-sdk/react/toast"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function ToastRegion({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastRegion>) {
  return (
    <ToastPrimitive.ToastRegion
      className={cn(
        "pointer-events-none fixed inset-x-4 top-auto bottom-4 m-0 mx-auto w-auto max-w-89 overflow-visible border-0 bg-transparent p-0 outline-none sm:right-8 sm:bottom-8 sm:left-auto sm:mx-0 sm:w-full",
        className
      )}
      {...props}
    />
  )
}

function Toast({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.Toast>) {
  return (
    <ToastPrimitive.Toast
      className={cn(
        "group/toast pointer-events-auto absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom rounded-lg border bg-popover text-popover-foreground shadow-lg will-change-transform outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "[--gap:0.75rem] [--height:var(--toast-front-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset,0px)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-y,0px))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
        "h-(--height) [transform:translateX(var(--toast-swipe-x,0px))_translateY(calc(var(--toast-swipe-y,0px)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_500ms,height_150ms] data-swiping:transition-none",
        "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
        "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-x,0px))_translateY(var(--offset-y))]",
        "data-starting-style:[transform:translateY(150%)]",
        "[&[data-ending-style]:not([data-swipe-direction])]:[transform:translateY(150%)]",
        "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-y,0px)+150%))]",
        "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-x,0px)-150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-x,0px)+150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-y,0px)-150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-y,0px)+150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-x,0px)-150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-x,0px)+150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-y,0px)-150%))]",
        className
      )}
      {...props}
    />
  )
}

function ToastContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="toast-content"
      className={cn(
        "flex h-full items-center gap-3 overflow-hidden p-4 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-not-data-front/toast:opacity-0 group-data-expanded/toast:opacity-100",
        className
      )}
      {...props}
    />
  )
}

const toastIcons = new Map([
  ["success", <CircleCheckIcon aria-hidden="true" />],
  ["info", <InfoIcon aria-hidden="true" />],
  ["warning", <TriangleAlertIcon aria-hidden="true" />],
  ["error", <OctagonXIcon className="text-destructive" aria-hidden="true" />],
  ["loading", <Loader2Icon className="animate-spin" aria-hidden="true" />],
])

function ToastIcon({ type }: { type: string | undefined }) {
  const icon = type && toastIcons.get(type)
  if (!icon) {
    return null
  }

  return (
    <span
      data-slot="toast-icon"
      className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
    >
      {icon}
    </span>
  )
}

function Toaster({
  children,
  ...props
}: Omit<React.ComponentProps<typeof ToastPrimitive.ToastRegion>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <>
      {children}
      <ToastRegion {...props}>
        {(toastItem) => (
          <Toast>
            <ToastContent>
              <ToastIcon type={toastItem.type} />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <ToastPrimitive.ToastTitle className="text-[0.8125rem] leading-[1.4] font-medium" />
                <ToastPrimitive.ToastDescription className="text-sm text-muted-foreground" />
              </div>
              <ToastPrimitive.ToastAction
                render={<Button variant="outline" size="sm" />}
                className="shrink-0"
              />
            </ToastContent>
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}

export { Toaster }
export { toast } from "@ui-sdk/react/toast"
