import { AnimatePresence, motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  Clapperboard,
  Compass,
  Bookmark,
  History,
  Library,
  ListVideo,
  Menu,
  MessageSquareText,
  Plus,
  Search,
  ThumbsUp,
  UsersRound,
  Video,
  WifiOff,
  X,
} from "lucide-react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import ProfileOption from "./profileOption.jsx";
import SearchPage from "./search.jsx";
import SearchCombobox from "./SearchCombobox.jsx";
import SpeechSearchButton from "./SpeechSearchButton.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { subscriptionService } from "../api/services.ts";
import { useNetworkStatus } from "../context/useNetworkStatus.jsx";

const links = [
  { to: "/", label: "Home", icon: Compass },
  { to: "/tweets", label: "Tweets", icon: MessageSquareText },
  { to: "/subscriptions", label: "Subscriptions", icon: UsersRound },
];

const active = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
    isActive
      ? "text-slateDark font-semibold dark:text-white"
      : "text-slateDark/75 hover:bg-black/5 dark:text-white/75 dark:hover:bg-white/10"
  }`;

function AppNavLink({ children, className, pillGroup, ...props }) {
  return (
    <NavLink
      {...props}
      className={(state) => `${typeof className === "function" ? className(state) : className} app-nav-option`}
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              aria-hidden="true"
              layoutId={`app-nav-pill-${pillGroup}`}
              className="app-nav-pill"
              transition={{
                type: "spring",
                stiffness: 450,
                damping: 35,
                mass: 0.8,
                bounce: 0.15,
              }}
            />
          )}
          {typeof children === "function" ? children({ isActive }) : children}
        </>
      )}
    </NavLink>
  );
}

export default function AppShell() {
  const [query, setQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarExpanded, setDesktopSidebarExpanded] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [showAllSubscriptions, setShowAllSubscriptions] = useState(false);
  const profileMenuRef = useRef(null);
  const createMenuRef = useRef(null);
  const { user } = useAuth();
  const { isOffline, browserOnline } = useNetworkStatus();
  const navigate = useNavigate();
  const location = useLocation();
  const isVideoPage = location.pathname.startsWith("/video/");
  const isCreatePostPage =
    location.pathname === "/create-post" ||
    location.pathname === "/create-tweet";
  //trangitional rendering while navigation inside the app, when user clicks on a link, the page will fade out and the new page will fade in
  const profileRoute = location.pathname.match(
    /^(\/profile|\/channel\/[^/]+|\/settings)(?:\/(?:home|videos|playlists|posts|profile|password|appearance|comments|activities|account))?\/?$/,
  );
  const pageTransitionKey = profileRoute?.[1] || location.pathname;
  const subscriptionsQuery = useQuery({
    queryKey: ["subscriptions", user?._id],
    queryFn: () => subscriptionService.subscribed(user._id),
    enabled: Boolean(user?._id),
  });
  const subscribedChannels = (subscriptionsQuery.data?.data || [])
    .map((entry) => entry.channel)
    .filter(Boolean);
  const visibleSubscribedChannels = showAllSubscriptions
    ? subscribedChannels
    : subscribedChannels.slice(0, 5);
  const searchFor = (searchQuery) => {
    const trimmedQuery = searchQuery.trim();
    if (!trimmedQuery) return;
    setQuery(trimmedQuery);
    setMobileSearchOpen(false);
    navigate(`/?search=${encodeURIComponent(trimmedQuery)}`);
  };

  const renderSubscribedChannels = (closeMenu = false) => (
    <div className="ml-5 space-y-1 border-l border-black/15 py-1 pl-3 dark:border-white/15">
      <div className="max-h-64 space-y-1 overflow-y-auto">
        {visibleSubscribedChannels.map((channel) => (
          <AppNavLink
            key={channel._id || channel.username}
            onClick={closeMenu ? () => setMobileMenuOpen(false) : undefined}
            pillGroup={
              closeMenu ? "mobile-subscriptions" : "desktop-subscriptions"
            }
            className={({ isActive }) =>
              `flex min-w-0 items-center gap-2 rounded-xl px-2 py-2 text-xs font-medium transition ${
                isActive
                  ? "text-slateDark font-semibold dark:text-white"
                  : "text-slateDark/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
              }`
            }
            to={`/channel/${channel.username}`}
          >
            <img
              src={channel.avatar}
              alt=""
              className="h-6 w-6 shrink-0 rounded-full object-cover"
            />
            <span className="truncate">
              {channel.fullName || channel.username}
            </span>
          </AppNavLink>
        ))}
      </div>
      {subscribedChannels.length > 5 && (
        <button
          type="button"
          onClick={() =>
            setShowAllSubscriptions((isShowingAll) => !isShowingAll)
          }
          aria-expanded={showAllSubscriptions}
          className="w-full rounded-xl px-2 py-2 text-left text-xs font-semibold text-primary hover:bg-black/5 dark:hover:bg-white/10"
        >
          {showAllSubscriptions ? "Show less" : "Show all"}
        </button>
      )}
    </div>
  );

  useEffect(() => {
    if (!profileMenuOpen) return;

    const handlePointerDown = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    if (!createMenuOpen) return;

    const handlePointerDown = (event) => {
      if (
        createMenuRef.current &&
        !createMenuRef.current.contains(event.target)
      ) {
        setCreateMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setCreateMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [createMenuOpen]);

  useEffect(() => {
    if (isVideoPage) {
      setDesktopSidebarExpanded(false);
    }
  }, [isVideoPage]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "hide-page-scrollbar",
      isCreatePostPage,
    );
    document.body.classList.toggle("hide-page-scrollbar", isCreatePostPage);

    return () => {
      document.documentElement.classList.remove("hide-page-scrollbar");
      // document.body.classList.remove("hide-page-scrollbar");
    };
  }, [isCreatePostPage]);

  const toggleMenu = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      setDesktopSidebarExpanded((isExpanded) => !isExpanded);
    } else {
      setMobileMenuOpen((isOpen) => !isOpen);
    }
  };
  // menu component for navigation links, the links displayed on the left side of the screen
  const menu = (
    <nav className="app-nav-list space-y-1">
      {/*navigation links on the left side */}
      {links.map(({ to, label, icon: Icon }) => (
        <AppNavLink
          onClick={() => setMobileMenuOpen(false)}
          className={active}
          pillGroup="mobile"
          to={to}
          key={to}
        >
          <Icon size={18} />
          {label}
        </AppNavLink>
      ))}
      {user && renderSubscribedChannels(true)}
      <AppNavLink
        onClick={() => setMobileMenuOpen(false)}
        className={active}
        pillGroup="mobile"
        to="/library"
        end
      >
        <Library size={18} />
        Library
      </AppNavLink>
      <div className="ml-5 space-y-1 border-l border-black/15 pl-3 dark:border-white/15">
        <AppNavLink
          onClick={() => setMobileMenuOpen(false)}
          pillGroup="mobile"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? "text-slateDark font-semibold dark:text-white"
                : "text-slateDark/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
            }`
          }
          to="/library/watchlist"
        >
          <Bookmark size={16} />
          Watchlist
        </AppNavLink>
        <AppNavLink
          onClick={() => setMobileMenuOpen(false)}
          pillGroup="mobile"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? "text-slateDark font-semibold dark:text-white"
                : "text-slateDark/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
            }`
          }
          to="/library/playlists"
        >
          <ListVideo size={16} />
          Playlists
        </AppNavLink>
        <AppNavLink
          onClick={() => setMobileMenuOpen(false)}
          pillGroup="mobile"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? "text-slateDark font-semibold dark:text-white"
                : "text-slateDark/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
            }`
          }
          to="/library/liked-videos"
        >
          <ThumbsUp size={16} />
          Liked videos
        </AppNavLink>
      </div>
      {/* appears only when user is logged in */}
      {user && (
        <>
          <AppNavLink
            className={active}
            pillGroup="mobile"
            to="/profile"
            end
          >
            <img
              className="h-5 w-5 rounded-full object-cover"
              src={user.avatar}
              alt="Your profile"
            />
            Your channel
          </AppNavLink>
          <div className="ml-5 space-y-1 border-l border-black/15 pl-3 dark:border-white/15">
            <AppNavLink
              onClick={() => setMobileMenuOpen(false)}
              pillGroup="mobile"
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-slateDark font-semibold dark:text-white"
                    : "text-slateDark/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
                }`
              }
              to="/dashboard"
            >
              <Clapperboard size={16} />
              Studio
            </AppNavLink>
            <AppNavLink
              onClick={() => setMobileMenuOpen(false)}
              pillGroup="mobile"
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-slateDark font-semibold dark:text-white"
                    : "text-slateDark/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
                }`
              }
              to="/history"
            >
              <History size={16} />
              History
            </AppNavLink>
          </div>
        </>
      )}
    </nav>
  );

  const miniActive = ({ isActive }) =>
    `relative flex flex-col items-center justify-center gap-1.5 rounded-xl py-3 px-1 text-[10px] font-medium transition-colors ${
      isActive
        ? "text-slateDark font-semibold dark:text-white"
        : "text-slateDark/75 hover:bg-black/5 dark:text-white/75 dark:hover:bg-white/10"
    }`;

  const expandedActive = ({ isActive }) =>
    `relative flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
      isActive
        ? "text-slateDark font-semibold dark:text-white"
        : "text-slateDark/75 hover:bg-black/5 dark:text-white/75 dark:hover:bg-white/10"
    }`;

  const miniMenu = (
    <nav className="space-y-1">
      {links.map(({ to, label, icon: Icon }) => (
        <AppNavLink
          className={miniActive}
          pillGroup="mini"
          to={to}
          key={to}
        >
          <Icon size={20} />
          <span>{label}</span>
        </AppNavLink>
      ))}
      <AppNavLink
        className={miniActive}
        pillGroup="mini"
        to="/library"
      >
        <Library size={20} />
        <span>Library</span>
      </AppNavLink>
      {user && (
        <AppNavLink
          className={miniActive}
          pillGroup="mini"
          to="/profile"
        >
          <img
            className="h-6 w-6 rounded-full object-cover"
            src={user.avatar}
            alt="Your profile"
          />
          <span>You</span>
        </AppNavLink>
      )}
    </nav>
  );

  const expandedMenu = (
    <nav className="space-y-1">
      {/*navigation links on the left side */}
      {links.map(({ to, label, icon: Icon }) => (
        <AppNavLink
          className={expandedActive}
          pillGroup="desktop"
          to={to}
          key={to}
        >
          <Icon size={18} />
          <span>{label}</span>
        </AppNavLink>
      ))}
      {user && renderSubscribedChannels()}
      <AppNavLink
        className={expandedActive}
        pillGroup="desktop"
        to="/library"
        end
      >
        <Library size={18} />
        <span>Library</span>
      </AppNavLink>
      <div className="ml-5 space-y-1 border-l border-black/15 pl-3 dark:border-white/15">
        <AppNavLink
          pillGroup="desktop"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              isActive
                ? "text-slateDark font-semibold dark:text-white"
                : "text-slateDark/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
            }`
          }
          to="/library/watchlist"
        >
          <Bookmark size={16} />
          <span>Watchlist</span>
        </AppNavLink>
        <AppNavLink
          pillGroup="desktop"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              isActive
                ? "text-slateDark font-semibold dark:text-white"
                : "text-slateDark/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
            }`
          }
          to="/library/playlists"
        >
          <ListVideo size={16} />
          <span>Playlists</span>
        </AppNavLink>
        <AppNavLink
          pillGroup="desktop"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              isActive
                ? "text-slateDark font-semibold dark:text-white"
                : "text-slateDark/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
            }`
          }
          to="/library/liked-videos"
        >
          <ThumbsUp size={16} />
          <span>Liked videos</span>
        </AppNavLink>
      </div>
      {/* appears only when user is logged in */}
      {user && (
        <>
          <AppNavLink
            className={expandedActive}
            pillGroup="desktop"
            to="/profile"
          >
            <img
              className="h-5 w-5 rounded-full object-cover"
              src={user.avatar}
              alt="Your profile"
            />
            <span>Your channel</span>
          </AppNavLink>
          <div className="ml-5 space-y-1 border-l border-black/15 pl-3 dark:border-white/15">
            <AppNavLink
              pillGroup="desktop"
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "text-slateDark font-semibold dark:text-white"
                    : "text-slateDark/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
                }`
              }
              to="/dashboard"
            >
              <Clapperboard size={16} />
              <span>Studio</span>
            </AppNavLink>
            <AppNavLink
              pillGroup="desktop"
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "text-slateDark font-semibold dark:text-white"
                    : "text-slateDark/70 hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
                }`
              }
              to="/history"
            >
              <History size={16} />
              <span>History</span>
            </AppNavLink>
          </div>
        </>
      )}
    </nav>
  );
  return (
    <div
      className={`starry-sky text-slateDark transition-colors dark:text-[#EFF3F1] ${
        isCreatePostPage
          ? "flex h-screen flex-col overflow-hidden"
          : "min-h-screen"
      }`}
    >
      <header className="glass-texture sticky top-0 z-30 border-b border-[#22333B]/10 bg-white/80 text-slateDark dark:border-white/10 dark:bg-black/65 dark:text-[#EFF3F1]">
        {isOffline && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-center gap-2 bg-amber-500/15 px-3 py-2 text-center text-xs font-medium text-amber-900 dark:text-amber-200 sm:text-sm"
          >
            <WifiOff size={16} aria-hidden="true" />
            {browserOnline
              ? "The service is unavailable. Previously loaded content remains available; actions requiring a connection may not work."
              : "You're offline. Previously loaded content remains available; actions requiring a connection may not work."}
          </div>
        )}
        <div className="mx-auto flex h-16 max-w-[1600px] items-center lg:gap-2 lg:px-4 px-2">
          {/* button to open the menu on small screens */}
          <button
            className="icon-button duration-0 lg:translate-x-3"
            onClick={toggleMenu}
            aria-label={
              desktopSidebarExpanded || mobileMenuOpen
                ? "Close menu"
                : "Open menu"
            }
            aria-expanded={desktopSidebarExpanded || mobileMenuOpen}
          >
            <span className="relative grid h-6 w-6 place-items-center">
              <AnimatePresence initial={false}>
                <motion.span
                  key={desktopSidebarExpanded || mobileMenuOpen ? "close" : "menu"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  className="absolute inset-0 grid place-items-center"
                >
                  {desktopSidebarExpanded || mobileMenuOpen ? (
                    <X size={21} />
                  ) : (
                    <Menu size={21} />
                  )}
                </motion.span>
              </AnimatePresence>
            </span>
          </button>
          <NavLink
            to="/"
            className="flex items-center gap-2 font-bold tracking-tight lg:translate-x-3"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-white shadow-sm">
              <Clapperboard size={18} />
            </span>
            Streamline
          </NavLink>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              searchFor(query);
            }}
            className="relative hidden flex-1 justify-center lg:flex"
          >
            <div className="relative w-full max-w-xl">
              <Search
                className="absolute left-3 top-3 text-slateDark/40 dark:text-white/40"
                size={17}
              />
              <SearchCombobox
                className="input w-full rounded-3xl pl-9 pr-12"
                query={query}
                setQuery={setQuery}
                onSearch={searchFor}
              />
              <SpeechSearchButton onSearch={searchFor} />
            </div>
          </form>
          {/* // right side of the header, contains user actions and authentication buttons */}
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              className="icon-button lg:hidden"
              onClick={() => setMobileSearchOpen(true)}
              aria-label="Open search"
            >
              <Search size={18} />
            </button>

            {/* // user authentication buttons, shows different buttons based on whether the user is logged in or not */}
            {user ? (
              <>
                <div ref={createMenuRef} className="relative hidden sm:block">
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover active:scale-95"
                    onClick={() => setCreateMenuOpen((open) => !open)}
                    aria-expanded={createMenuOpen}
                    aria-haspopup="menu"
                    aria-controls="create-menu"
                  >
                    <span className="relative grid h-[17px] w-[17px] place-items-center">
                      <AnimatePresence initial={false}>
                        <motion.span
                          key={createMenuOpen ? "close" : "create"}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.12 }}
                          className="absolute inset-0 grid place-items-center"
                        >
                          {createMenuOpen ? <X size={17} /> : <Plus size={17} />}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    Create
                  </button>
                  <AnimatePresence>
                    {createMenuOpen && (
                      <motion.div
                        id="create-menu"
                        initial={{ opacity: 0, y: -4, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -2, scale: 0.8 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        style={{ transformOrigin: "top right" }}
                        className="absolute right-0 top-full z-40 mt-2 w-52 overflow-hidden rounded-xl border border-black/10 bg-white py-1 shadow-xl dark:border-white/10 dark:bg-[#111111]"
                        role="menu"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setCreateMenuOpen(false);
                            navigate("/upload-video");
                          }}
                          className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          <Video size={17} />
                          Upload video
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setCreateMenuOpen(false);
                            navigate("/create-tweet");
                          }}
                          className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          <MessageSquareText size={17} />
                          Create tweet
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div ref={profileMenuRef} className="relative">
                  <button
                    className="ml-1 flex items-center gap-2 rounded-full duration-300 p-1 hover:bg-black/5 dark:hover:bg-white/10"
                    onClick={() => setProfileMenuOpen((open) => !open)}
                    aria-label="Open profile menu"
                    aria-expanded={profileMenuOpen}
                    aria-haspopup="menu"
                    aria-controls="profile-menu"
                  >
                    <img
                      className="h-8 w-8 rounded-full ring-2 ring-primary/60 transition-all hover:ring-primary ring-offset-2 ring-offset-white dark:ring-offset-black object-cover"
                      src={user.avatar}
                      alt="Your profile"
                    />
                  </button>

                  <AnimatePresence>
                    {profileMenuOpen && (
                      <motion.div
                        id="profile-menu"
                        initial={{ opacity: 0, y: -4, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -2, scale: 0.8 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        style={{ transformOrigin: "top right" }}
                        className="absolute right-0 top-full z-40 mt-2"
                      >
                        <ProfileOption
                          onClose={() => setProfileMenuOpen(false)}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <NavLink
                  to="/register"
                  className="hidden rounded-xl px-3.5 py-2 text-sm font-semibold text-slateDark/80 hover:bg-black/5 sm:block dark:text-white/80 dark:hover:bg-white/10"
                >
                  Register
                </NavLink>
                <NavLink
                  to="/login"
                  className="rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover active:scale-95"
                >
                  Sign in
                </NavLink>
              </div>
            )}
          </div>
        </div>
      </header>
      <div
        className={`mx-auto flex w-full ${
          isCreatePostPage ? "min-h-0 flex-1 overflow-hidden" : ""
        }`}
      >
        {isVideoPage ? (
          <AnimatePresence>
            {desktopSidebarExpanded && (
              <>
                <motion.div
                  className="fixed inset-0 top-16 z-20 hidden bg-black/40 backdrop-blur-xs lg:block"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setDesktopSidebarExpanded(false)}
                />
                <motion.aside
                  className="fixed left-0 top-16 z-30 hidden h-[calc(100vh-4rem)] w-64 overflow-y-auto border-r border-[#22333B]/10 bg-white py-4 px-3 shadow-2xl dark:border-white/10 dark:bg-[#141C1E] lg:block"
                  initial={{ x: -260 }}
                  animate={{ x: 0 }}
                  exit={{ x: -260 }}
                  transition={{ type: "spring", damping: 28, stiffness: 320 }}
                  onClick={() => setDesktopSidebarExpanded(false)}
                >
                  <div className="w-[232px] space-y-1">
                    {expandedMenu}
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>
        ) : (
          <motion.aside
            className="sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 overflow-y-auto overflow-x-hidden border-r border-[#22333B]/10 py-3 dark:border-white/10 lg:block"
            animate={{ width: desktopSidebarExpanded ? 240 : 76 }}
            transition={{
              type: "spring",
              stiffness: 380,
              damping: 32,
              mass: 0.8,
            }}
          >
            <AnimatePresence mode="sync" initial={false}>
              {desktopSidebarExpanded ? (
                <motion.div
                  key="desktop-expanded"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  className="w-[224px] px-2 space-y-1"
                >
                  {expandedMenu}
                </motion.div>
              ) : (
                <motion.div
                  key="desktop-mini"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  className="w-[60px] mx-auto space-y-1"
                >
                  {miniMenu}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.aside>
        )}
        <main
          className={`min-w-0 flex-1 p-4 sm:p-6 ${
            isCreatePostPage ? "min-h-0 overflow-y-auto" : ""
          }`}
        >
          <AnimatePresence mode="wait">
            {/* Animates page transitions by fading and sliding each route's content in and out. */}
            <motion.div
              key={pageTransitionKey}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <SearchPage
        open={mobileSearchOpen}
        query={query}
        setQuery={setQuery}
        onClose={() => setMobileSearchOpen(false)}
        onSearch={searchFor}
        onSubmit={(e) => {
          e.preventDefault();
          const trimmedQuery = query.trim();
          if (!trimmedQuery) return;
          setMobileSearchOpen(false);
          navigate(`/?search=${encodeURIComponent(trimmedQuery)}`);
        }}
      />

      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              className="relative z-10 h-full w-72 overflow-y-auto bg-white p-4 shadow-2xl dark:bg-[#141C1E]"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
            >
              <div className="mb-6 flex items-center justify-between font-bold">
                <span className="text-lg">Menu</span>
                <button
                  className="icon-button"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <X size={20} />
                </button>
              </div>
              {menu}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
