'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MouseEvent, ReactNode } from 'react';

/**
 * Internal link with FORMA's "magazine page turn" view transition:
 * the clicked element's <img> (if any) is tagged fp-image so it morphs
 * into the destination's shared image; the root swaps via a hard clip-path
 * wipe (see globals.css ::view-transition-*).
 */
export default function TransitionLink({
  href,
  children,
  className,
  onNavigate,
  imgRef,
  ...rest
}: {
  href: string;
  children: ReactNode;
  className?: string;
  onNavigate?: () => void;
  imgRef?: HTMLImageElement | null;
  [key: string]: unknown;
}) {
  const router = useRouter();

  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate?.();
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const img = imgRef ?? e.currentTarget.querySelector('img');
    if (img) img.style.viewTransitionName = 'fp-image';
    if (doc.startViewTransition && !reduced) {
      document.documentElement.classList.add('vt-nav');
      const vt = doc.startViewTransition(() => {
        router.push(href);
      });
      vt.finished.finally(() => {
        if (img) img.style.viewTransitionName = '';
        document.documentElement.classList.remove('vt-nav');
      });
    } else {
      router.push(href);
      if (img) img.style.viewTransitionName = '';
    }
  };

  return (
    <Link href={href} className={className} onClick={handle} {...rest}>
      {children}
    </Link>
  );
}
