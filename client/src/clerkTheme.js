import { dark } from '@clerk/ui/themes';

export const clerkAppearance = {
  baseTheme: dark,
  variables: {
    colorBackground: '#150f28',
    colorInput: '#1e1638',
    colorInputForeground: '#f4f2fb',
    colorForeground: '#f4f2fb',
    colorNeutral: '#c4b8ea',
    colorPrimary: '#a855f7',
    colorPrimaryForeground: '#ffffff',
    colorDanger: '#f87171',
    colorSuccess: '#34d399',
    colorWarning: '#fbbf24',
    colorTextSecondary: '#a99fc7',
    borderRadius: '0.75rem',
  },
  elements: {
    card: 'shadow-xl border border-violet-900/40',

    // User button trigger (avatar in the navbar)
    userButtonBox: 'focus:outline-none',
    userButtonTrigger:
      'rounded-full transition-shadow focus:outline-none focus:ring-2 focus:ring-violet-500/50 hover:ring-2 hover:ring-violet-500/30',
    userButtonAvatarBox: 'h-8 w-8',

    // Popover shell
    userButtonPopoverCard:
      'bg-[#150f28] border border-violet-500/20 shadow-2xl shadow-black/50',
    userButtonPopoverMain: 'bg-[#150f28]',
    userButtonPopoverFooter: 'bg-[#120c22] border-t border-violet-500/10',

    // Popover menu items (Manage account / Sign out)
    userButtonPopoverActionButton:
      'text-violet-100 hover:bg-violet-500/15 focus:bg-violet-500/15 rounded-lg transition-colors cursor-pointer',
    userButtonPopoverActionButtonText: 'text-violet-100 font-medium',
    userButtonPopoverActionButtonIcon: 'text-violet-300',
    userButtonPopoverActionButton__signOut:
      'text-red-300 hover:bg-red-500/10 focus:bg-red-500/10 rounded-lg transition-colors cursor-pointer',

    // Identity row (email, name) inside the popover
    userPreviewMainIdentifier: 'text-violet-50 font-medium',
    userPreviewSecondaryIdentifier: 'text-violet-200/50',
    userPreviewTextContainer: 'text-violet-100',

    // Generic menu items used elsewhere (e.g. account switcher)
    menuItem: 'text-violet-100 hover:bg-violet-500/15 focus:bg-violet-500/15 rounded-lg cursor-pointer transition-colors',
    menuList: 'bg-[#150f28] border border-violet-500/20',

    badge: 'bg-violet-500/15 text-violet-300',
  },
};
