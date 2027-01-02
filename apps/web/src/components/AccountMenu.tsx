import { useEffect, useRef, useState } from 'react';
import type { User } from '../types';
import { Icon } from './Icon';

type AccountMenuProps = {
  user: User;
  onLogout: () => void;
};

// The round photo at the top right. Click it → name, email and Log out.
export function AccountMenu({ user, onLogout }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const displayName = user.name ?? user.email;
  const roleLabel =
    user.role === 'OWNER' ? 'Owner' : user.role === 'STAFF' ? 'Staff' : null;

  // Close on a click outside, or the Escape key
  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    }

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={boxRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-label={`Account: ${displayName}`}
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1 rounded-full p-1 transition-colors sm:pr-2.5 ${
          open ? 'bg-rose-tint' : 'bg-mist hover:bg-rose-tint'
        }`}
      >
        <Avatar user={user} className="size-10" />
        <Icon
          name="chevron"
          className={`hidden size-4 text-plum transition-transform sm:block duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open ? (
        <div className="menu-in absolute right-0 top-full z-30 mt-3 w-72 overflow-hidden rounded-xl bg-white shadow-2xl shadow-plum/25 ring-1 ring-line">
          <div className="woven text-white">
            <div className="flex items-center gap-3 px-4 pb-5 pt-4">
              <Avatar user={user} className="size-13" />
              <div className="min-w-0">
                <p className="truncate text-lg font-bold leading-tight">
                  {displayName}
                </p>
                <p className="truncate text-sm text-white/80">{user.email}</p>
                {roleLabel ? (
                  <p className="text-sm font-bold text-zari">{roleLabel}</p>
                ) : null}
              </div>
            </div>
            <div className="temple-border" />
          </div>
          <div className="p-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex min-h-12 w-full items-center gap-3 rounded-lg px-3 font-semibold text-plum transition-colors hover:bg-rose-tint hover:text-rose-dark"
            >
              <Icon name="logout" />
              Log out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Avatar({ user, className }: { user: User; className: string }) {
  const shape = `shrink-0 rounded-full ring-2 ring-zari ${className}`;

  return user.avatarUrl ? (
    <img
      src={user.avatarUrl}
      alt=""
      referrerPolicy="no-referrer"
      className={`object-cover ${shape}`}
    />
  ) : (
    <span
      className={`flex items-center justify-center bg-rose text-lg font-bold text-white ${shape}`}
    >
      {(user.name ?? user.email).charAt(0).toUpperCase()}
    </span>
  );
}
