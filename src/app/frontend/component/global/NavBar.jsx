"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Mail,
  Phone,
  ChevronDown,
  CalendarDays,
  UserRound,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const PageEntries = [
  { name: "Cruise Ship Parking", link: "/" },
  { name: "Long Term Parking", link: "/" },
  { name: "Caravan Storage", link: "/" },
];

const CONTACT = {
  address: "9 Harris Road, Pinkenba QLD 4008",
  mapUrl: "https://maps.app.goo.gl/n4DkhwVm49GsWc4f8",
  email: "hello@slateblue-dove-624316.hostingersite.com",
  phoneText: "0415 279 3472",
  phoneHref: "tel:+614152793472",
};

const Navbar = () => {
  const [isLogin, setIsLogin] = useState(false);
  const [isDashBoardPage, setIsDashBoardPage] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isDropDown, setIsDropDown] = useState(false);

  const pathName = usePathname();
  const router = useRouter();

  useEffect(() => {
    const credentials =
      !!localStorage.getItem("token") && !!localStorage.getItem("user");

    setIsLogin(credentials);
    setIsDashBoardPage(pathName === "/customer/dashboard" && credentials);

    // close mobile menu when route changes
    setIsOpen(false);
    setIsDropDown(false);
  }, [pathName]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setIsLogin(false);
    setIsDashBoardPage(false);
    setIsOpen(false);
    setIsDropDown(false);

    router.push("/login");
  };

  const activeClass = (href) =>
    pathName === href
      ? "text-white font-semibold bg-white/15"
      : "text-white/90 hover:text-white hover:bg-white/15";

  return (
    <header className="sticky top-0 left-0 z-[9999] w-full bg-[#1C6DE0] font-sans shadow-[0_4px_24px_rgba(14,55,150,0.25)]">
      {/* TOP INFO BAR */}
      <div className="hidden sm:block bg-[#1456B8] border-b border-white/10">
        <div className="mx-auto flex h-9 max-w-[1200px] items-center justify-end gap-7 px-9 text-[12.5px] text-white/80">
          <a
            href={CONTACT.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 transition hover:text-white"
          >
            <MapPin size={13} />
            {CONTACT.address}
          </a>

          <a
            href={`mailto:${CONTACT.email}`}
            className="inline-flex items-center gap-2 transition hover:text-white"
          >
            <Mail size={13} />
            {CONTACT.email}
          </a>

          <a
            href={CONTACT.phoneHref}
            className="inline-flex items-center gap-2 transition hover:text-white"
          >
            <Phone size={13} />
            Call Us : {CONTACT.phoneText}
          </a>
        </div>
      </div>

      {/* MAIN HEADER */}
      <div className="mx-auto flex h-[68px] max-w-[1200px] items-center px-4 md:h-[84px] md:px-9">
        {/* LOGO */}
        <Link href="/" className="mr-auto flex items-center">
          <img
            src="/site-logo.svg"
            alt="Logo"
            className="h-[38px] w-auto object-contain md:h-[52px]"
          />
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden items-center gap-0.5 px-8 lg:flex">
          <Link
            href="/booking"
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${activeClass(
              "/booking"
            )}`}
          >
            Cruise Schedule
          </Link>

          <div className="group relative">
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-medium text-white/90 transition hover:bg-white/15 hover:text-white"
            >
              Services
              <ChevronDown
                size={14}
                className="transition duration-200 group-hover:rotate-180"
              />
            </button>

            <div className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 min-w-[210px] -translate-x-1/2 translate-y-[-6px] rounded-xl border border-slate-200 bg-white p-2 opacity-0 shadow-[0_12px_40px_rgba(14,55,150,0.22)] transition-all duration-200 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
              {PageEntries.map((item) => (
                <Link
                  key={item.name}
                  href={item.link}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13.5px] text-[#3A4A60] transition hover:bg-[#E8F0FD] hover:text-[#1C6DE0]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-200 transition" />
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/about"
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${activeClass(
              "/about"
            )}`}
          >
            About
          </Link>

          <Link
            href="/contact-us"
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${activeClass(
              "/contact-us"
            )}`}
          >
            Contact Us
          </Link>
        </nav>

        {/* DESKTOP / TABLET ACTIONS */}
        <div className="flex items-center gap-2">
          <a
            href={CONTACT.phoneHref}
            className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-white/90 transition hover:bg-white/15 hover:text-white sm:inline-flex"
          >
            <Phone size={14} />
            {CONTACT.phoneText}
          </a>

          <span className="hidden h-5 w-px bg-white/25 sm:block" />

          {isLogin && !isDashBoardPage && (
            <Link
              href="/customer/dashboard"
              className="hidden items-center gap-1.5 rounded-lg border border-white/35 px-3 py-2 text-[13px] font-medium text-white/85 transition hover:border-white/70 hover:bg-white/15 hover:text-white lg:inline-flex"
            >
              <UserRound size={14} />
              My Account
            </Link>
          )}

          {isLogin && (
            <button
              type="button"
              onClick={handleLogout}
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-white/70 transition hover:bg-white/10 hover:text-red-300 lg:inline-flex"
            >
              <LogOut size={14} />
              Logout
            </button>
          )}

          {!isLogin && (
            <Link
              href="/login"
              className="hidden items-center gap-1.5 rounded-lg border border-white/35 px-3 py-2 text-[13px] font-medium text-white/85 transition hover:border-white/70 hover:bg-white/15 hover:text-white lg:inline-flex"
            >
              <UserRound size={14} />
              Login
            </Link>
          )}

          <span className="hidden h-5 w-px bg-white/25 sm:block" />

          <Link
            href="/booking"
            className="inline-flex items-center gap-2 rounded-lg bg-[#F89FD7] px-4 py-2.5 text-[13px] font-bold text-white shadow-[0_3px_12px_rgba(248,159,215,0.38)] transition hover:-translate-y-0.5 hover:brightness-95 hover:shadow-[0_6px_20px_rgba(248,159,215,0.48)] md:px-5 md:text-sm"
          >
            <CalendarDays size={15} />
            Book Now
          </Link>

          {/* MOBILE BURGER */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={isOpen}
            className="ml-1 flex h-10 w-10 flex-col items-center justify-center gap-[5px] rounded-lg border border-white/40 p-2 transition hover:border-white/80 hover:bg-white/15 lg:hidden"
          >
            <span
              className={`h-0.5 w-[18px] rounded bg-white transition ${
                isOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-0.5 w-[18px] rounded bg-white transition ${
                isOpen ? "scale-x-0 opacity-0" : ""
              }`}
            />
            <span
              className={`h-0.5 w-[18px] rounded bg-white transition ${
                isOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      <nav
        className={`overflow-hidden border-t border-slate-200 bg-white px-5 transition-all duration-300 lg:hidden ${
          isOpen
            ? "max-h-[700px] py-3 opacity-100"
            : "max-h-0 py-0 opacity-0"
        }`}
      >
        <Link
          href="/booking"
          className={`flex rounded-lg px-3 py-3 text-[15px] font-medium transition ${
            pathName === "/booking"
              ? "text-[#1C6DE0] font-semibold"
              : "text-[#3A4A60] hover:bg-[#E8F0FD] hover:text-[#1C6DE0]"
          }`}
        >
          Cruise Schedule
        </Link>

        <button
          type="button"
          onClick={() => setIsDropDown((prev) => !prev)}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-3 text-left text-[15px] font-medium text-[#3A4A60] transition hover:bg-[#E8F0FD] hover:text-[#1C6DE0]"
        >
          Services
          <ChevronDown
            size={16}
            className={`ml-auto transition ${isDropDown ? "rotate-180" : ""}`}
          />
        </button>

        <div
          className={`overflow-hidden pl-4 transition-all duration-300 ${
            isDropDown ? "max-h-80" : "max-h-0"
          }`}
        >
          {PageEntries.map((item) => (
            <Link
              key={item.name}
              href={item.link}
              className="flex rounded-lg px-3 py-2 text-sm text-[#6B7A92] transition hover:bg-[#E8F0FD] hover:text-[#1C6DE0]"
            >
              {item.name}
            </Link>
          ))}
        </div>

        <Link
          href="/about"
          className={`flex rounded-lg px-3 py-3 text-[15px] font-medium transition ${
            pathName === "/about"
              ? "text-[#1C6DE0] font-semibold"
              : "text-[#3A4A60] hover:bg-[#E8F0FD] hover:text-[#1C6DE0]"
          }`}
        >
          About
        </Link>

        <Link
          href="/contact-us"
          className={`flex rounded-lg px-3 py-3 text-[15px] font-medium transition ${
            pathName === "/contact-us"
              ? "text-[#1C6DE0] font-semibold"
              : "text-[#3A4A60] hover:bg-[#E8F0FD] hover:text-[#1C6DE0]"
          }`}
        >
          Contact Us
        </Link>

        <a
          href={CONTACT.phoneHref}
          className="flex items-center gap-2 rounded-lg px-3 py-3 text-[15px] font-medium text-[#3A4A60] transition hover:bg-[#E8F0FD] hover:text-[#1C6DE0]"
        >
          <Phone size={15} />
          {CONTACT.phoneText}
        </a>

        <div className="my-2 h-px bg-slate-200" />

        <Link
          href="/booking"
          className="mb-2 flex items-center justify-center gap-2 rounded-lg bg-[#F89FD7] px-5 py-3 text-[15px] font-bold text-white shadow-[0_3px_14px_rgba(248,159,215,0.35)] transition hover:brightness-95"
        >
          <CalendarDays size={15} />
          Book Now
        </Link>

        {isLogin ? (
          <>
            {!isDashBoardPage && (
              <Link
                href="/customer/dashboard"
                className="mb-2 flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-[#6B7A92] transition hover:border-[#1C6DE0] hover:bg-[#E8F0FD] hover:text-[#1C6DE0]"
              >
                <UserRound size={15} />
                My Account
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-5 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-50"
            >
              <LogOut size={15} />
              Logout
            </button>
          </>
        ) : (
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-[#6B7A92] transition hover:border-[#1C6DE0] hover:bg-[#E8F0FD] hover:text-[#1C6DE0]"
          >
            <UserRound size={15} />
            Login
          </Link>
        )}
      </nav>
    </header>
  );
};

export default Navbar;