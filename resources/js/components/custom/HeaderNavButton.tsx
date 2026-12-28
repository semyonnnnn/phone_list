import { Link, usePage } from '@inertiajs/react';
import { IconDatabaseCog, IconHome2, IconTrash, TablerIcon } from '@tabler/icons-react';
////////////////////////////////////////////////////////////////
import { HeaderButtonProps } from '@/types';

export type NavDestination = 'home' | 'trash' | 'versions';

interface NavConfigItem {
    routeName: string;
    title: string;
    Icon: TablerIcon;
    activeClass: string;
    matchPath: (pathname: string) => boolean;
}

const NAV_CONFIG: Record<NavDestination, NavConfigItem> = {
    home: {
        routeName: 'phones.index',
        title: 'главная',
        Icon: IconHome2,
        activeClass: 'bg-white text-black border-t border-l border-r border-b-0',
        matchPath: (pathname) => pathname === '/',
    },
    trash: {
        routeName: 'trash.index',
        title: 'корзина',
        Icon: IconTrash,
        activeClass: 'bg-white text-black border-t border-l border-r border-b-0',
        matchPath: (pathname) => pathname.startsWith('/trash'),
    },
    versions: {
        routeName: 'versions.index',
        title: 'версии',
        Icon: IconDatabaseCog,
        activeClass: 'bg-white text-black border-t border-l border-r-0 border-b-0',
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

    const { routeName, title, Icon, activeClass, matchPath } = NAV_CONFIG[to];
    const isActive = matchPath(pathname);

    const stateClass = isActive
        ? activeClass
        : 'border-b border-t-0 border-l-0 border-r-0 text-black hover:bg-black hover:text-white';

    return (
        <Link
            href={route(routeName)}
            title={title}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex h-7 cursor-pointer items-center justify-center px-2.5 transition-colors ${stateClass} ${className}`}
        >
            <span className='pr-2'>{title}</span>
            <Icon stroke={2} className="h-5 w-5" />
        </Link>
    );
};
