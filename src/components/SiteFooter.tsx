import Link from "next/link";
import { FOOTER_COLUMNS, HUBS } from "@/lib/site";

const font = "[font-family:'Helvetica_Neue',Helvetica,Roboto,Arial,sans-serif]";

export default function SiteFooter() {
  return (
    <div className={`chrome bg-black ${font}`}>
      <footer id="footer" className="w-full bg-black pb-7.5 pt-27 text-[14px] leading-[19.6px] text-white/80 md:pb-15">
        <div className="mx-auto flex max-w-[90rem] flex-wrap md:px-8.75">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="w-full max-w-full shrink-0 px-3.75 md:w-1/2 lg:w-1/4 lg:px-5">
              <div className={col.logo ? "mb-8.75" : "mb-8.75 md:mb-0"}>
                <h6 className="relative m-0 mb-6.25 text-[20px] font-normal uppercase leading-none text-white">{col.title}</h6>
                <ul className="m-0 mt-2.5 list-none p-0 leading-[2] text-white">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="group relative cursor-pointer text-white transition-colors hover:text-[#afb3be]">
                        {l.label}
                        <span className="absolute inset-x-0 -bottom-px top-4 block h-px origin-left scale-x-0 bg-white transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              {col.logo && (
                <div className="mb-8.75 md:mb-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo-footer.png" alt="Adept Tech Logo" width={835} height={273} className="h-auto w-[60%] max-w-full" />
                </div>
              )}
            </div>
          ))}
          <div className="w-full max-w-full shrink-0 px-3.75 md:w-1/2 lg:w-1/4 lg:px-5">
            <h6 className="relative m-0 mb-6.25 text-[20px] font-normal uppercase leading-none text-white">Global Hubs</h6>
            <div className="mt-6.5 flex max-w-[500px] text-[13px] leading-[1.6] [font-family:Arial,sans-serif]">
              {HUBS.map((col, ci) => (
                <div key={ci} className="flex grow basis-0 flex-col">
                  {col.map((h) => (
                    <div key={h.name} className={`mb-3.5 flex items-start ${ci ? "pl-2.5" : ""}`}>
                      <div className="h-7 w-7 shrink-0 pr-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={h.flag} alt="" width={18} height={18} className="mt-0.5 inline-block w-[18px] rounded-[3px]" />
                      </div>
                      <div>
                        <div className="text-[14px] font-bold leading-[19.6px] text-white">{h.name}</div>
                        <div className="text-[12px] leading-[16.8px] text-[#d6def5]">{h.place}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>
      <div className="w-full bg-black pb-20 text-[14px] leading-[19.6px] text-white">
        <div className="mx-auto flex max-w-[90rem] flex-wrap md:px-8.75">
          <div className="w-full px-3.75 text-center md:w-1/2 md:text-left lg:px-5">
            <p className="m-0 mb-3.75 leading-[1.6] opacity-60 md:mb-0">© {new Date().getFullYear()} Adept Technologies - All Rights Reserved</p>
          </div>
          <div className="w-full px-3.75 text-center md:w-1/2 md:text-right lg:px-5">
            <a href="https://www.linkedin.com/login/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="inline-flex px-1.75 opacity-40 transition-opacity hover:opacity-100 md:align-middle">
              <svg width="14" height="14" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true">
                <path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
