import * as React from "react"

import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

// The number cards along the top of a dashboard page.
export function StatCard({
  label,
  value,
  badge,
  footer,
  children,
}: {
  label: string
  value: React.ReactNode
  badge?: React.ReactNode
  footer?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{value}</CardTitle>
        {badge && <CardAction>{badge}</CardAction>}
      </CardHeader>
      {(footer || children) && (
        <CardFooter className="flex-col items-start gap-2 text-sm">
          {children}
          {footer && <div className="text-muted-foreground">{footer}</div>}
        </CardFooter>
      )}
    </Card>
  )
}
