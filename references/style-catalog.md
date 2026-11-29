# 10-Style Cinema Catalog & Code Blueprints (`code-lyric-video` V7.0)

Every style below is wired in `resources/template/src/presets.ts`. Setting `stylePreset` in `src/Root.tsx` (or via `init_project.ps1 -StylePreset <id>`) applies the complete visual stack automatically. Pair each visual style with its **dedicated Code Paradigm Blueprint** so no two songs ever look or read alike.

---

## 01 · `midnight-velvet` — Midnight Velvet *(Viral `multo.rs` Classic)*
- **Mood**: Late-night longing, atmospheric indie pop, dreamy synth-rock (*The 1975*, *Cup of Joe*, *Cigarettes After Sex*).
- **Visual Stack**: `midnight-neon` palette • `vscode-classic` chrome • `terminal` drawer • `cinematic-tilt` camera • Git Gutter ON • StatusBar ON • Glossy OLED reflection (`0.34`) • `f/1.4` DOF (`0.85`).
- **Code Paradigm (`Rust Async Lifecycle`)**:
  ```rust
  pub async fn about_you<'forever>() {
    if do_you.think(i.have.forgotten()) { // autocomplete Enter on `forgotten`
      assert!(do_you.think(i.have.forgotten())); // warn: always false
      try_forget("about you?");                  // error[E0404] + hover card
    }
    return Err("About you...");                  // wide zoom-out + cargo run
  }
  ```

## 02 · `noir-zen` — Noir Zen *(A24 Rain Minimal)*
- **Mood**: Cold heartbreak, existential quiet, moody alternative (*Radiohead*, *Billie Eilish*, *Phoebe Bridgers*).
- **Visual Stack**: `noir-glass` monochrome obsidian + surgical blood-crimson • `zen-minimal` floating pill (no traffic lights) • `problems` diagnostics drawer • **Right-edge Code Minimap ON** • `dynamic-dutch` left/right camera • subtle `film-grain` • `f/1.4` DOF (`0.85`).
- **Code Paradigm (`TypeScript Declarative + Process Exit`)**:
  ```ts
  const you = { special: true };
  let but: Role = "i'm a creep";                 // union autocomplete on `creep`
  const im_a = new Weirdo();                     // ts(6133): outcast
  throw Error("what the hell am i doin' here?"); // flare + TS2345 hover card
  await world.reject("i don't belong here");     // ts(403): rejected
  process.exit(404); // i don't belong here      // wide zoom-out + PROBLEMS [3]
  export default null;
  ```

## 03 · `cyber-tokyo` — Cyber Tokyo *(Neon Shinjuku AI IDE)*
- **Mood**: Synthwave, late-night R&B, high-energy urban yearning (*The Weeknd*, *Joji*, *Keshi*).
- **Visual Stack**: `cyber-violet` deep ultraviolet + electric magenta/cyan • `cursor-ai` **✦ COMPOSER** neon bar • `terminal` drawer • Minimap ON • `floating-orbit` camera • high neon bloom (`1.35`) • boosted flare (`1.3`).
- **Code Paradigm (`TypeScript React Hooks / State`)**:
  ```tsx
  export default function AfterHours() {
    const [blinding, setLights] = useState(true); // autocomplete on `useState`
    useEffect(() => {
      if (!you.near) console.warn("running out of time");
      throw new SignalLost("i can't sleep until i feel your touch");
    }, [midnight]);
    return null;
  }
  ```

## 04 · `crimson-crash` — Crimson Crash *(Aggressive Heartbreak)*
- **Mood**: Rock, pop-punk, emo, intense betrayal or breaking point (*Paramore*, *Olivia Rodrigo*, *My Chemical Romance*).
- **Visual Stack**: `crimson-heartbreak` pitch crimson-black + hot scarlet/coral • `vscode-classic` chrome • `problems` drawer • `dynamic-dutch` bold tilt (`1.15`) • maximum anamorphic flare (`1.5`) • `film-grain`.
- **Code Paradigm (`Rust Enum + Pattern Match`)**:
  ```rust
  enum Heart { Whole, Shattered(&'static str) }
  match love.status() {
    Heart::Whole => unreachable!("we were never fine"),
    Heart::Shattered(msg) => panic!("{msg}"),    // massive crimson flare
  }
  drop(everything_we_built);
  ```

## 05 · `crt-hacker` — CRT Hacker *(Retro 1999 Matrix TTY)*
- **Mood**: Phonk, dark electronic, underground hip-hop, cyberpunk rage (*Playboi Carti*, *Kavinsky*, *Daft Punk*).
- **Visual Stack**: `crt-matrix` phosphor pitch-black + Matrix green `#4ade80` + amber alerts • `terminal-tty` raw Linux TTY console (`> EDITING: /home/dev/...`) • `terminal` drawer • **`crt-scanlines` overlay** • `macro-front` camera • StatusBar OFF (pure terminal immersion).
- **Code Paradigm (`Python / Kernel Exploit Script`)**:
  ```python
  #!/usr/bin/env python3
  import os, signal
  while memory.running:                          # autocomplete on `running`
      os.kill(heart.pid, signal.SIGKILL)         # warn: process refuses to die
      raise SystemExit("access denied // still haunted")
  ```

## 06 · `arctic-frost` — Arctic Frost *(Glass Ice Minimal)*
- **Mood**: Acoustic ballad, tearful piano, winter quiet (*Coldplay*, *Bon Iver*, *NIKI acoustic*).
- **Visual Stack**: `arctic-minimal` deep glacier slate + porcelain white + ice cyan • `zen-minimal` floating pill • **`panelMode: 'none'` (pure distraction-free full-canvas)** • Minimap ON • StatusBar OFF • `floating-orbit` camera • creamy `f/1.4` DOF (`0.9`).
- **Code Paradigm (`Python Dataclass Poetry`)**:
  ```python
  @dataclass(frozen=True)
  class Winter:
      promise: str = "i will try to fix you"     # autocomplete on `fix`
      lights: bool = False                       # warn: guiding home failed
      def let_go(self) -> None:
          return None  # tears stream down your face
  ```

## 07 · `amber-vinyl` — Amber Vinyl *(Late-Night Lo-Fi Tape)*
- **Mood**: Nostalgic 90s indie, soul, jazz, warm lo-fi (*Frank Ocean*, *Daniel Caesar*, *Reality Club*).
- **Visual Stack**: `amber-nostalgia` warm espresso-black + tungsten amber/honey gold • `apple-xcode` frosted glass toolbar (`▶`) • `panelMode: 'none'` (clean warm canvas) • **`film-grain`** • `reverse-tilt` camera • warm reflection (`0.26`).
- **Code Paradigm (`Go Concurrency & Defer`)**:
  ```go
  ctx, cancel := context.WithCancel(summer)
  defer remember("those golden nights")          // autocomplete on `remember`
  select {
  case <-you.Left():
      cancel() // warn: time kept moving
  }
  ```

## 08 · `neovim-ghost` — Neovim Ghost *(Purist Dark Dev)*
- **Mood**: Brooding alternative, math-rock, quiet late-night focus (*Arctic Monkeys*, *The Smiths*, *Deftones*).
- **Visual Stack**: `neovim-tokyo` authentic TokyoNight charcoal + indigo/teal/rose • `neovim-hud` LuaLine **`INSERT`** top bar • `terminal` drawer • `reverse-tilt` camera • crisp minimal reflection (`0.16`) • Git Gutter ON.
- **Code Paradigm (`Rust Trait & impl Drop`)**:
  ```rust
  impl Drop for Us {
    fn drop(&mut self) {
      self.promises.retain(|p| p.still_hurts()); // autocomplete on `still_hurts`
      eprintln!("505: going back to where we broke");
    }
  }
  ```

## 09 · `emerald-rain` — Emerald Rain *(Midnight Window)*
- **Mood**: Rainy midnight drives, dreamy shoegaze, Indonesian indie (*Hindia*, *Tulus*, *Pamungkas*, *LANY*).
- **Visual Stack**: `emerald-rain` deep rain-soaked teal + glowing emerald/aqua • `apple-xcode` frosted glass bar • `problems` drawer • Minimap ON • `cinematic-tilt` camera • **extra glossy wet-glass reflection (`0.42`)**.
- **Code Paradigm (`TypeScript EventEmitter & Async`)**:
  ```ts
  rain.on("midnight", async (memory) => {
    await sleep(3_000);                          // autocomplete on `midnight`
    if (memory.contains("namamu")) {
      return Promise.reject("masih belum selesai");
    }
  });
  ```

## 10 · `sakura-dream` — Sakura Dream *(Pastel Anime OLED)*
- **Mood**: J-Pop, anime OST, city-pop, bittersweet spring romance (*YOASOBI*, *Fujii Kaze*, *RADWIMPS*, *Laufey*).
- **Visual Stack**: `sakura-dream` velvet plum-indigo + sakura pink/lavender/sky cyan • `cursor-ai` **✦ COMPOSER** neon bar • `panelMode: 'none'` (clean dreamy canvas) • Minimap ON • **`sakura-bokeh` floating pastel light orbs** • `floating-orbit` camera • lush `f/1.4` bokeh (`1.0`).
- **Code Paradigm (`TypeScript Promise Chain`)**:
  ```ts
  const spring = new Promise<Forever>((resolve, reject) => {
    petals.fall("mata ne");                      // autocomplete on `mata`
    resolve("kimi no na wa");
  }).catch(() => "we'll meet again in another dream");
  ```
