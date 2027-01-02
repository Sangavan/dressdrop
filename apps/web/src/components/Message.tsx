import type { ReactNode } from 'react';

type MessageProps = {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
};

// Empty, error and "not found" states all look the same
export function Message({ title, children, action }: MessageProps) {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="temple-border mx-auto mb-8 w-36" />
      <h2 className="font-display text-3xl">{title}</h2>
      {children ? <div className="mt-3 text-lg text-muted">{children}</div> : null}
      {action ? <div className="mt-7">{action}</div> : null}
    </div>
  );
}
