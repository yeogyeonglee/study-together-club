import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import loginBg from "@/assets/arcade-login-bg.jpg";
import { PixelButton } from "@/components/hamgong/PixelButton";
import { DEFAULT_THEME, THEMES, parseTheme, type RoomTheme } from "@/lib/room/theme";
import { NAME_KEY, normalizeRoomCode, randomRoomCode } from "@/lib/room/protocol";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "함공 · 친구 3명과 함께하는 캠스터디 미니홈피" },
      {
        name: "description",
        content: "싸이월드 미니룸 감성으로 친구 3명이 웹캠을 켜고 뽀모도로 타이머에 맞춰 함께 공부해요.",
      },
      { property: "og:title", content: "함공 · 친구 3명과 함께하는 캠스터디 미니홈피" },
      {
        property: "og:description",
        content: "싸이월드 미니룸 감성으로 친구 3명이 웹캠을 켜고 뽀모도로 타이머에 맞춰 함께 공부해요.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Lobby,
});

function Lobby() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [theme, setTheme] = useState<RoomTheme>(DEFAULT_THEME);

  useEffect(() => {
    setName(localStorage.getItem(NAME_KEY) ?? "");
  }, []);

  const go = (room: string, withTheme?: RoomTheme) => {
    const n = name.trim() || "익명의 공부러";
    localStorage.setItem(NAME_KEY, n);
    navigate({ to: "/room/$roomId", params: { roomId: room }, search: withTheme ? { theme: withTheme } : {} });
  };

  const join = (e: FormEvent) => {
    e.preventDefault();
    const raw = code.includes("/room/") ? (code.split("/room/")[1] ?? "") : code;
    const [path = "", query = ""] = raw.split("?");
    const c = normalizeRoomCode(path.split("#")[0] ?? "");
    const linkTheme = parseTheme(new URLSearchParams(query).get("theme")) ?? undefined;
    if (c) go(c, linkTheme);
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-between overflow-hidden px-4 py-6">
      <img
        src={loginBg}
        alt=""
        width={1792}
        height={1008}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <h1 className="ca-logo relative mt-4 text-6xl leading-none sm:text-7xl">함공</h1>

      <div className="relative mb-4 flex w-full max-w-md items-center justify-center gap-2">
        {THEMES.map((t, i) => (
          <button
            key={t.key}
            type="button"
            tabIndex={-1}
            aria-hidden
            onClick={() => setTheme(t.key)}
            className={`hidden h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full font-display text-[10px] leading-tight pixel-border sm:flex ${
              i === 0 ? "order-first" : "order-last"
            } ${theme === t.key ? "bg-butter" : "bg-sky"}`}
          >
            <span className="text-base">{i === 0 ? "1P" : "2P"}</span>
            {t.label}
          </button>
        ))}

        <div className="w-full max-w-xs rounded-xl bg-butter p-2 pixel-border">
          <div className="rounded-lg bg-screen p-3 text-screen-foreground">
            <p className="text-center font-display text-xs">방 테마 선택</p>
            <div role="radiogroup" aria-label="방 테마" className="mt-1.5 grid grid-cols-2 gap-1.5">
              {THEMES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="radio"
                  aria-checked={theme === t.key}
                  onClick={() => setTheme(t.key)}
                  className={`px-2 py-1 font-display text-[11px] pixel-border ${
                    theme === t.key ? "bg-butter text-ink" : "bg-paper text-ink-soft"
                  }`}
                >
                  {theme === t.key ? "● " : "○ "}
                  {t.label}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-center font-display text-xs text-butter">PLAYER</p>
            <label className="mt-1 flex items-center gap-2">
              <span className="w-14 shrink-0 font-display text-[11px]">닉네임</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 12))}
                onKeyDown={(e) => e.key === "Enter" && go(randomRoomCode(), theme)}
                placeholder="도토리부자"
                className="h-8 min-w-0 flex-1 bg-paper px-2 font-pixel text-sm text-ink placeholder:text-ink-soft focus:outline-hidden pixel-border"
              />
            </label>
            <PixelButton tone="butter" className="mt-2.5 w-full" onClick={() => go(randomRoomCode(), theme)}>
              새 방 만들기
            </PixelButton>
            <form onSubmit={join} className="mt-2 flex gap-1.5">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="방 코드 / 초대 링크"
                className="h-8 min-w-0 flex-1 bg-paper px-2 font-pixel text-xs text-ink placeholder:text-ink-soft focus:outline-hidden pixel-border"
              />
              <PixelButton type="submit" tone="mint" size="sm" className="h-8">
                입장
              </PixelButton>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
