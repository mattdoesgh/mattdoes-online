import { Topbar, StatusPill } from '@mattdoes/ds';

export const Home = () => <Topbar active="home" />;

export const OnBlog = () => <Topbar active="blog" />;

export const SearchCurrent = () => <Topbar active="search" />;

export const WithNowPlaying = () => (
  <Topbar
    active="listening"
    status={<StatusPill text="now: Floating Points, Pharoah Sanders &amp; the London Symphony Orchestra — Movement 6" dot live />}
  />
);
