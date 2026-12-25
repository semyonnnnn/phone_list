import { Link, usePage } from '@inertiajs/react';
import { IconDatabaseCog, IconHome2, IconTrash, TablerIcon } from '@tabler/icons-react';
////////////////////////////////////////////////////////////////
import { HeaderButtonProps } from '@/types';

export type NavDestination = 'home' | 'trash' | 'versions';

interface NavConfigItem {
    routeName: string;
    title: string;
    Icon: TablerIcon;
    activeClassName: string;
    matchPath: (pathname: string) => boolean;
}

const INACTIVE_CLASS_NAME =
    'border-b border-t-0 border-l-0 border-r-0 text-black hover:bg-black hover:text-white';

const NAV_CONFIG: Record<NavDestination, NavConfigItem> = {
    home: {
        routeName: 'phones.index',
        title: 'главная',
        Icon: IconHome2,
        activeClassName: 'bg-white text-black border-t border-l border-r border-b-0',
        matchPath: (pathname) => pathname === '/',
    },
    trash: {
        routeName: 'trash.index',
        title: 'корзина',
        Icon: IconTrash,
        activeClassName: 'bg-white text-black border-t border-l border-r border-b-0',
        matchPath: (pathname) => pathname.startsWith('/trash'),
    },
    versions: {
        routeName: 'versions.index',
        title: 'версии',
        Icon: IconDatabaseCog,
        activeClassName: 'bg-white text-black border-t border-l border-r-0 border-b-0',
        matchPath: (pathname) => pathname.startsWith('/versions'),
    },
};

interface HeaderNavButtonProps extends HeaderButtonProps {
    to: NavDestination;
}

export const HeaderNavButton = ({
    to,
    className = '',
}: HeaderNavButtonProps) => {
    const { url } = usePage();
    const pathname = url.split('?')[0];

    const { routeName, title, Icon, activeClassName, matchPath } = NAV_CONFIG[to];
    const isActive = matchPath(pathname);

    return (
        <Link
            href={route(routeName)}
            title={title}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex h-9 cursor-pointer items-center justify-center border-black px-3 transition-colors ${isActive ? activeClassName : INACTIVE_CLASS_NAME
                } ${className}`}
        >
            <Icon stroke={2} className="h-6 w-6" />
        </Link>
    );
};
