import {
  Callout,
  Card,
  CardBody,
  CardHeader,
  Code,
  Divider,
  Grid,
  H1,
  H2,
  H3,
  Pill,
  Row,
  Stack,
  Table,
  Text,
  useCanvasState,
  useHostTheme,
} from "cursor/canvas";

type Node = ReturnType<typeof Code> | string;

type Level = "Beginner" | "Intermediate" | "Advanced" | "Expert";
const LEVELS: Level[] = ["Beginner", "Intermediate", "Advanced", "Expert"];

type Block = { file?: string; code: string };
type Topic = {
  id: string;
  level: Level;
  title: string;
  summary: string;
  blocks: Block[];
  points: string[];
  pitfall?: string;
};

const TOPICS: Topic[] = [
  // ---------------- BEGINNER ----------------
  {
    id: "b1",
    level: "Beginner",
    title: "The module tree and the crate root",
    summary:
      "Every crate is a tree of modules. The root is `src/main.rs` (binary) or `src/lib.rs` (library), and it is implicitly named `crate`. `mod name { ... }` declares a child module inline.",
    blocks: [
      {
        file: "src/main.rs",
        code: `mod garden {            // crate::garden
    mod vegetables {    // crate::garden::vegetables
        fn plant() {}   // crate::garden::vegetables::plant
    }
}

fn main() {}

// Resulting tree:
// crate
//  ├── garden
//  │    └── vegetables
//  │         └── plant
//  └── main`,
      },
    ],
    points: [
      "A module is a namespace: it groups items (fn, struct, enum, trait, const, mod...) under a name.",
      "Modules nest like directories; `crate` is the root, like `/` on a filesystem.",
      "Declaring a module does not import anything — it only creates a new named scope.",
    ],
  },
  {
    id: "b2",
    level: "Beginner",
    title: "Privacy: everything is private by default",
    summary:
      "Items are private to their parent module unless marked `pub`. A child can see everything in its ancestors, but a parent cannot see a child's private items.",
    blocks: [
      {
        file: "src/main.rs",
        code: `mod kitchen {
    pub fn cook() {
        prepare();          // OK: same module
    }
    fn prepare() {}         // private

    pub struct Order {
        pub dish: String,   // public field
        paid: bool,         // private field
    }
    impl Order {
        pub fn new(dish: &str) -> Self {
            Order { dish: dish.into(), paid: false }
        }
    }

    pub enum Size { Small, Large } // all variants public
}

fn main() {
    kitchen::cook();                     // OK
    // kitchen::prepare();               // error[E0603]: private
    let o = kitchen::Order::new("soup"); // constructor needed: paid is private
    println!("{}", o.dish);
    let _s = kitchen::Size::Large;
}`,
      },
    ],
    points: [
      "`pub` on a module makes the module name reachable; its contents still need their own `pub`.",
      "Struct fields are private individually, even if the struct is `pub`.",
      "Enum variants inherit the enum's visibility — `pub enum` makes every variant public.",
      "Child modules can use private items of ancestors (e.g. a `tests` module can call private fns of its parent).",
    ],
  },
  {
    id: "b3",
    level: "Beginner",
    title: "Paths: absolute vs relative",
    summary:
      "A path names an item in the tree, with segments separated by `::`. Absolute paths start at `crate` (or an external crate name); relative paths start from the current module, `self`, or `super`.",
    blocks: [
      {
        file: "src/lib.rs",
        code: `mod front_of_house {
    pub mod hosting {
        pub fn add_to_waitlist() {}
    }
}

mod back_of_house {
    pub fn fix_order() {
        super::serve();           // parent module (crate root)
        self::cook();             // this module (same as just cook())
    }
    fn cook() {}
}

fn serve() {}

pub fn eat_at_restaurant() {
    // Absolute path — stable when the caller moves
    crate::front_of_house::hosting::add_to_waitlist();

    // Relative path — starts in the current module (crate root here)
    front_of_house::hosting::add_to_waitlist();
}`,
      },
    ],
    points: [
      "`crate::` = start at this crate's root.",
      "`self::` = start at the current module.",
      "`super::` = go up one level; chain it: `super::super::x`.",
      "Prefer absolute `crate::` paths when code may move independently of its target.",
    ],
  },
  {
    id: "b4",
    level: "Beginner",
    title: "`use`: create a shortcut to a path",
    summary:
      "`use` binds a name in the current scope to a path, like a symbolic link. It does not copy or load code — it only makes names shorter.",
    blocks: [
      {
        file: "src/lib.rs",
        code: `mod front_of_house {
    pub mod hosting {
        pub fn add_to_waitlist() {}
    }
}

use crate::front_of_house::hosting;
use std::collections::HashMap;

pub fn eat_at_restaurant() {
    hosting::add_to_waitlist();     // idiomatic for functions
    let mut m: HashMap<&str, i32> = HashMap::new(); // idiomatic for types
    m.insert("a", 1);
}`,
      },
    ],
    points: [
      "Functions: import the parent module, call `module::func()` — makes it clear the fn is not local.",
      "Structs, enums, traits: import the item itself (`use std::collections::HashMap;`).",
      "`use` affects only the scope it is written in (module, fn body, or block).",
    ],
    pitfall:
      "A `use` in the crate root is NOT visible inside child modules. Each module has its own scope; write `use` again (or `use super::*`) inside the child.",
  },
  {
    id: "b5",
    level: "Beginner",
    title: "`as`: rename on import",
    summary:
      "`as` gives an imported item a local alias. Use it to resolve name collisions or to shorten long names.",
    blocks: [
      {
        file: "src/main.rs",
        code: `use std::fmt::Result;
use std::io::Result as IoResult;   // avoid clash with fmt::Result

use std::collections::HashMap as Map;

fn fmt_thing() -> Result { Ok(()) }
fn read_thing() -> IoResult<()> { Ok(()) }

fn main() {
    let mut m: Map<u8, u8> = Map::new();
    m.insert(1, 2);
}`,
      },
    ],
    points: [
      "Without `as`, importing two items with the same name is error E0252.",
      "Alternative: import the parent modules and write `fmt::Result` vs `io::Result`.",
      "`as` also works for modules and crates: `use serde_json as json;`.",
    ],
  },

  // ---------------- INTERMEDIATE ----------------
  {
    id: "i1",
    level: "Intermediate",
    title: "Splitting modules into files",
    summary:
      "`mod name;` (with a semicolon) tells the compiler to load the module body from a file. Only the parent declares it — each file is declared exactly once.",
    blocks: [
      {
        file: "project layout",
        code: `src/
├── main.rs            // mod network; mod utils;
├── utils.rs           // crate::utils
├── network.rs         // crate::network  (declares: pub mod server;)
└── network/
    └── server.rs      // crate::network::server

// Older, still-valid layout for the same tree:
src/network/mod.rs     // instead of src/network.rs`,
      },
      {
        file: "src/main.rs",
        code: `mod network;   // loads src/network.rs
mod utils;     // loads src/utils.rs

fn main() {
    network::server::start();
    utils::log("ready");
}`,
      },
      {
        file: "src/network.rs",
        code: `pub mod server;  // loads src/network/server.rs

pub fn connect() {}`,
      },
      {
        file: "src/network/server.rs",
        code: `pub fn start() {
    crate::utils::log("server started");
}`,
      },
    ],
    points: [
      "File location mirrors the module path: `crate::a::b` lives in `src/a/b.rs`.",
      "Prefer `network.rs` + `network/` folder (2018+) over `network/mod.rs` — fewer tabs named mod.rs in your editor.",
      "Never have both: `network.rs` AND `network/mod.rs` is error E0761.",
      "A file that is never declared with `mod` is simply ignored by the compiler.",
    ],
    pitfall:
      "`mod x;` is a declaration, not an import. Writing `mod utils;` inside `network.rs` would look for `src/network/utils.rs`, creating a second, different module. To reach the existing one, write `use crate::utils;`.",
  },
  {
    id: "i2",
    level: "Intermediate",
    title: "Nested, grouped, and glob imports",
    summary:
      "Group imports with braces to avoid repetition. `self` inside braces imports the parent itself. `*` (glob) imports every public name.",
    blocks: [
      {
        code: `// Instead of three lines:
use std::io;
use std::io::Write;
use std::collections::{HashMap, HashSet};

// Write one:
use std::{
    collections::{HashMap, HashSet},
    io::{self, Write},              // self = std::io itself
    fmt::{self, Display as Show},   // rename inside a group
};

// Glob: everything public in the module
use std::collections::*;`,
      },
    ],
    points: [
      "Groups nest arbitrarily deep: `use a::{b::{c, d}, e};`.",
      "Globs are fine for preludes and tests; avoid them in library code — they hide where names come from.",
      "rustfmt can merge/split imports automatically (`imports_granularity`).",
    ],
  },
  {
    id: "i3",
    level: "Intermediate",
    title: "`pub use`: re-exporting a clean public API",
    summary:
      "`pub use` imports a name AND exports it from the current module. Your internal file layout can stay deep, while users see a flat, stable API.",
    blocks: [
      {
        file: "src/lib.rs (crate: shapes)",
        code: `mod geometry {
    pub mod circle {
        pub struct Circle { pub r: f64 }
    }
    pub mod square {
        pub struct Square { pub side: f64 }
    }
}

// Public facade
pub use geometry::circle::Circle;
pub use geometry::square::Square as Quad;`,
      },
      {
        file: "user's main.rs",
        code: `use shapes::{Circle, Quad};   // no need to know internal modules

fn main() {
    let c = Circle { r: 1.0 };
    let q = Quad { side: 2.0 };
}`,
      },
    ],
    points: [
      "The internal module (`geometry`) can stay private — the re-export is the only public path.",
      "Moving files later does not break users, as long as the `pub use` paths stay.",
      "Combine with `as` to publish a different name than the internal one.",
    ],
  },
  {
    id: "i4",
    level: "Intermediate",
    title: "Fine-grained visibility: pub(crate), pub(super), pub(in path)",
    summary:
      "Between private and fully `pub` there are scoped visibilities. They let you share code inside your crate without making it part of the public API.",
    blocks: [
      {
        code: `pub mod db {
    pub mod pool {
        pub fn connect() {}              // visible everywhere (incl. other crates)
        pub(crate) fn raw_handle() {}    // anywhere in THIS crate
        pub(super) fn reset() {}         // only in db (and its children)
        pub(in crate::db) fn stats() {}  // only inside crate::db subtree
        pub(self) fn internal() {}       // same as private
    }

    pub fn admin() {
        pool::reset();   // OK: we are super of pool
        pool::stats();   // OK: inside crate::db
    }
}

fn outside() {
    db::pool::raw_handle(); // OK: same crate
    // db::pool::reset();   // error[E0603]: private to db
}`,
      },
    ],
    points: [
      "`pub(crate)` is the workhorse for library-internal helpers.",
      "`pub(in path)` requires `path` to be an ancestor of the current module.",
      "Visibility limits who can NAME the item; it is not a security boundary at runtime.",
    ],
  },
  {
    id: "i5",
    level: "Intermediate",
    title: "External crates and the leading `::`",
    summary:
      "Dependencies declared in Cargo.toml are automatically in scope by name (the extern prelude). `std`, `core`, and `alloc` are crates too.",
    blocks: [
      {
        file: "Cargo.toml",
        code: `[dependencies]
serde = { version = "1", features = ["derive"] }
rand = "0.8"`,
      },
      {
        file: "src/main.rs",
        code: `use serde::{Deserialize, Serialize};
use rand::Rng;

#[derive(Serialize, Deserialize)]
struct User { name: String }

fn main() {
    let n: u8 = rand::thread_rng().gen();   // full path, no use needed
    let v = ::std::vec::Vec::<u8>::new();   // leading :: forces "external crate"
}`,
      },
    ],
    points: [
      "Hyphens in package names become underscores in code: `serde-json` → `serde_json`.",
      "`::name` always means an external crate, never a local module called `name`.",
      "No `extern crate` needed since edition 2018 (except special cases — see Expert).",
    ],
  },

  // ---------------- ADVANCED ----------------
  {
    id: "a1",
    level: "Advanced",
    title: "Scoped `use` and the test-module pattern",
    summary:
      "`use` can appear in any block. Child modules do not inherit parent imports, so test modules typically start with `use super::*;`.",
    blocks: [
      {
        file: "src/lib.rs",
        code: `use std::collections::HashMap;

fn private_helper(x: i32) -> i32 { x * 2 }

pub fn word_count(s: &str) -> HashMap<&str, usize> {
    let mut m = HashMap::new();
    for w in s.split_whitespace() { *m.entry(w).or_default() += 1; }
    m
}

pub fn render() {
    use std::fmt::Write as _;     // import only inside this fn
    let mut out = String::new();
    write!(out, "hi").unwrap();
}

#[cfg(test)]
mod tests {
    use super::*;                 // parent's items AND parent's imports (HashMap)

    #[test]
    fn helper_works() {
        assert_eq!(private_helper(2), 4);   // private is OK: tests is a child
        assert_eq!(word_count("a a")["a"], 2);
    }
}`,
      },
    ],
    points: [
      "`use super::*` also brings in names the parent imported with `use` (glob imports see them).",
      "Function-local `use` keeps rarely needed imports out of the module namespace.",
    ],
  },
  {
    id: "a2",
    level: "Advanced",
    title: "Traits must be in scope — `use Trait as _`",
    summary:
      "Method calls from a trait only work when the trait is in scope. If you need the methods but not the name, import it anonymously with `as _`.",
    blocks: [
      {
        code: `use std::io::Write as _;   // methods available, name not bound
use std::fmt::Write;       // so this one can be named Write without a clash

fn main() -> std::io::Result<()> {
    let mut out = std::io::stdout();
    out.write_all(b"hi")?;            // needs io::Write in scope

    let mut s = String::new();
    s.write_str("x").unwrap();        // fmt::Write method
    std::io::Write::flush(&mut out)?; // fully qualified call
    Ok(())
}`,
      },
    ],
    points: [
      "Error \"no method named `write_all` found\" with hint \"trait is not in scope\" → add the `use`.",
      "`as _` avoids E0252 when two traits share a name (`io::Write` vs `fmt::Write`).",
      "Fully qualified syntax `Trait::method(&x)` works without importing the trait.",
    ],
  },
  {
    id: "a3",
    level: "Advanced",
    title: "Namespaces: types, values, and macros",
    summary:
      "Rust has separate namespaces. A single `use` imports a name from every namespace where it exists, which is why tuple structs and unit structs behave specially.",
    blocks: [
      {
        code: `mod m {
    pub struct Meters(pub f64);   // type Meters + constructor fn Meters (value ns)
    pub fn len() -> usize { 0 }
    pub mod len {}                // OK: module in type ns, fn in value ns
}

use m::Meters;   // imports BOTH the type and the constructor
use m::len;      // imports BOTH the fn and the module

fn main() {
    let d: Meters = Meters(3.0);  // type position + value position
    let _ = len();
}`,
      },
    ],
    points: [
      "Type namespace: modules, structs, enums, traits, type aliases, crates.",
      "Value namespace: fns, consts, statics, tuple/unit struct constructors, local variables.",
      "Macro namespace: `macro_rules!`, proc macros, attributes, derives.",
    ],
  },
  {
    id: "a4",
    level: "Advanced",
    title: "Exporting and importing macros",
    summary:
      "`macro_rules!` macros are textually scoped by default. `#[macro_export]` places them at the crate root path; a `pub(crate) use` trick lets you import them by path within your crate.",
    blocks: [
      {
        file: "src/lib.rs (crate: mylib)",
        code: `mod macros {
    #[macro_export]                 // exported as mylib::square! (crate root!)
    macro_rules! square {
        ($x:expr) => { $x * $x };
    }

    macro_rules! twice {            // crate-internal macro
        ($e:expr) => { { $e; $e; } };
    }
    pub(crate) use twice;           // now importable by path
}

use crate::macros::twice;

pub fn demo() {
    let n = crate::square!(4);      // path-based call
    twice!(println!("{n}"));
}`,
      },
      {
        file: "user crate",
        code: `use mylib::square;        // NOT mylib::macros::square
let x = square!(3);`,
      },
    ],
    points: [
      "Inside an exported macro, use `$crate::path` so it works no matter how users renamed your crate.",
      "Derive/proc macros are imported like any item: `use serde::Serialize;` imports both the trait and the derive macro.",
    ],
  },
  {
    id: "a5",
    level: "Advanced",
    title: "The `#[path]` attribute and `include!`",
    summary:
      "`#[path = \"...\"]` overrides where a `mod` file is loaded from. Useful for generated code or platform-specific files; avoid it for normal layouts.",
    blocks: [
      {
        code: `#[cfg(unix)]
#[path = "sys/unix.rs"]
mod sys;

#[cfg(windows)]
#[path = "sys/windows.rs"]
mod sys;

// Generated code from build.rs:
mod generated {
    include!(concat!(env!("OUT_DIR"), "/bindings.rs"));
}

pub use sys::open_file;   // same API on every platform`,
      },
    ],
    points: [
      "`#[cfg]` + same module name = a clean per-platform implementation with one public path.",
      "`include!` pastes tokens textually; it does not create a module by itself.",
    ],
  },

  // ---------------- EXPERT ----------------
  {
    id: "e1",
    level: "Expert",
    title: "Name resolution order, shadowing, and ambiguity",
    summary:
      "Explicit names shadow glob imports; globs never shadow each other silently. Names also come from several preludes, all with lower priority than anything you declare.",
    blocks: [
      {
        code: `mod a { pub fn f() -> u8 { 1 } pub fn g() {} }
mod b { pub fn f() -> u8 { 2 } }

use a::*;
use b::*;

fn main() {
    g();
    // f();   // error[E0659]: f is ambiguous (glob vs glob)
}

mod fixed {
    use super::a::*;
    use super::b::f;   // explicit import shadows the glob — OK
    pub fn run() -> u8 { f() }   // 2
}

// Local names beat preludes:
struct Option;         // shadows std's prelude Option in this module
// self::Option        // be explicit when it could be ambiguous`,
      },
    ],
    points: [
      "Priority (high → low): local items and explicit `use` → glob imports → extern prelude (crate names) → tool prelude → std prelude → language prelude (primitives).",
      "Ambiguity between two globs is only an error when the name is actually used.",
      "If a local module `foo` and an external crate `foo` both exist, `foo::x` is ambiguous; disambiguate with `self::foo` or `::foo`.",
    ],
  },
  {
    id: "e2",
    level: "Expert",
    title: "Visibility rules for re-exports and public APIs",
    summary:
      "You cannot re-export something more visible than it is, and public signatures may only mention items visible enough. Use these rules to design sealed and unnameable APIs.",
    blocks: [
      {
        code: `mod inner {
    pub(crate) struct Secret;
    pub struct Visible;
}

// pub use inner::Secret;     // error[E0364/E0365]: private, cannot be re-exported
pub(crate) use inner::Secret; // OK: same visibility
pub use inner::Visible;

// --- Sealed trait: users can use it but not implement it ---
mod private { pub trait Sealed {} }

pub trait Shape: private::Sealed { fn area(&self) -> f64; }

pub struct Circle;
impl private::Sealed for Circle {}
impl Shape for Circle { fn area(&self) -> f64 { 3.14 } }
// Downstream: impl Shape for MyType fails — they cannot name private::Sealed.`,
      },
    ],
    points: [
      "\"Pub-in-private\": a `pub` item in a private module is public but unnameable from outside — reachable only via re-exports.",
      "`#[doc(inline)]` / `#[doc(no_inline)]` control how re-exports appear in rustdoc; `#[doc(hidden)]` hides semi-public items (e.g. macro support).",
      "The `unreachable_pub` lint flags `pub` items that aren't actually reachable publicly — switch them to `pub(crate)`.",
    ],
  },
  {
    id: "e3",
    level: "Expert",
    title: "The prelude pattern and facade crates",
    summary:
      "Large libraries ship a `prelude` module: a curated set of `pub use` re-exports that users glob-import in one line. Workspaces often add a facade crate re-exporting several sub-crates.",
    blocks: [
      {
        file: "my_engine/src/lib.rs",
        code: `pub mod render;
pub mod physics;
pub mod input;

pub mod prelude {
    pub use crate::render::{Mesh, Renderer};
    pub use crate::physics::{Body, World};
    pub use crate::input::Key;
}

// Facade over sub-crates in a workspace:
pub use my_engine_core as core;
pub use my_engine_math::{Vec3, Quat};`,
      },
      {
        file: "user code",
        code: `use my_engine::prelude::*;   // one line, everything common`,
      },
    ],
    points: [
      "Keep preludes small: everything in them can collide with user names through the glob.",
      "Traits are prime prelude candidates — users need them in scope for method calls.",
    ],
  },
  {
    id: "e4",
    level: "Expert",
    title: "Renaming crates, `extern crate`, and `$crate`",
    summary:
      "Crates can be renamed in Cargo.toml or in code. `extern crate` survives for sysroot crates like `alloc` in `no_std`, and `$crate` makes macros robust against renames.",
    blocks: [
      {
        file: "Cargo.toml",
        code: `[dependencies]
# Two versions of one crate, side by side:
rand_old = { package = "rand", version = "0.7" }
rand     = "0.8"`,
      },
      {
        file: "src/lib.rs",
        code: `#![no_std]
extern crate alloc;              // sysroot crates need this in no_std
extern crate self as my_crate;   // own crate nameable as my_crate:: (for derive output)

use alloc::vec::Vec;
use rand_old::Rng as OldRng;

#[macro_export]
macro_rules! make_vec {
    () => { $crate::__private::new_vec() };  // always resolves to THIS crate
}

#[doc(hidden)]
pub mod __private {
    pub fn new_vec() -> alloc::vec::Vec<u8> { alloc::vec::Vec::new() }
}`,
      },
    ],
    points: [
      "`package = \"...\"` renames at the dependency level — code sees only the new name.",
      "`extern crate foo as bar;` renames in code and adds `bar` to the extern prelude.",
      "Edition 2015 resolved `use` paths from the crate root; 2018+ resolves them like any path (relative, `crate::`, or crate name).",
    ],
  },
  {
    id: "e5",
    level: "Expert",
    title: "Designing module structure at scale",
    summary:
      "Organize by feature, keep the public surface small, and make the module tree tell a story. The module tree is your crate's table of contents.",
    blocks: [
      {
        file: "layout",
        code: `src/
├── lib.rs          // only: mod decls, pub use facade, crate docs
├── error.rs        // pub enum Error; pub type Result<T> = ...
├── config.rs
├── client.rs       // pub use builder::ClientBuilder;
├── client/
│   ├── builder.rs
│   └── retry.rs    // pub(crate) — internal policy
└── util.rs         // pub(crate) helpers, never pub`,
      },
      {
        file: "src/lib.rs",
        code: `#![warn(unreachable_pub)]

mod client;
mod config;
mod error;
mod util;

pub use client::{Client, ClientBuilder};
pub use config::Config;
pub use error::{Error, Result};`,
      },
    ],
    points: [
      "Private modules + `pub use` at the root = freedom to refactor files without semver breaks.",
      "Group by feature (`client`, `server`) rather than by kind (`structs`, `traits`).",
      "Run `cargo doc --open` and read your own API as a user would — the module tree is visible there.",
    ],
  },
];

// ---------- Small code highlighter ----------
const KEYWORDS = new Set([
  "mod", "use", "pub", "as", "crate", "self", "super", "fn", "struct", "enum", "impl",
  "trait", "let", "mut", "in", "extern", "const", "static", "Self", "for", "return",
  "match", "where", "type", "macro_rules",
]);

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

function CodeBlock({ block }: { block: Block }) {
  const theme = useHostTheme();
  const lines = block.code.split("\n");

  const renderLine = (line: string, li: number) => {
    const commentIdx = line.indexOf("//");
    const hashComment = line.trimStart().startsWith("# ");
    const codePart = hashComment ? "" : commentIdx >= 0 ? line.slice(0, commentIdx) : line;
    const comment = hashComment ? line : commentIdx >= 0 ? line.slice(commentIdx) : "";
    const parts: Node[] = [];
    const re = /("(?:[^"\\]|\\.)*")|(#!?\[[^\]]*\])|([A-Za-z_][A-Za-z0-9_]*!?)|(::)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;
    while ((m = re.exec(codePart)) !== null) {
      if (m.index > last) parts.push(codePart.slice(last, m.index));
      const tok = m[0];
      let color: string = theme.text.primary;
      if (m[1]) color = theme.text.secondary;
      else if (m[2] || m[4]) color = theme.text.tertiary;
      else if (KEYWORDS.has(tok)) color = theme.accent.primary;
      else if (tok.endsWith("!")) color = theme.text.link;
      parts.push(
        <span key={k++} style={{ color }}>
          {tok}
        </span>,
      );
      last = m.index + tok.length;
    }
    if (last < codePart.length) parts.push(codePart.slice(last));
    if (comment) {
      parts.push(
        <span key={k++} style={{ color: theme.text.tertiary, fontStyle: "italic" }}>
          {comment}
        </span>,
      );
    }
    return (
      <div key={li} style={{ minHeight: 18, whiteSpace: "pre" }}>
        {parts.length ? parts : " "}
      </div>
    );
  };

  return (
    <div
      style={{
        border: `1px solid ${theme.stroke.tertiary}`,
        borderRadius: 6,
        overflow: "hidden",
        background: theme.bg.chrome,
        minWidth: 0,
      }}
    >
      {block.file && (
        <div
          style={{
            padding: "4px 10px",
            fontSize: 11,
            color: theme.text.tertiary,
            borderBottom: `1px solid ${theme.stroke.tertiary}`,
            fontFamily: MONO,
          }}
        >
          {block.file}
        </div>
      )}
      <div
        style={{
          padding: "8px 10px",
          fontFamily: MONO,
          fontSize: 12,
          lineHeight: "18px",
          overflowX: "auto",
          color: theme.text.secondary,
        }}
      >
        {lines.map(renderLine)}
      </div>
    </div>
  );
}

// Renders `inline code` segments inside plain strings.
function Rich({ text }: { text: string }) {
  const segs = text.split(/(`[^`]+`)/g);
  return (
    <>
      {segs.map((s, i) =>
        s.startsWith("`") && s.endsWith("`") && s.length > 1 ? (
          <Code key={i}>{s.slice(1, -1)}</Code>
        ) : (
          <span key={i}>{s}</span>
        ),
      )}
    </>
  );
}

function TopicView({ topic, index }: { topic: Topic; index: number }) {
  const theme = useHostTheme();
  const sideBySide =
    topic.blocks.length > 1 && topic.blocks.every((b) => b.code.split("\n").length < 14);
  return (
    <Stack gap={10}>
      <Row gap={8} align="center">
        <span style={{ fontFamily: MONO, fontSize: 12, color: theme.text.tertiary, minWidth: 22 }}>
          {String(index + 1).padStart(2, "0")}
        </span>
        <H3 style={{ margin: 0 }}>
          <Rich text={topic.title} />
        </H3>
      </Row>
      <Text tone="secondary">
        <Rich text={topic.summary} />
      </Text>
      <Grid columns={sideBySide ? 2 : 1} gap={10}>
        {topic.blocks.map((b, i) => (
          <CodeBlock key={i} block={b} />
        ))}
      </Grid>
      <Stack gap={4}>
        {topic.points.map((p, i) => (
          <Row key={i} gap={8} align="start">
            <span style={{ color: theme.accent.primary, fontSize: 12, lineHeight: "20px" }}>—</span>
            <Text size="small">
              <Rich text={p} />
            </Text>
          </Row>
        ))}
      </Stack>
      {topic.pitfall && (
        <Callout tone="warning" title="Common pitfall">
          <Rich text={topic.pitfall} />
        </Callout>
      )}
    </Stack>
  );
}

// ---------- Interactive path explorer ----------
type ModDecl = { path: string[]; name: string; isPub: boolean };
const MODULES: ModDecl[] = [
  { path: [], name: "crate", isPub: true },
  { path: ["network"], name: "network", isPub: true },
  { path: ["network", "server"], name: "server", isPub: false },
  { path: ["network", "server", "tests"], name: "tests", isPub: false },
  { path: ["utils"], name: "utils", isPub: false },
];
type ItemDecl = { module: string[]; name: string; kind: string; vis: string };
const ITEMS: ItemDecl[] = [
  { module: [], name: "Config", kind: "struct", vis: "pub" },
  { module: ["network"], name: "connect", kind: "fn", vis: "pub" },
  { module: ["network", "server"], name: "start", kind: "fn", vis: "pub" },
  { module: ["network", "server"], name: "bind_port", kind: "fn", vis: "private" },
  { module: ["utils"], name: "log", kind: "fn", vis: "pub(crate)" },
];

const startsWith = (a: string[], prefix: string[]) =>
  prefix.length <= a.length && prefix.every((s, i) => a[i] === s);

function relativePath(from: string[], toMod: string[], item: string) {
  let k = 0;
  while (k < from.length && k < toMod.length && from[k] === toMod[k]) k++;
  const ups = from.length - k;
  const rest = [...toMod.slice(k), item];
  if (ups === 0) return rest.join("::");
  return [...Array(ups).fill("super"), ...rest].join("::");
}

function accessError(from: string[], item: ItemDecl): string | null {
  for (let i = 1; i <= item.module.length; i++) {
    const modPath = item.module.slice(0, i);
    const decl = MODULES.find((m) => m.path.join("::") === modPath.join("::"));
    if (decl && !decl.isPub && !startsWith(from, modPath.slice(0, -1))) {
      return `module ${decl.name} is private`;
    }
  }
  if (item.vis === "private" && !startsWith(from, item.module)) {
    return `fn ${item.name} is private`;
  }
  return null;
}

function PathExplorer() {
  const theme = useHostTheme();
  const [cur, setCur] = useCanvasState<string>("explorer-module", "utils");
  const curPath = cur === "" ? [] : cur.split("::");

  return (
    <Card>
      <CardHeader trailing={<Text size="small" tone="tertiary">Click a module to stand in it</Text>}>
        Interactive path explorer
      </CardHeader>
      <CardBody>
        <Grid columns="250px 1fr" gap={20}>
          <Stack gap={2}>
            <Text size="small" tone="tertiary" style={{ marginBottom: 4 }}>
              Module tree
            </Text>
            {MODULES.map((m) => {
              const key = m.path.join("::");
              const active = key === cur;
              return (
                <div
                  key={key}
                  onClick={() => setCur(key)}
                  style={{
                    cursor: "pointer",
                    padding: "3px 8px",
                    paddingLeft: 8 + m.path.length * 16,
                    borderRadius: 4,
                    fontFamily: MONO,
                    fontSize: 12,
                    background: active ? theme.fill.secondary : "transparent",
                    color: active ? theme.accent.primary : theme.text.primary,
                  }}
                >
                  {m.path.length === 0 ? "crate" : `${m.isPub ? "pub mod" : "mod"} ${m.name}`}
                  {ITEMS.filter((it) => it.module.join("::") === key).map((it) => (
                    <div key={it.name} style={{ paddingLeft: 16, color: theme.text.tertiary }}>
                      {it.vis === "private" ? "" : it.vis + " "}
                      {it.kind} {it.name}
                    </div>
                  ))}
                </div>
              );
            })}
          </Stack>
          <Stack gap={10}>
            <Text size="small">
              You are in <Code>{cur === "" ? "crate" : `crate::${cur}`}</Code>. How to reach each item:
            </Text>
            <Table
              headers={["Item", "Absolute path", "Relative path", "Accessible?"]}
              rows={ITEMS.map((it) => {
                const err = accessError(curPath, it);
                return [
                  <Code key="n">{it.name}</Code>,
                  <Code key="a">{["crate", ...it.module, it.name].join("::")}</Code>,
                  <Code key="r">{relativePath(curPath, it.module, it.name)}</Code>,
                  err ? (
                    <Text key="e" size="small" tone="secondary">
                      E0603: {err}
                    </Text>
                  ) : (
                    <Pill key="ok" tone="success" size="sm">
                      yes
                    </Pill>
                  ),
                ];
              })}
              rowTone={ITEMS.map((it) => (accessError(curPath, it) ? "warning" : undefined))}
            />
            <Text size="small" tone="tertiary">
              Rule: a private item is visible in the module that declares it and in all of that module's
              descendants. Stand in <Code>tests</Code> — it can reach the private <Code>bind_port</Code>, while{" "}
              <Code>utils</Code> cannot even see the private <Code>server</Code> module.
            </Text>
          </Stack>
        </Grid>
      </CardBody>
    </Card>
  );
}

// ---------- Page ----------
export default function RustModulesGuide() {
  const theme = useHostTheme();
  const [level, setLevel] = useCanvasState<string>("level", "Beginner");

  const concepts: { kw: string; title: string; desc: string }[] = [
    { kw: "mod", title: "Declares a module", desc: "Creates a named scope in the crate's tree. `mod x;` loads it from x.rs." },
    { kw: "a::b::c", title: "Path", desc: "The address of an item. Starts at `crate`, `self`, `super`, or a crate name." },
    { kw: "use", title: "Creates a shortcut", desc: "Binds a local name to a path. `pub use` re-exports it." },
    { kw: "as", title: "Renames", desc: "Gives an import a different local name; `as _` imports a trait anonymously." },
  ];

  const errorRows: string[][] = [
    ["E0432", "Unresolved import", "Check spelling, add `crate::`, declare the `mod`, or add the dependency"],
    ["E0433", "Failed to resolve a path segment", "Missing `mod x;` declaration or `use` in this module"],
    ["E0603", "Item or module is private", "Add `pub` / `pub(crate)` on every segment of the path"],
    ["E0252", "Name imported twice", "Rename one with `as`, or import the parent modules"],
    ["E0659", "Ambiguous name (e.g. two globs)", "Import the name explicitly or use a full path"],
    ["E0364 / E0365", "Re-exporting a private item", "Lower the `pub use` visibility or raise the item's"],
    ["E0583", "File not found for module", "Create `x.rs` or `x/mod.rs` next to the parent file"],
    ["E0599", "Method not found: trait not in scope", "`use the::Trait;` or `use the::Trait as _;`"],
  ];

  return (
    <Stack gap={28} style={{ padding: 4, maxWidth: 1100 }}>
      <Stack gap={8}>
        <H1>Rust modules: mod, paths, use, as</H1>
        <Text tone="secondary">
          From beginner to expert. The module system boils down to four ideas: a tree of modules, paths into it,
          privacy rules about who may follow a path, and shortcuts to paths.
        </Text>
      </Stack>

      <Grid columns={4} gap={20}>
        {concepts.map((c) => (
          <Stack key={c.kw} gap={6} style={{ borderTop: `2px solid ${theme.accent.primary}`, paddingTop: 10 }}>
            <span style={{ fontFamily: MONO, fontSize: 15, color: theme.accent.primary }}>{c.kw}</span>
            <Text weight="semibold">{c.title}</Text>
            <Text size="small" tone="secondary">
              <Rich text={c.desc} />
            </Text>
          </Stack>
        ))}
      </Grid>

      <Callout tone="info" title="Mental model: a filesystem">
        <Rich text="`crate` is `/`, modules are folders, items are files, `::` is `/`, `self` is `.`, `super` is `..`, `use` is a symlink, `as` names the symlink differently, and `pub` is the read permission." />
      </Callout>

      <PathExplorer />

      <Stack gap={14}>
        <Row justify="space-between" align="center" wrap>
          <H2 style={{ margin: 0 }}>Learning path</H2>
          <Row gap={6}>
            {["All", ...LEVELS].map((l) => (
              <Pill key={l} active={level === l} onClick={() => setLevel(l)}>
                {l === "All" ? "All" : `${l} · ${TOPICS.filter((t) => t.level === l).length}`}
              </Pill>
            ))}
          </Row>
        </Row>
        <Divider />
        {LEVELS.filter((l) => level === "All" || level === l).map((l) => (
          <Stack key={l} gap={26}>
            {level === "All" && (
              <Text
                weight="semibold"
                tone="tertiary"
                size="small"
                style={{ textTransform: "uppercase", letterSpacing: 1 }}
              >
                {l}
              </Text>
            )}
            {TOPICS.filter((t) => t.level === l).map((t) => (
              <TopicView key={t.id} topic={t} index={TOPICS.indexOf(t)} />
            ))}
          </Stack>
        ))}
      </Stack>

      <Divider />

      <H2 style={{ margin: 0 }}>Cheat sheets</H2>
      <Grid columns={2} gap={20}>
        <Stack gap={8}>
          <H3 style={{ margin: 0 }}>Path prefixes</H3>
          <Table
            headers={["Prefix", "Starts at"]}
            rows={[
              ["crate::", "Root of the current crate"],
              ["self::", "Current module"],
              ["super::", "Parent module"],
              ["name::", "Local item name, else external crate name"],
              ["::name::", "External crate only"],
              ["$crate::", "Defining crate (inside macro_rules)"],
            ].map(([a, b]) => [<Code key="a">{a}</Code>, b])}
          />
        </Stack>
        <Stack gap={8}>
          <H3 style={{ margin: 0 }}>Visibility</H3>
          <Table
            headers={["Modifier", "Visible in"]}
            rows={[
              ["(none)", "Declaring module + its descendants"],
              ["pub(self)", "Same as none"],
              ["pub(super)", "Parent module + its descendants"],
              ["pub(in path)", "The given ancestor + its descendants"],
              ["pub(crate)", "Whole current crate"],
              ["pub", "Everywhere the path is reachable"],
            ].map(([a, b]) => [<Code key="a">{a}</Code>, b])}
          />
        </Stack>
      </Grid>

      <Stack gap={8}>
        <H3 style={{ margin: 0 }}>Compiler errors you will meet</H3>
        <Table
          headers={["Error", "Meaning", "Typical fix"]}
          rows={errorRows.map(([code, meaning, fix]) => [
            <Code key="c">{code}</Code>,
            meaning,
            <Text key="f" size="small">
              <Rich text={fix} />
            </Text>,
          ])}
        />
      </Stack>
    </Stack>
  );
}
