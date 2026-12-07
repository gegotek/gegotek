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
    title: "What a lifetime is",
    summary:
      "A lifetime is the region of code during which a reference is valid. The borrow checker proves that every reference ends before the value it points to is dropped. Lifetimes exist only at compile time — they never change when anything is freed.",
    blocks: [
      {
        code: `fn main() {
    let r;                   // ---------+-- 'r
    {                        //          |
        let x = 5;           // -+-- 'x  |
        r = &x;              //  |       |   borrow of x stored in r
    }                        // -+       |   x dropped here
    println!("{r}");         //          |   error[E0597]: x does not live long enough
}                            // ---------+`,
      },
      {
        code: `fn main() {
    let x = 5;               // ---------+-- 'x
    let r = &x;              // -+-- 'r  |
    println!("{r}");         //  |       |   OK: 'r is inside 'x
}                            // -+-------+`,
      },
    ],
    points: [
      "Rule of thumb: a reference must not outlive its referent.",
      "Every reference `&T` has a lifetime, even when you never write it — the compiler infers most of them.",
      "Lifetime names start with an apostrophe: `'a`, `'input`, `'static`.",
    ],
  },
  {
    id: "b2",
    level: "Beginner",
    title: "Borrowing rules and non-lexical lifetimes (NLL)",
    summary:
      "At any point you may have either many shared borrows (`&T`) or exactly one mutable borrow (`&mut T`). A borrow lasts from its creation until its LAST USE, not until the end of the block.",
    blocks: [
      {
        code: `let mut v = vec![1, 2, 3];

let first = &v[0];        // shared borrow starts
println!("{first}");      // ...and ends here (last use)

v.push(4);                // OK: mutable borrow, no shared borrow alive
println!("{v:?}");`,
      },
      {
        code: `let mut v = vec![1, 2, 3];

let first = &v[0];        // shared borrow starts
v.push(4);                // error[E0502]: cannot borrow v as mutable
println!("{first}");      // ...because first is still used here

// Why: push may reallocate, leaving first dangling.`,
      },
    ],
    points: [
      "NLL (since Rust 2018) made borrows end at last use — many old \"fights with the borrow checker\" disappeared.",
      "Shared XOR mutable is what prevents data races and iterator invalidation.",
      "Values that implement Drop are \"used\" at the end of their scope, which can extend a borrow they hold.",
    ],
  },
  {
    id: "b3",
    level: "Beginner",
    title: "Lifetime annotations in function signatures",
    summary:
      "When a function returns a reference, the compiler must know which input it borrows from. `<'a>` declares a lifetime parameter; using it on inputs and output states the relationship.",
    blocks: [
      {
        code: `// error[E0106]: missing lifetime specifier
// fn longest(a: &str, b: &str) -> &str { ... }

fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}

fn main() {
    let s1 = String::from("long string");
    {
        let s2 = String::from("xyz");
        let res = longest(&s1, &s2);   // 'a = overlap of s1 and s2
        println!("{res}");             // OK: used while both alive
    }
}`,
      },
    ],
    points: [
      "Read `<'a>` as: \"for some region 'a where both inputs are valid, the output is valid too\".",
      "In practice the output is valid only as long as the SHORTER-lived input.",
      "Annotations describe relationships that already exist; they never make data live longer.",
    ],
    pitfall:
      "Tying everything to one `'a` is over-constraining when the output only depends on one input. Use `fn first<'a>(a: &'a str, b: &str) -> &'a str` so `b` is free.",
  },
  {
    id: "b4",
    level: "Beginner",
    title: "Lifetime elision: why you rarely write them",
    summary:
      "Three rules let the compiler fill in lifetimes in signatures. You only annotate when the rules leave the output ambiguous.",
    blocks: [
      {
        code: `// Rule 1: every reference parameter gets its own lifetime
fn print(a: &str, b: &str)          // fn print<'a, 'b>(a: &'a str, b: &'b str)

// Rule 2: exactly one input lifetime -> it is used for all outputs
fn trim(s: &str) -> &str            // fn trim<'a>(s: &'a str) -> &'a str

// Rule 3: &self / &mut self -> outputs get self's lifetime
impl Parser {
    fn peek(&self, n: usize) -> &str  // output borrows from self
}

// No rule applies -> you must annotate:
fn pick(a: &str, b: &str) -> &str   // error[E0106]`,
      },
    ],
    points: [
      "Elision is pure shorthand — the elided version and the written version are identical to the compiler.",
      "Rule 3 is a guess: if a method's output borrows from an argument rather than `self`, write it out.",
    ],
  },
  {
    id: "b5",
    level: "Beginner",
    title: "You cannot return a reference to a local",
    summary:
      "A local value is dropped when the function returns, so a reference to it would dangle. No annotation fixes this — return an owned value instead.",
    blocks: [
      {
        code: `fn make_greeting<'a>(name: &str) -> &'a str {
    let s = format!("Hello, {name}");
    &s      // error[E0515]: returns a reference to data owned by the function
}

// Fix: return the owned value
fn make_greeting_fixed(name: &str) -> String {
    format!("Hello, {name}")
}

// Also an error — temporary dropped at end of statement:
let s: &str = String::from("hi").as_str();  // error[E0716]
println!("{s}");`,
      },
    ],
    points: [
      "Returning references only works when they point into the inputs (or into `'static` data).",
      "If the compiler suggests adding `'static` here, that is almost never the fix — return owned data.",
    ],
  },

  // ---------------- INTERMEDIATE ----------------
  {
    id: "i1",
    level: "Intermediate",
    title: "Structs that hold references",
    summary:
      "A struct that stores a reference must declare a lifetime parameter. The struct instance can then never outlive the data it borrows.",
    blocks: [
      {
        code: `struct Excerpt<'a> {
    part: &'a str,
}

fn main() {
    let novel = String::from("Call me Ishmael. Some years ago...");
    let first = novel.split('.').next().unwrap();
    let e = Excerpt { part: first };    // e borrows novel
    println!("{}", e.part);
    // drop(novel);                     // error[E0505]: move out while borrowed
}`,
      },
      {
        code: `// Often simpler: own the data, no lifetime needed
struct OwnedExcerpt {
    part: String,
}

// Rule of thumb:
//  - short-lived views, parsers, iterators -> borrow (<'a>)
//  - long-lived state, data sent to threads -> own`,
      },
    ],
    points: [
      "`Excerpt<'a>` reads: \"an Excerpt that is valid for at most 'a\".",
      "Borrowing structs are great for zero-copy parsing; owned structs are easier to store and move around.",
    ],
  },
  {
    id: "i2",
    level: "Intermediate",
    title: "Lifetimes in impl blocks and methods",
    summary:
      "Declare the struct's lifetime on the impl. Methods can then choose to return data tied to the struct's borrow (`'a`) or to the method's borrow of `self`.",
    blocks: [
      {
        code: `struct Parser<'a> {
    input: &'a str,
    pos: usize,
}

impl<'a> Parser<'a> {
    fn new(input: &'a str) -> Self { Parser { input, pos: 0 } }

    // Tied to &self (elision rule 3): result dies with this borrow of the parser
    fn rest(&self) -> &str { &self.input[self.pos..] }

    // Tied to 'a: result can outlive the parser itself
    fn next_word(&mut self) -> Option<&'a str> {
        let s = &self.input[self.pos..];
        let s = s.trim_start();
        if s.is_empty() { return None; }
        let end = s.find(' ').unwrap_or(s.len());
        self.pos = self.input.len() - s.len() + end;
        Some(&s[..end])
    }
}`,
      },
    ],
    points: [
      "Returning `&'a str` instead of `&str` lets callers keep the words after the parser is dropped or mutated.",
      "This is the single most useful lifetime trick for parsers and tokenizers.",
    ],
  },
  {
    id: "i3",
    level: "Intermediate",
    title: "Multiple lifetime parameters",
    summary:
      "Use separate lifetimes when references come from unrelated sources. This gives callers more freedom than forcing everything into one `'a`.",
    blocks: [
      {
        code: `struct Context<'cfg, 'buf> {
    config: &'cfg Config,     // lives for the whole program run
    buffer: &'buf [u8],       // a short-lived request buffer
}

impl<'cfg, 'buf> Context<'cfg, 'buf> {
    fn name(&self) -> &'cfg str { &self.config.name }  // outlives the buffer
}

fn split_first<'a, 'b>(text: &'a str, sep: &'b str) -> &'a str {
    text.split(sep).next().unwrap_or("")   // result only tied to text
}`,
      },
    ],
    points: [
      "Descriptive names (`'cfg`, `'input`, `'de`) make complex signatures readable.",
      "If two lifetimes are always equal in practice, merge them — fewer parameters is easier to use.",
    ],
  },
  {
    id: "i4",
    level: "Intermediate",
    title: "`'static`: two different meanings",
    summary:
      "`&'static T` is a reference valid for the whole program. `T: 'static` is a bound meaning \"T contains no non-static borrows\" — owned types like `String` satisfy it.",
    blocks: [
      {
        code: `let s: &'static str = "hello";         // literal baked into the binary
static VERSION: &str = "1.0";           // statics are 'static
let leaked: &'static mut Vec<u8> = Box::leak(Box::new(vec![]));

fn spawn_job<T: Send + 'static>(data: T) {
    std::thread::spawn(move || drop(data));
}

spawn_job(String::from("ok"));          // OK: String owns its data
let local = String::from("x");
// spawn_job(&local);                   // error: &local is not 'static`,
      },
    ],
    points: [
      "`T: 'static` does NOT mean \"lives forever\"; it means \"could live forever if kept\".",
      "Threads require `'static` because they can outlive the caller's stack frame. Use `std::thread::scope` to borrow locals instead.",
    ],
    pitfall:
      "Seeing \"argument requires that it is borrowed for 'static\"? The fix is usually to move owned data (`clone`, `Arc`, `move` closure), not to add `'static` annotations.",
  },
  {
    id: "i5",
    level: "Intermediate",
    title: "The anonymous lifetime `'_` and `impl Trait + '_`",
    summary:
      "`'_` means \"infer this lifetime\". Use it to make hidden borrows visible in signatures and to skip naming lifetimes on impl blocks.",
    blocks: [
      {
        code: `struct Doc { text: String }

impl Doc {
    // '_ makes the borrow in Iter visible (lint: elided_lifetimes_in_paths)
    fn bytes(&self) -> std::slice::Iter<'_, u8> { self.text.as_bytes().iter() }

    // Returned iterator borrows self
    fn words(&self) -> impl Iterator<Item = &str> + '_ {
        self.text.split_whitespace()
    }
}

impl std::fmt::Display for Excerpt<'_> {   // no need to name the lifetime
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{}", self.part)
    }
}`,
      },
    ],
    points: [
      "`'_` is not a new lifetime; it follows the same elision rules.",
      "In edition 2024 `impl Trait` in return position captures all in-scope lifetimes automatically, so `+ '_` is often unnecessary there.",
    ],
  },

  // ---------------- ADVANCED ----------------
  {
    id: "a1",
    level: "Advanced",
    title: "Lifetime bounds: `'a: 'b` and `T: 'a`",
    summary:
      "`'a: 'b` reads \"'a outlives 'b\". `T: 'a` means every reference inside `T` lives at least as long as `'a`.",
    blocks: [
      {
        code: `// 'long must outlive 'short
fn shorten<'long: 'short, 'short>(s: &'long str) -> &'short str { s }

// A reference to T needs T's borrows to outlive the reference
struct Ref<'a, T: 'a> {
    inner: &'a T,          // T: 'a is usually inferred since 2018
}

// Common in generic code holding borrows
fn store<'a, T>(slot: &mut Option<&'a T>, value: &'a T)
where
    T: std::fmt::Debug + 'a,
{
    *slot = Some(value);
}`,
      },
    ],
    points: [
      "Every lifetime outlives itself: `'a: 'a` is always true.",
      "`'static: 'a` holds for every `'a`.",
      "Implied bounds: the compiler infers bounds from types in the signature (e.g. `&'a T` implies `T: 'a`).",
    ],
  },
  {
    id: "a2",
    level: "Advanced",
    title: "Trait objects and their default lifetime",
    summary:
      "Every `dyn Trait` has a lifetime bound. `Box<dyn Trait>` defaults to `'static`, which is why boxing a closure that borrows something fails until you add `+ 'a`.",
    blocks: [
      {
        code: `// Box<dyn Fn()> == Box<dyn Fn() + 'static>
fn make_printer(s: &str) -> Box<dyn Fn() + '_> {
    Box::new(move || println!("{s}"))   // closure borrows s
}

// &'a dyn Trait defaults to &'a (dyn Trait + 'a)
fn show(items: &[&dyn std::fmt::Debug]) {
    for i in items { println!("{i:?}"); }
}

struct Handlers<'a> {
    list: Vec<Box<dyn FnMut(u32) + 'a>>,   // handlers may borrow locals
}`,
      },
    ],
    points: [
      "Defaults: `Box<dyn T>` → `'static`; `&'a dyn T` → `'a`; `Arc<dyn T>` → `'static`.",
      "Error \"... must be valid for the static lifetime\" on a `Box<dyn ...>` → add `+ 'a` / `+ '_`.",
    ],
  },
  {
    id: "a3",
    level: "Advanced",
    title: "Iterators that borrow",
    summary:
      "An iterator struct can yield references into the data it walks. Tie `Item` to the struct's lifetime so items outlive each `next()` call.",
    blocks: [
      {
        code: `struct Words<'a> {
    rest: &'a str,
}

impl<'a> Iterator for Words<'a> {
    type Item = &'a str;          // items borrow the original text, not the iterator

    fn next(&mut self) -> Option<&'a str> {
        let s = self.rest.trim_start();
        if s.is_empty() { return None; }
        let end = s.find(' ').unwrap_or(s.len());
        let (word, rest) = s.split_at(end);
        self.rest = rest;
        Some(word)
    }
}

let text = String::from("zero copy parsing");
let all: Vec<&str> = Words { rest: &text }.collect();   // items outlive the iterator`,
      },
    ],
    points: [
      "The standard `Iterator` trait can't yield items that borrow from the iterator itself — see GATs in Expert.",
      "`iter()` returns `Iter<'_, T>` for exactly this reason: items borrow the collection.",
    ],
  },
  {
    id: "a4",
    level: "Advanced",
    title: "Closures and higher-ranked trait bounds (`for<'a>`)",
    summary:
      "`for<'a>` means \"for every lifetime 'a\". It is needed when a closure must accept references with lifetimes the caller cannot name — such as borrows of locals created inside the callee.",
    blocks: [
      {
        code: `fn with_trimmed<F>(f: F)
where
    F: for<'a> Fn(&'a str) -> &'a str,   // works for ANY input lifetime
{
    let owned = String::from("  local data  ");
    println!("{}", f(owned.trim()));     // 'a = a borrow of a local here
}

with_trimmed(|s| &s[..3]);

// Sugar: Fn(&str) -> &str already means for<'a> Fn(&'a str) -> &'a str
fn apply(f: impl Fn(&str) -> &str) {}`,
      },
    ],
    points: [
      "You mostly see HRTBs written explicitly in `where` clauses on traits, e.g. `for<'de> Deserialize<'de>` (serde's `DeserializeOwned`).",
      "Closures that return a reference to their argument sometimes need a helper fn to get the right higher-ranked signature.",
    ],
  },
  {
    id: "a5",
    level: "Advanced",
    title: "Runtime borrows: `RefCell`, guards, and scoped threads",
    summary:
      "Some patterns can't be proven at compile time. `RefCell` moves the shared-XOR-mutable check to runtime, and its guard types (`Ref<'_, T>`) still carry lifetimes.",
    blocks: [
      {
        code: `use std::cell::RefCell;

let cell = RefCell::new(vec![1, 2]);
{
    let r = cell.borrow();           // Ref<'_, Vec<i32>>
    // let w = cell.borrow_mut();    // compiles, but PANICS: already borrowed
    println!("{:?}", *r);
}                                    // guard dropped -> borrow released
cell.borrow_mut().push(3);

// Borrow locals from threads safely:
let mut data = vec![1, 2, 3];
std::thread::scope(|s| {
    s.spawn(|| println!("{data:?}"));   // no 'static needed
});
data.push(4);`,
      },
    ],
    points: [
      "Guards can't escape the cell's borrow: `fn get(&self) -> Ref<'_, T>` is fine, returning `&T` from inside one is not.",
      "`Rc<RefCell<T>>` / `Arc<Mutex<T>>` trade compile-time lifetimes for shared ownership + runtime checks.",
    ],
  },

  // ---------------- EXPERT ----------------
  {
    id: "e1",
    level: "Expert",
    title: "Subtyping and variance",
    summary:
      "If `'long: 'short`, then `&'long T` is a subtype of `&'short T` and can be used in its place (covariance). `&mut T` is INVARIANT in `T`, which explains many confusing errors.",
    blocks: [
      {
        code: `// Covariance: a longer borrow can shrink to a shorter one
fn shrink<'a>(s: &'static str) -> &'a str { s }   // OK

// Invariance of &mut T: T must match exactly
fn assign<T>(slot: &mut T, value: T) { *slot = value; }

let mut s: &'static str = "hello";
{
    let local = String::from("temp");
    assign(&mut s, &local);   // error: local does not live long enough
}                             // T = &'static str, can't shrink through &mut
println!("{s}");              // otherwise s would now dangle`,
      },
    ],
    points: [
      "Covariant: `&'a T`, `Box<T>`, `Vec<T>`, `fn() -> T`.",
      "Invariant: `&mut T`, `Cell<T>`, `RefCell<T>`, `UnsafeCell<T>`.",
      "Contravariant: function arguments — `fn(T)` (rare in practice).",
      "Your own struct's variance is computed from its fields; use `PhantomData` to choose it explicitly.",
    ],
  },
  {
    id: "e2",
    level: "Expert",
    title: "Self-referential structs and how to avoid them",
    summary:
      "A struct can't hold a reference into its own field: moving the struct would move the data and invalidate the reference. Rust has no safe lifetime for \"myself\".",
    blocks: [
      {
        code: `// Does NOT work:
struct Doc<'a> {
    text: String,
    first_word: &'a str,   // wants to point into text
}

// Option 1: store indices / ranges instead of references
struct DocIdx {
    text: String,
    first_word: std::ops::Range<usize>,
}
impl DocIdx {
    fn first_word(&self) -> &str { &self.text[self.first_word.clone()] }
}

// Option 2: split owner and view into two values
struct Owner { text: String }
struct View<'a> { first_word: &'a str }

// Option 3: Pin + unsafe, or crates like ouroboros / self_cell`,
      },
    ],
    points: [
      "Indices (or arena handles like `slotmap` keys) are the idiomatic answer for graphs and trees with back-references.",
      "`async fn` futures are self-referential internally — that is why they need `Pin`.",
    ],
  },
  {
    id: "e3",
    level: "Expert",
    title: "Generic associated types (GATs): lending iterators",
    summary:
      "GATs let an associated type take a lifetime parameter, so a trait method can return something that borrows from `&mut self` — impossible with plain `Iterator`.",
    blocks: [
      {
        code: `trait LendingIterator {
    type Item<'a> where Self: 'a;
    fn next<'a>(&'a mut self) -> Option<Self::Item<'a>>;
}

struct WindowsMut<'t> {
    slice: &'t mut [u8],
    start: usize,
}

impl<'t> LendingIterator for WindowsMut<'t> {
    type Item<'a> = &'a mut [u8] where Self: 'a;

    fn next<'a>(&'a mut self) -> Option<&'a mut [u8]> {
        let w = self.slice.get_mut(self.start..self.start + 2)?;
        self.start += 1;
        Some(w)              // overlapping mutable windows, one at a time
    }
}`,
      },
    ],
    points: [
      "Each item must be dropped before calling `next` again — exactly what the `&'a mut self` borrow enforces.",
      "The `where Self: 'a` clause is required so the item can't outlive the iterator.",
    ],
  },
  {
    id: "e4",
    level: "Expert",
    title: "`PhantomData` and lifetimes in unsafe code",
    summary:
      "Raw pointers carry no lifetime. When you wrap them, add `PhantomData<&'a T>` so the compiler tracks the borrow and computes the right variance and drop behavior.",
    blocks: [
      {
        code: `use std::marker::PhantomData;

pub struct RawSlice<'a, T> {
    ptr: *const T,
    len: usize,
    _borrow: PhantomData<&'a T>,   // "acts like it holds &'a T"
}

impl<'a, T> RawSlice<'a, T> {
    pub fn new(s: &'a [T]) -> Self {
        RawSlice { ptr: s.as_ptr(), len: s.len(), _borrow: PhantomData }
    }
    pub fn get(&self, i: usize) -> Option<&'a T> {
        if i < self.len { unsafe { Some(&*self.ptr.add(i)) } } else { None }
    }
}

// PhantomData<&'a mut T>   -> invariant in T, like &mut
// PhantomData<fn(&'a ())> -> contravariant in 'a`,
      },
    ],
    points: [
      "Without the marker, `RawSlice` would be valid forever and `get` could return dangling references — undefined behavior.",
      "Unsafe code is responsible for upholding the lifetimes it claims; the compiler trusts your signatures.",
    ],
  },
  {
    id: "e5",
    level: "Expert",
    title: "`impl Trait` capture rules and precise capturing (`use<..>`)",
    summary:
      "A returned `impl Trait` may capture lifetimes from the signature. Since edition 2024 it captures ALL in-scope lifetimes by default; `+ use<..>` (Rust 1.82+) lists exactly what it captures.",
    blocks: [
      {
        code: `// Edition 2024: captures the lifetime of v implicitly
fn evens(v: &[u32]) -> impl Iterator<Item = &u32> {
    v.iter().filter(|x| *x % 2 == 0)
}

// The result does NOT borrow v -> opt out with use<>
fn indices(v: &[u32]) -> impl Iterator<Item = usize> + use<> {
    0..v.len()
}

let mut data = vec![1, 2, 3];
let idx = indices(&data);
data.push(4);              // OK: idx holds no borrow of data
for i in idx { println!("{i}"); }`,
      },
    ],
    points: [
      "Edition 2021 captured only lifetimes that appear in the bounds, which is why `+ '_` was needed so often.",
      "Over-capturing makes callers' borrows last longer than necessary; `use<..>` narrows it.",
    ],
  },
];

// ---------- Code highlighter ----------
const KEYWORDS = new Set([
  "mod", "use", "pub", "as", "crate", "self", "super", "fn", "struct", "enum", "impl",
  "trait", "let", "mut", "in", "extern", "const", "static", "Self", "for", "return",
  "match", "where", "type", "move", "unsafe", "if", "else", "dyn", "Some", "None",
]);

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

function CodeBlock({ block }: { block: Block }) {
  const theme = useHostTheme();
  const lines = block.code.split("\n");

  const renderLine = (line: string, li: number) => {
    const commentIdx = line.indexOf("//");
    const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
    const comment = commentIdx >= 0 ? line.slice(commentIdx) : "";
    const parts: Node[] = [];
    const re = /("(?:[^"\\]|\\.)*")|('[A-Za-z_][A-Za-z0-9_]*(?!'))|(#!?\[[^\]]*\])|([A-Za-z_][A-Za-z0-9_]*!?)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;
    while ((m = re.exec(codePart)) !== null) {
      if (m.index > last) parts.push(codePart.slice(last, m.index));
      const tok = m[0];
      let color: string = theme.text.primary;
      let weight: number | undefined;
      if (m[1]) color = theme.text.secondary;
      else if (m[2]) {
        color = theme.category.orange;
        weight = 600;
      } else if (m[3]) color = theme.text.tertiary;
      else if (KEYWORDS.has(tok)) color = theme.accent.primary;
      else if (tok.endsWith("!")) color = theme.text.link;
      parts.push(
        <span key={k++} style={{ color, fontWeight: weight }}>
          {tok}
        </span>,
      );
      last = m.index + tok.length;
    }
    if (last < codePart.length) parts.push(codePart.slice(last));
    if (comment) {
      const isErr = /error/.test(comment);
      parts.push(
        <span
          key={k++}
          style={{ color: isErr ? theme.category.red : theme.text.tertiary, fontStyle: "italic" }}
        >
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
    topic.blocks.length > 1 && topic.blocks.every((b) => b.code.split("\n").length < 16);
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

// ---------- Interactive borrow timeline ----------
type BarKind = "owner" | "shared" | "mut" | "region";
type Bar = { label: string; kind: BarKind; from: number; to: number; owner?: string };
type Scenario = {
  id: string;
  name: string;
  ok: boolean;
  lines: string[];
  bars: Bar[];
  errorLine?: number;
  verdict: string;
  explain: string;
};

const SCENARIOS: Scenario[] = [
  {
    id: "dangle",
    name: "Dangling reference",
    ok: false,
    lines: ["let r;", "{", "    let x = 5;", "    r = &x;", "}", 'println!("{r}");'],
    bars: [
      { label: "x", kind: "owner", from: 2, to: 4 },
      { label: "&x (in r)", kind: "shared", from: 3, to: 5, owner: "x" },
    ],
    errorLine: 4,
    verdict: "error[E0597]: x does not live long enough",
    explain:
      "The borrow `&x` is still needed on line 6, but `x` is dropped at the closing brace on line 5. The borrow bar sticks out past the owner bar.",
  },
  {
    id: "nll-ok",
    name: "Borrow ends at last use",
    ok: true,
    lines: [
      "let mut v = vec![1];",
      "let first = &v[0];",
      'println!("{first}");',
      "v.push(2);",
      'println!("{v:?}");',
    ],
    bars: [
      { label: "v", kind: "owner", from: 0, to: 4 },
      { label: "&v (first)", kind: "shared", from: 1, to: 2, owner: "v" },
      { label: "&mut v", kind: "mut", from: 3, to: 3, owner: "v" },
    ],
    verdict: "Compiles",
    explain:
      "Thanks to non-lexical lifetimes, the shared borrow `first` ends at its last use on line 3, so the mutable borrow on line 4 does not overlap it.",
  },
  {
    id: "nll-err",
    name: "Shared + mutable overlap",
    ok: false,
    lines: ["let mut v = vec![1];", "let first = &v[0];", "v.push(2);", 'println!("{first}");'],
    bars: [
      { label: "v", kind: "owner", from: 0, to: 3 },
      { label: "&v (first)", kind: "shared", from: 1, to: 3, owner: "v" },
      { label: "&mut v", kind: "mut", from: 2, to: 2, owner: "v" },
    ],
    errorLine: 2,
    verdict: "error[E0502]: cannot borrow v as mutable because it is also borrowed as immutable",
    explain:
      "`first` is used on line 4, so its shared borrow spans line 3 where `push` needs `&mut v`. `push` could reallocate and leave `first` dangling.",
  },
  {
    id: "longest-ok",
    name: "longest<'a>: used in time",
    ok: true,
    lines: [
      'let s1 = String::from("long");',
      "{",
      '    let s2 = String::from("xyz");',
      "    let res = longest(&s1, &s2);",
      '    println!("{res}");',
      "}",
    ],
    bars: [
      { label: "s1", kind: "owner", from: 0, to: 5 },
      { label: "s2", kind: "owner", from: 2, to: 5 },
      { label: "'a (res)", kind: "region", from: 3, to: 4, owner: "s2" },
    ],
    verdict: "Compiles",
    explain:
      "`'a` must fit inside both `s1` and `s2`. The result is used only on line 5, while both strings are still alive.",
  },
  {
    id: "longest-err",
    name: "longest<'a>: used too late",
    ok: false,
    lines: [
      'let s1 = String::from("long");',
      "let res;",
      "{",
      '    let s2 = String::from("xyz");',
      "    res = longest(&s1, &s2);",
      "}",
      'println!("{res}");',
    ],
    bars: [
      { label: "s1", kind: "owner", from: 0, to: 6 },
      { label: "s2", kind: "owner", from: 3, to: 5 },
      { label: "'a (res)", kind: "region", from: 4, to: 6, owner: "s2" },
    ],
    errorLine: 5,
    verdict: "error[E0597]: s2 does not live long enough",
    explain:
      "The signature says the result lives no longer than BOTH inputs. `res` is used on line 7, but `s2` is dropped on line 6. It does not matter that `s1` happens to be longer at runtime.",
  },
  {
    id: "struct",
    name: "Struct borrowing data",
    ok: false,
    lines: [
      'let text = String::from("a. b");',
      "let ex = Excerpt { part: &text[..1] };",
      "drop(text);",
      'println!("{}", ex.part);',
    ],
    bars: [
      { label: "text", kind: "owner", from: 0, to: 2 },
      { label: "Excerpt<'a>", kind: "shared", from: 1, to: 3, owner: "text" },
    ],
    errorLine: 2,
    verdict: "error[E0505]: cannot move out of text because it is borrowed",
    explain:
      "`ex` holds `&'a str` into `text`, so `text` cannot be moved or dropped while `ex` is still used on line 4.",
  },
];

function BorrowTimeline() {
  const theme = useHostTheme();
  const [sid, setSid] = useCanvasState<string>("timeline-scenario", "dangle");
  const sc = SCENARIOS.find((s) => s.id === sid) ?? SCENARIOS[0];

  const barColor = (k: BarKind) =>
    k === "owner"
      ? theme.text.quaternary
      : k === "shared"
        ? theme.accent.primary
        : k === "mut"
          ? theme.category.orange
          : theme.category.purple;

  const ROW = 24;
  const COL = 92;

  return (
    <Card>
      <CardHeader trailing={<Text size="small" tone="tertiary">Pick a scenario</Text>}>
        Interactive borrow timeline
      </CardHeader>
      <CardBody>
        <Stack gap={14}>
          <Row gap={6} wrap>
            {SCENARIOS.map((s) => (
              <Pill
                key={s.id}
                active={s.id === sc.id}
                tone={s.ok ? "success" : "deleted"}
                onClick={() => setSid(s.id)}
              >
                {s.name}
              </Pill>
            ))}
          </Row>

          <div style={{ overflowX: "auto" }}>
            <div style={{ display: "flex", fontFamily: MONO, fontSize: 12 }}>
              <div style={{ minWidth: 320, flex: 1 }}>
                <div style={{ height: ROW, color: theme.text.tertiary, fontSize: 11 }}>code</div>
                {sc.lines.map((l, i) => {
                  const isErr = sc.errorLine === i;
                  return (
                    <div
                      key={i}
                      style={{
                        height: ROW,
                        lineHeight: `${ROW}px`,
                        whiteSpace: "pre",
                        display: "flex",
                        background: isErr ? theme.fill.tertiary : "transparent",
                        borderRadius: 3,
                      }}
                    >
                      <span style={{ width: 26, color: theme.text.quaternary, textAlign: "right", paddingRight: 10 }}>
                        {i + 1}
                      </span>
                      <span style={{ color: theme.text.primary }}>{l}</span>
                      {isErr && <span style={{ color: theme.category.red, marginLeft: 12 }}>← conflict</span>}
                    </div>
                  );
                })}
              </div>
              {sc.bars.map((b, bi) => {
                const ownerBar = b.owner ? sc.bars.find((o) => o.kind === "owner" && o.label === b.owner) : undefined;
                return (
                  <div key={bi} style={{ width: COL, flexShrink: 0 }}>
                    <div
                      style={{
                        height: ROW,
                        fontSize: 11,
                        color: barColor(b.kind),
                        textAlign: "center",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {b.label}
                    </div>
                    {sc.lines.map((_, i) => {
                      const inBar = i >= b.from && i <= b.to;
                      const outlives = inBar && ownerBar !== undefined && i > ownerBar.to;
                      const isTop = i === b.from;
                      const isBottom = i === b.to;
                      return (
                        <div key={i} style={{ height: ROW, display: "flex", justifyContent: "center" }}>
                          {inBar && (
                            <div
                              style={{
                                width: 10,
                                height: "100%",
                                background: outlives ? theme.category.red : barColor(b.kind),
                                borderTopLeftRadius: isTop ? 5 : 0,
                                borderTopRightRadius: isTop ? 5 : 0,
                                borderBottomLeftRadius: isBottom ? 5 : 0,
                                borderBottomRightRadius: isBottom ? 5 : 0,
                              }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          <Row gap={16} wrap>
            {(
              [
                ["owner", "value alive (owner)"],
                ["shared", "shared borrow &T"],
                ["mut", "mutable borrow &mut T"],
                ["region", "lifetime parameter 'a"],
              ] as [BarKind, string][]
            ).map(([k, label]) => (
              <Row key={k} gap={6} align="center">
                <span
                  style={{ width: 10, height: 10, borderRadius: 2, background: barColor(k), display: "inline-block" }}
                />
                <Text size="small" tone="secondary">
                  {label}
                </Text>
              </Row>
            ))}
            <Row gap={6} align="center">
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 2,
                  background: theme.category.red,
                  display: "inline-block",
                }}
              />
              <Text size="small" tone="secondary">
                borrow outliving its owner
              </Text>
            </Row>
          </Row>

          <Callout tone={sc.ok ? "success" : "danger"} title={sc.verdict}>
            <Rich text={sc.explain} />
          </Callout>
        </Stack>
      </CardBody>
    </Card>
  );
}

// ---------- Page ----------
const MENTAL_MODEL =
  "Owning a value is owning the book. A reference is a library card for it. The lifetime is the card's validity window, and the borrow checker refuses any card valid longer than the book stays on the shelf. Annotations like `<'a>` only say 'these cards expire together' — they cannot keep the book around longer.";

export default function RustLifetimesGuide() {
  const theme = useHostTheme();
  const [level, setLevel] = useCanvasState<string>("level", "Beginner");

  const concepts: { kw: string; title: string; desc: string }[] = [
    { kw: "&'a T", title: "Annotated reference", desc: "A shared borrow valid for region `'a`." },
    { kw: "<'a>", title: "Lifetime parameter", desc: "Declared on fns, structs, impls, and traits, like a generic type." },
    { kw: "'a: 'b", title: "Outlives bound", desc: "`'a` lasts at least as long as `'b`. `T: 'a` for types." },
    { kw: "'static", title: "Whole program", desc: "Literals and statics; as a bound: `T` owns all its data." },
  ];

  const syntaxRows: string[][] = [
    ["&'a T / &'a mut T", "Reference valid for 'a"],
    ["fn f<'a>(x: &'a T) -> &'a U", "Output borrows from x"],
    ["struct S<'a> { r: &'a T }", "S can't outlive the borrowed T"],
    ["impl<'a> S<'a> { .. }", "Use the struct's lifetime in methods"],
    ["impl S<'_> { .. }", "Lifetime exists but is not named"],
    ["'a: 'b", "'a outlives 'b"],
    ["T: 'a", "All borrows inside T outlive 'a"],
    ["T: 'static", "T holds no non-static borrows"],
    ["dyn Trait + 'a", "Trait object may borrow data for 'a"],
    ["for<'a> Fn(&'a T)", "Works for every lifetime (HRTB)"],
    ["type Item<'a> where Self: 'a", "Generic associated type"],
    ["impl Trait + use<'a>", "Precise capture list (1.82+)"],
  ];

  const errorRows: string[][] = [
    ["E0106", "Missing lifetime specifier", "Add `<'a>` and tie the output to the right input"],
    ["E0597", "Value does not live long enough", "Move the owner to an outer scope, or use the result earlier"],
    ["E0499", "Two mutable borrows at once", "Shorten one borrow, split the data (`split_at_mut`), or restructure"],
    ["E0502", "Shared and mutable borrow overlap", "Finish using the shared borrow first, or clone the needed value"],
    ["E0505", "Move out while borrowed", "Drop the borrower first or clone"],
    ["E0506", "Assign to a borrowed value", "End the borrow before assigning"],
    ["E0515", "Return a reference to a local", "Return an owned value (`String`, `Vec`)"],
    ["E0716", "Temporary dropped while borrowed", "Bind the temporary with `let` first"],
    ["E0373", "Closure may outlive borrowed value", "Add `move`, or use `thread::scope`"],
    ["E0759 / E0621", "Requires 'static or explicit lifetime", "Add `+ '_` to `dyn` / `impl Trait`, or own the data"],
  ];

  const strategyRows: string[][] = [
    ["Short-lived view into existing data", "Borrow with `&'a T`"],
    ["Parser or tokenizer returning slices", "Struct `<'a>` + methods returning `&'a str`"],
    ["Data must outlive the current scope", "Own it: `String`, `Vec<T>`, `Box<T>`"],
    ["Shared by many owners, single thread", "`Rc<T>` (+ `RefCell` for mutation)"],
    ["Shared across threads", "`Arc<T>` (+ `Mutex` / `RwLock`)"],
    ["Threads that need locals", "`std::thread::scope`"],
    ["Graphs, trees with parent links", "Indices into a `Vec` / arena"],
    ["Fighting the borrow checker for an hour", "Clone once, measure later"],
  ];

  return (
    <Stack gap={28} style={{ padding: 4, maxWidth: 1100 }}>
      <Stack gap={8}>
        <H1>Rust lifetimes: from beginner to expert</H1>
        <Text tone="secondary">
          Lifetimes are compile-time labels that let the borrow checker prove one thing: no reference outlives the data
          it points to. They never change when values are freed and cost nothing at runtime.
        </Text>
      </Stack>

      <Grid columns={4} gap={20}>
        {concepts.map((c) => (
          <Stack key={c.kw} gap={6} style={{ borderTop: `2px solid ${theme.accent.primary}`, paddingTop: 10 }}>
            <span style={{ fontFamily: MONO, fontSize: 15, color: theme.category.orange }}>{c.kw}</span>
            <Text weight="semibold">{c.title}</Text>
            <Text size="small" tone="secondary">
              <Rich text={c.desc} />
            </Text>
          </Stack>
        ))}
      </Grid>

      <Callout tone="info" title="Mental model: a library card">
        <Rich text={MENTAL_MODEL} />
      </Callout>

      <BorrowTimeline />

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
          <H3 style={{ margin: 0 }}>Syntax</H3>
          <Table headers={["Form", "Meaning"]} rows={syntaxRows.map(([a, b]) => [<Code key="a">{a}</Code>, b])} />
        </Stack>
        <Stack gap={8}>
          <H3 style={{ margin: 0 }}>Borrow or own?</H3>
          <Table
            headers={["Situation", "Reach for"]}
            rows={strategyRows.map(([a, b]) => [
              a,
              <Text key="b" size="small">
                <Rich text={b} />
              </Text>,
            ])}
          />
        </Stack>
      </Grid>

      <Stack gap={8}>
        <H3 style={{ margin: 0 }}>Borrow-checker errors you will meet</H3>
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
