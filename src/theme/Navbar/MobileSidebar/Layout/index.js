import React, {useLayoutEffect, useRef} from 'react';
import clsx from 'clsx';
import {ThemeClassNames} from '@docusaurus/theme-common';
import {useNavbarMobileSidebar, useNavbarSecondaryMenu} from '@docusaurus/theme-common/internal';

const sidebar = ThemeClassNames.layout.navbar.mobileSidebar;

// The drawer lives inside the navbar. Keep its backdrop clickable and leave
// any regions that were already inert untouched when we restore the page.
function disableBackground(drawer) {
  const changed = [];
  for (let branch = drawer; branch && branch !== document.body; branch = branch.parentElement) {
    for (const sibling of branch.parentElement.children) {
      if (sibling === branch || !(sibling instanceof HTMLElement) || sibling.inert ||
          sibling.matches('.navbar-sidebar__backdrop, script, style, link')) continue;
      sibling.inert = true;
      changed.push(sibling);
    }
  }
  return () => {
    for (const element of changed) element.inert = false;
  };
}

function cycleFocus(event) {
  // Recheck expanded categories and skip the offscreen panel. Some browsers
  // skip links during native tabbing, including the last link in this drawer.
  const controls = [...event.currentTarget.querySelectorAll('a[href], button, [tabindex]')]
    .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert]') &&
      el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
  if (!controls.length) return;
  const index = controls.indexOf(event.target);
  const next = event.shiftKey
    ? controls[index - 1] ?? controls.at(-1)
    : controls[index + 1] ?? controls[0];
  event.preventDefault();
  next.focus();
}

export default function MobileSidebarLayout({header, primaryMenu, secondaryMenu}) {
  const {shown, toggle} = useNavbarMobileSidebar();
  const {shown: secondary} = useNavbarSecondaryMenu();
  const drawer = useRef(null);

  useLayoutEffect(() => {
    if (!shown) return;
    const panel = drawer.current;
    const opener = panel.closest('nav').querySelector('.navbar__toggle');
    const restore = disableBackground(panel);
    return () => {
      restore();
      opener?.focus();
    };
  }, [shown]);

  useLayoutEffect(() => {
    // The back button becomes inert when switching from an article to the main menu.
    if (shown) drawer.current.querySelector('.navbar-sidebar__close').focus();
  }, [shown, secondary]);

  function onKeyDown(event) {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      toggle();
    } else if (event.key === 'Tab' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      cycleFocus(event);
    }
  }

  const menuClass = clsx(sidebar.panel, 'navbar-sidebar__item menu');
  return (
    <div ref={drawer} role="dialog" aria-label="Navigation" aria-modal="true"
      className={clsx(sidebar.container, 'navbar-sidebar')} inert={!shown} onKeyDown={onKeyDown}>
      {header}
      <div className={clsx('navbar-sidebar__items', {'navbar-sidebar__items--show-secondary': secondary})}>
        <div className={menuClass} inert={secondary}>{primaryMenu}</div>
        <div className={menuClass} inert={!secondary}>{secondaryMenu}</div>
      </div>
    </div>
  );
}
