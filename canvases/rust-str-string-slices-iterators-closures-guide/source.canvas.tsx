import {
  Button,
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
type Subject = "str & String" | "Slices" | "Iterators" | "Closures";
const SUBJECTS: Subject[] = ["str & String", "Slices", "Iterators", "Closures"];

type Block = { file?: string; code: string };
type Topic = {
  id: string;
  level: Level;
  subject: Subject;
  title: string;
  summary: string;
  blocks: Block[];
  points: string[];
  pitfall?: string;
};

const TOPICS: Topic[] = [
  // ================= BEGINNER =================
  {
    id: "b1",
    level: "Beginner",
    subject: "str & String",
    title: "`String` vs `&str`: owned vs borrowed text",
    summary:
      "`String` owns a growable, heap-allocated UTF-8 buffer. `&str` is a borrowed view (pointer + length) into UTF-8 bytes that live somewhere else — inside a `String`, in the program binary, or anywhere in memory.",
    blocks: [
      {
        code: `let literal: &str = "hello";              // points into the binary ('static)
let mut owned: String = String::from("hello"); // heap buffer you own
owned.push_str(", world");                // String can grow

let view: &str = &owned;                  // borrow the whole String as &str
let part: &str = &owned[0..5];            // borrow a part: "hello"

println!("{literal} {owned} {view} {part}");`,
      },
    ],
    points: [
      "`str` itself is an unsized type; you almost always see it behind a pointer: `&str`, `Box<str>`, `Arc<str>`.",
      "`String` is to `&str` what `Vec<T>` is to `&[T]` — owner vs view.",
      "Both are always valid UTF-8; the type system guarantees it.",
    ],
  },
  {
    id: "b2",
    level: "Beginner",
    subject: "str & String",
    title: "Creating and converting text",
    summary:
      "Converting `&str` → `String` allocates (copies the bytes). Converting `String` → `&str` is free (just borrows). Pick whichever conversion reads best — they all do the same thing.",
    blocks: [
      {
        code: `// &str -> String (allocates)
let a = String::from("hi");
let b = "hi".to_string();
let c = "hi".to_owned();
let d: String = "hi".into();
let e = format!("{} {}", "hi", 42);    // build from pieces

// String -> &str (free)
let s = String::from("text");
let r1: &str = &s;          // deref coercion
let r2: &str = s.as_str();

// Number <-> text
let n: i32 = "42".parse().unwrap();
let t = 42.to_string();`,
      },
    ],
    points: [
      "`to_string()` works for anything implementing `Display` (numbers, chars, your own types).",
      "`parse::<T>()` returns `Result` — handle the error instead of `unwrap()` in real code.",
    ],
  },
  {
    id: "b3",
    level: "Beginner",
    subject: "Slices",
    title: "Slices: a view into a sequence",
    summary:
      "A slice `&[T]` borrows a contiguous run of elements from an array, `Vec`, or another slice. Range syntax picks the part: `a..b` includes `a`, excludes `b`.",
    blocks: [
      {
        code: `let arr = [10, 20, 30, 40, 50];
let v = vec![1, 2, 3, 4];

let all: &[i32] = &arr;          // whole array
let mid = &arr[1..4];            // [20, 30, 40]
let head = &arr[..2];            // [10, 20]
let tail = &arr[3..];            // [40, 50]
let incl = &arr[1..=2];          // [20, 30]
let from_vec: &[i32] = &v;       // Vec derefs to slice

println!("{} {:?}", mid.len(), mid.first());   // 3 Some(20)
println!("{:?}", arr.get(10));                 // None (safe)
// arr[10];                                    // panics: index out of bounds`,
      },
    ],
    points: [
      "Indexing (`s[i]`, `&s[a..b]`) panics if out of range; `get` returns `Option`.",
      "`&mut [T]` is a mutable slice: you can change elements but not the length.",
      "A slice never owns data — the array or `Vec` must outlive it.",
    ],
  },
  {
    id: "b4",
    level: "Beginner",
    subject: "Iterators",
    title: "Looping: `iter`, `iter_mut`, `into_iter`",
    summary:
      "A `for` loop calls `into_iter()` on whatever you give it. What you get depends on whether you pass the collection by value, `&`, or `&mut`.",
    blocks: [
      {
        code: `let mut v = vec![String::from("a"), String::from("b")];

for s in &v { println!("{s}"); }          // &String   == v.iter()
for s in &mut v { s.push('!'); }          // &mut String == v.iter_mut()
for s in v { println!("owned {s}"); }     // String    == v.into_iter()
// v is moved now — can't use it anymore

for (i, ch) in "héllo".chars().enumerate() {
    println!("{i}: {ch}");
}
for n in (0..10).step_by(3) { print!("{n} "); }   // 0 3 6 9`,
      },
    ],
    points: [
      "Prefer `for x in &v` when you just need to read.",
      "Ranges (`0..n`) are iterators themselves.",
    ],
  },
  {
    id: "b5",
    level: "Beginner",
    subject: "Closures",
    title: "Closures: anonymous functions that capture",
    summary:
      "A closure `|args| body` is a function you can store in a variable. Unlike `fn`, it can use variables from the surrounding scope. Types are usually inferred.",
    blocks: [
      {
        code: `let add_one = |x: i32| x + 1;
let square = |x| x * x;                    // type inferred from first use
let factor = 3;
let scale = |x: i32| x * factor;           // captures factor from env

println!("{} {} {}", add_one(1), square(4), scale(5));   // 2 16 15

let multi_line = |a: i32, b: i32| -> i32 {
    let sum = a + b;
    sum * 2
};

let mut v = vec![3, 1, 2];
v.sort_by(|a, b| b.cmp(a));               // closures as arguments`,
      },
    ],
    points: [
      "Closures are the glue for iterator adapters: `map(|x| ...)`, `filter(|x| ...)`.",
      "Once inferred, a closure's parameter types are fixed — calling `square(2.0)` after `square(4)` fails.",
    ],
  },

  // ================= INTERMEDIATE =================
  {
    id: "i1",
    level: "Intermediate",
    subject: "str & String",
    title: "UTF-8: bytes, chars, and why `s[0]` doesn't compile",
    summary:
      "Strings are UTF-8 bytes. One `char` (Unicode scalar) takes 1–4 bytes, so integer indexing is ambiguous and not allowed. Byte ranges must fall on char boundaries or slicing panics.",
    blocks: [
      {
        code: `let s = "héllo";
println!("{}", s.len());              // 6 bytes (é is 2 bytes)
println!("{}", s.chars().count());    // 5 chars

// let c = s[0];                      // error[E0277]: str cannot be indexed by integer
let first = s.chars().next();         // Some('h')
let third = s.chars().nth(2);         // Some('l')

let ok = &s[0..1];                    // "h"
// let bad = &s[0..2];                // PANIC: byte index 2 is not a char boundary
let safe = s.get(0..2);               // None — no panic

for (byte_idx, ch) in s.char_indices() {
    println!("{byte_idx}: {ch}");     // 0:h 1:é 3:l 4:l 5:o
}`,
      },
    ],
    points: [
      "`len()` is bytes, always. Use `chars().count()` for Unicode scalars.",
      "`char_indices()` gives safe byte offsets to slice on.",
      "See the UTF-8 visualizer above to try boundaries interactively.",
    ],
  },
  {
    id: "i2",
    level: "Intermediate",
    subject: "str & String",
    title: "Building and modifying `String`",
    summary:
      "`String` grows like `Vec<u8>`: it has a length and a capacity. Pre-allocate when you know the size, and prefer `push_str` / `write!` over repeated `+`.",
    blocks: [
      {
        code: `let mut s = String::with_capacity(32);
s.push_str("Hello");
s.push(',');                        // single char
s += " world";                      // same as push_str
s.insert(0, '>');
s.insert_str(1, " ");

let a = String::from("tic");
let joined = a + "-" + "tac";       // a is MOVED into +, then reused
// println!("{a}");                 // error[E0382]: borrow of moved value

let csv = ["x", "y", "z"].join(",");          // "x,y,z"
let shout = "abc".to_uppercase();
let t = "  pad  ".trim();
let replaced = "a-b-c".replace('-', "+");

use std::fmt::Write;
let mut out = String::new();
write!(out, "{}={}", "k", 1).unwrap();       // format into existing buffer`,
      },
    ],
    points: [
      "`a + &b` takes ownership of `a` and reuses its buffer — efficient, but `a` is gone.",
      "`format!` is the most readable for mixed pieces; `write!` avoids an extra allocation.",
      "`truncate`, `clear`, `pop`, `remove`, `retain`, `drain` mirror `Vec` APIs.",
    ],
  },
  {
    id: "i3",
    level: "Intermediate",
    subject: "Slices",
    title: "Function parameters: accept `&str` and `&[T]`",
    summary:
      "Take borrowed views in parameters. Deref coercion turns `&String` into `&str` and `&Vec<T>` into `&[T]` automatically, so one signature serves every caller.",
    blocks: [
      {
        code: `fn shout(s: &str) -> String { s.to_uppercase() }
fn total(xs: &[i32]) -> i32 { xs.iter().sum() }

let owned = String::from("hi");
shout(&owned);       // &String -> &str
shout("lit");        // &'static str
shout(&owned[1..]);  // sub-slice

let v = vec![1, 2, 3];
let arr = [4, 5];
total(&v);           // &Vec<i32> -> &[i32]
total(&arr);         // &[i32; 2] -> &[i32]
total(&v[..2]);`,
      },
      {
        code: `// Avoid: forces callers to own a String / Vec
fn bad(s: &String, v: &Vec<i32>) {}

// When you need ownership, accept anything convertible:
fn set_name(name: impl Into<String>) {
    let name: String = name.into();
}
set_name("lit");
set_name(String::from("owned"));   // no extra copy

// Generic over many string-ish types:
fn len_of<S: AsRef<str>>(s: S) -> usize { s.as_ref().len() }`,
      },
    ],
    points: [
      "Clippy warns about `&String` / `&Vec<T>` parameters (`ptr_arg`).",
      "Return `String` / `Vec<T>` when you create new data; return `&str` / `&[T]` when pointing into inputs.",
    ],
  },
  {
    id: "i4",
    level: "Intermediate",
    subject: "Iterators",
    title: "Adapters and consumers: laziness",
    summary:
      "Adapters (`map`, `filter`, `take`...) build a new iterator and do nothing yet. Consumers (`collect`, `sum`, `for`, `count`...) pull values through the whole chain one element at a time.",
    blocks: [
      {
        code: `let nums = vec![1, 2, 3, 4, 5, 6];

let result: Vec<i32> = nums
    .iter()
    .map(|x| x * 3)          // adapter
    .filter(|x| x % 2 == 0)  // adapter
    .take(2)                 // adapter
    .collect();              // consumer — work happens here
// [6, 12]; elements 5 and 6 are never even touched

nums.iter().map(|x| x * 2);  // warning: unused iterator — does NOTHING`,
      },
      {
        code: `let words = ["apple", "bob", "kayak", "rust"];

let total: usize = words.iter().map(|w| w.len()).sum();
let any_long = words.iter().any(|w| w.len() > 4);
let first_pal = words.iter().find(|w| w.chars().rev().eq(w.chars()));
let idx = words.iter().position(|&w| w == "rust");
let (short, long): (Vec<&str>, Vec<&str>) =
    words.iter().partition(|w| w.len() <= 3);
let product = (1..=5).fold(1, |acc, x| acc * x);   // 120
let pairs: Vec<_> = words.iter().zip(1..).collect();`,
      },
    ],
    points: [
      "Step through the iterator pipeline visualizer above to watch laziness happen.",
      "`iter()` yields `&T`, so closures often see `&&T` in `filter` — use `|&&x|` or `*x` as needed.",
    ],
  },
  {
    id: "i5",
    level: "Intermediate",
    subject: "Closures",
    title: "`Fn`, `FnMut`, `FnOnce` and `move`",
    summary:
      "The compiler picks how each closure captures based on what the body does: read → borrow, mutate → mutable borrow, consume → take by value. That decides which trait it implements.",
    blocks: [
      {
        code: `let name = String::from("Ann");
let greet = || println!("hi {name}");     // borrows name  -> Fn
greet(); greet();

let mut count = 0;
let mut inc = || count += 1;             // mut borrow    -> FnMut
inc(); inc();
println!("{count}");                     // 2 (borrow ended)

let data = vec![1, 2];
let consume = || drop(data);             // moves data    -> FnOnce
consume();
// consume();                            // error[E0382]: closure moved data

let label = String::from("job");
let task = move || println!("{label}");  // force capture by value
std::thread::spawn(task).join().unwrap();`,
      },
    ],
    points: [
      "Hierarchy: every `Fn` is also `FnMut`, every `FnMut` is also `FnOnce`.",
      "Accept the most general bound you can: `F: FnOnce` if called once, `FnMut` if called repeatedly.",
      "`move` changes HOW things are captured (by value), not which trait is implemented.",
    ],
    pitfall:
      "`move` copies `Copy` types — a `move` closure that does `count += 1` modifies its own copy, not the outer variable.",
  },

  // ================= ADVANCED =================
  {
    id: "a1",
    level: "Advanced",
    subject: "Slices",
    title: "Power tools for slices",
    summary:
      "Slices have a huge method set: splitting, chunking, windows, searching, sorting, and slice patterns that destructure by shape.",
    blocks: [
      {
        code: `let data = [3, 1, 4, 1, 5, 9, 2, 6];

for w in data.windows(3) { /* [3,1,4] [1,4,1] ... overlapping */ }
for c in data.chunks(3)  { /* [3,1,4] [1,5,9] [2,6] */ }
let (left, right) = data.split_at(4);
let parts: Vec<&[i32]> = data.split(|&x| x == 1).collect();

let mut sorted = data.to_vec();
sorted.sort_unstable();
let found = sorted.binary_search(&5);     // Ok(index)
sorted.dedup();                           // Vec method: remove consecutive dups

match data.as_slice() {
    [] => println!("empty"),
    [only] => println!("one: {only}"),
    [first, .., last] => println!("{first}..{last}"),
}`,
      },
      {
        code: `// Two mutable views into one slice — borrow checker needs help:
let mut v = [1, 2, 3, 4];
// let a = &mut v[0]; let b = &mut v[1];   // error[E0499]
let (a, b) = v.split_at_mut(2);
a[0] += b[0];                              // OK: disjoint halves

v.swap(0, 3);
v.rotate_left(1);
v.reverse();
v.fill(0);
v.copy_from_slice(&[9, 8, 7, 6]);`,
      },
    ],
    points: [
      "`split_at_mut`, `chunks_mut`, `iter_mut` are the safe way to get several `&mut` into one buffer.",
      "Slice patterns also work in `if let` and `let else`: `let [a, b] = arr;`.",
    ],
  },
  {
    id: "a2",
    level: "Advanced",
    subject: "Iterators",
    title: "Implementing `Iterator` and `IntoIterator`",
    summary:
      "Implement one method — `next` — and you get 70+ adapter methods for free. Implement `IntoIterator` so your type works in `for` loops.",
    blocks: [
      {
        code: `struct Countdown(u32);

impl Iterator for Countdown {
    type Item = u32;
    fn next(&mut self) -> Option<u32> {
        if self.0 == 0 { return None; }
        self.0 -= 1;
        Some(self.0 + 1)
    }
}

let v: Vec<u32> = Countdown(3).collect();          // [3, 2, 1]
let evens = Countdown(10).filter(|n| n % 2 == 0).count();`,
      },
      {
        code: `struct Playlist { songs: Vec<String> }

impl<'a> IntoIterator for &'a Playlist {
    type Item = &'a String;
    type IntoIter = std::slice::Iter<'a, String>;
    fn into_iter(self) -> Self::IntoIter { self.songs.iter() }
}

let p = Playlist { songs: vec!["a".into()] };
for s in &p { println!("{s}"); }

// Quick one-off iterators without a struct:
let mut n = 0;
let counter = std::iter::from_fn(|| { n += 1; (n <= 3).then_some(n) });
let powers = std::iter::successors(Some(1u64), |x| x.checked_mul(2));`,
      },
    ],
    points: [
      "Also implement `size_hint` when you know the length — `collect` uses it to pre-allocate.",
      "`iter::repeat`, `once`, `empty`, `from_fn`, `successors` cover most ad-hoc needs.",
    ],
  },
  {
    id: "a3",
    level: "Advanced",
    subject: "Iterators",
    title: "`collect` into anything (`FromIterator`)",
    summary:
      "`collect` builds any type that implements `FromIterator`. Tell it the target with a type annotation or turbofish. Collecting `Result`s short-circuits on the first error.",
    blocks: [
      {
        code: `use std::collections::{HashMap, HashSet, BTreeMap};

let v: Vec<i32> = (1..4).collect();
let s: String = ['h', 'i'].iter().collect();
let joined: String = vec!["a", "b"].concat();
let set = [1, 2, 2].into_iter().collect::<HashSet<_>>();
let map: HashMap<&str, usize> = ["a", "bb"].iter().map(|w| (*w, w.len())).collect();

// Result: stops at the first Err
let parsed: Result<Vec<i32>, _> = ["1", "2", "x"].iter().map(|s| s.parse::<i32>()).collect();
assert!(parsed.is_err());

// Option works the same
let all: Option<Vec<char>> = ["a", "b"].iter().map(|s| s.chars().next()).collect();

// Counting with fold into a map
let freq = "hello".chars().fold(BTreeMap::new(), |mut m, c| {
    *m.entry(c).or_insert(0) += 1; m
});`,
      },
    ],
    points: [
      "`Vec<_>` lets the compiler infer the element type — you only name the container.",
      "Use `extend` to append an iterator to an existing collection without a new allocation.",
    ],
  },
  {
    id: "a4",
    level: "Advanced",
    subject: "Closures",
    title: "Passing and returning closures and iterators",
    summary:
      "Every closure has its own unique, unnameable type. Use generics/`impl Trait` for static dispatch, `Box<dyn Fn>` when you need to store different closures together.",
    blocks: [
      {
        code: `// Accept: generic (monomorphized, inlinable)
fn apply<F: Fn(i32) -> i32>(f: F, x: i32) -> i32 { f(x) }
fn apply2(f: impl Fn(i32) -> i32, x: i32) -> i32 { f(x) }

// Return one closure type
fn adder(n: i32) -> impl Fn(i32) -> i32 {
    move |x| x + n                       // move: n must outlive the call
}

// Return different closures -> box them
fn op(name: &str) -> Box<dyn Fn(i32, i32) -> i32> {
    match name {
        "add" => Box::new(|a, b| a + b),
        _ => Box::new(|a, b| a * b),
    }
}

// Store heterogeneous callbacks
let handlers: Vec<Box<dyn Fn(&str)>> = vec![
    Box::new(|m| println!("log: {m}")),
    Box::new(|m| eprintln!("err: {m}")),
];

// Return an iterator pipeline
fn evens(v: &[u32]) -> impl Iterator<Item = u32> + '_ {
    v.iter().copied().filter(|x| x % 2 == 0)
}`,
      },
    ],
    points: [
      "Non-capturing closures coerce to plain `fn` pointers: `let f: fn(i32) -> i32 = |x| x + 1;`.",
      "Functions can be passed where closures are expected: `.map(str::len)`, `.map(String::from)`.",
    ],
  },
  {
    id: "a5",
    level: "Advanced",
    subject: "str & String",
    title: "`Cow<str>`: borrow when possible, own when needed",
    summary:
      "`Cow` (clone-on-write) holds either a borrowed `&str` or an owned `String`. Return it when you usually pass input through unchanged but sometimes must modify it.",
    blocks: [
      {
        code: `use std::borrow::Cow;

fn escape_spaces(input: &str) -> Cow<'_, str> {
    if input.contains(' ') {
        Cow::Owned(input.replace(' ', "%20"))   // allocate only when needed
    } else {
        Cow::Borrowed(input)                   // zero-copy fast path
    }
}

let a = escape_spaces("no_spaces");    // Borrowed
let b = escape_spaces("has spaces");   // Owned
println!("{a} {b}");                   // Cow<str> derefs to &str

let owned: String = b.into_owned();
let lossy = String::from_utf8_lossy(&[72, 105, 0xFF]);   // Cow<str>: "Hi\u{FFFD}"`,
      },
    ],
    points: [
      "`Cow` works for any `ToOwned` pair: `Cow<[T]>`, `Cow<Path>`, `Cow<CStr>`.",
      "`to_mut()` turns a Borrowed into Owned on first mutation.",
    ],
  },

  // ================= EXPERT =================
  {
    id: "e1",
    level: "Expert",
    subject: "str & String",
    title: "The string zoo: OS, C, bytes, and grapheme clusters",
    summary:
      "Not all text is UTF-8. Rust has dedicated types for OS strings, paths, and C strings. And what a user sees as one character (a grapheme cluster) may be several `char`s.",
    blocks: [
      {
        code: `use std::ffi::{CStr, CString, OsStr, OsString};
use std::path::{Path, PathBuf};

// Owned / borrowed pairs:
// String  / &str      UTF-8 text
// OsString/ &OsStr    what the OS uses (may be invalid UTF-8 on Windows/Unix)
// PathBuf / &Path     file paths (wrap OsString)
// CString / &CStr     NUL-terminated, for FFI
// Vec<u8> / &[u8]     raw bytes

let p = Path::new("/tmp/data.txt");
let ext: Option<&OsStr> = p.extension();
let name: Option<&str> = p.file_name().and_then(|n| n.to_str());

let c = CString::new("hi").unwrap();   // adds the trailing NUL
let back: &CStr = c.as_c_str();

let bytes = b"caf\\xc3\\xa9";               // &[u8; 5]
let text = std::str::from_utf8(bytes);   // Ok("café") or Err(Utf8Error)`,
      },
      {
        code: `// Grapheme clusters: user-perceived characters
// [dependencies] unicode-segmentation = "1"
use unicode_segmentation::UnicodeSegmentation;

let s = "cafe\\u{301} 👍🏽";      // e + combining accent, thumbs + skin tone
s.len();                        // 15 bytes
s.chars().count();              // 8 chars
s.graphemes(true).count();      // 6 clusters: c a f é ␠ 👍🏽

let reversed: String = s.graphemes(true).rev().collect();  // keeps é intact
// s.chars().rev() would detach the accent from its e`,
      },
    ],
    points: [
      "Use grapheme clusters for cursor movement, truncation for display, and reversing user text.",
      "`Box<str>` / `Arc<str>` are compact immutable strings (no capacity field); great for interning and sharing.",
      "Text width on screen is yet another measure — see the `unicode-width` crate.",
    ],
  },
  {
    id: "e2",
    level: "Expert",
    subject: "Slices",
    title: "Fat pointers, DSTs, and raw slices",
    summary:
      "`str` and `[T]` are dynamically sized types (DSTs). A pointer to them is a fat pointer: address + length. That's why `&str` is 16 bytes on 64-bit, while `&String` is 8.",
    blocks: [
      {
        code: `use std::mem::size_of;

size_of::<&u8>();        //  8  thin pointer
size_of::<&[u8]>();      // 16  ptr + len
size_of::<&str>();       // 16  ptr + len
size_of::<String>();     // 24  ptr + len + capacity
size_of::<Vec<u8>>();    // 24
size_of::<Box<str>>();   // 16  no capacity
size_of::<&String>();    //  8  thin pointer to the String struct
size_of::<Option<&str>>(); // 16  null pointer optimization

// Build a slice from raw parts (unsafe: you vouch for validity)
let v = vec![1u32, 2, 3, 4];
let s: &[u32] = unsafe { std::slice::from_raw_parts(v.as_ptr().add(1), 2) };  // [2, 3]

// Reinterpret bytes safely with a crate like bytemuck instead of transmute
let words: Box<[u32]> = v.into_boxed_slice();   // shrink to exact length`,
      },
    ],
    points: [
      "`from_raw_parts` requires: aligned non-null pointer, `len` initialized elements, single allocation, no aliasing `&mut` for the lifetime.",
      "Generic functions over unsized types need `T: ?Sized` — e.g. `fn show<T: ?Sized + Debug>(x: &T)` accepts `&str`.",
    ],
  },
  {
    id: "e3",
    level: "Expert",
    subject: "Iterators",
    title: "Iterator performance and advanced traits",
    summary:
      "Iterator chains compile down to the same loops you'd write by hand — often better, because bounds checks disappear. Extra traits unlock more capabilities.",
    blocks: [
      {
        code: `// Bounds-check-free: no indexing inside the loop
fn dot(a: &[f32], b: &[f32]) -> f32 {
    a.iter().zip(b).map(|(x, y)| x * y).sum()
}

// Peek without consuming
let mut it = "12+3".chars().peekable();
while let Some(c) = it.next() {
    if c.is_ascii_digit() && it.peek().is_some_and(|n| n.is_ascii_digit()) { /* ... */ }
}

// Borrow an iterator, keep using it afterwards
let mut lines = ["h1", "h2", "body", "more"].into_iter();
let header: Vec<_> = lines.by_ref().take(2).collect();
let rest: Vec<_> = lines.collect();

// Don't collect in the middle of a pipeline:
// bad:  v.iter().map(f).collect::<Vec<_>>().iter().filter(g)...
// good: v.iter().map(f).filter(g)...`,
      },
    ],
    points: [
      "`ExactSizeIterator` → `len()`; `DoubleEndedIterator` → `rev()`, `next_back()`; `FusedIterator` → guaranteed `None` after `None`.",
      "`try_fold` / `try_for_each` short-circuit on `Err` / `None` / `ControlFlow::Break`.",
      "For data parallelism, `rayon` swaps `iter()` for `par_iter()` with the same API.",
    ],
  },
  {
    id: "e4",
    level: "Expert",
    subject: "Closures",
    title: "What a closure really is",
    summary:
      "The compiler turns each closure into an anonymous struct whose fields are the captured variables, plus an impl of `Fn*` traits. Edition 2021 captures disjoint fields, not whole variables.",
    blocks: [
      {
        code: `let mut total = 0;
let step = 5;
let mut add = |x: i32| total += x * step;

// Roughly generated by the compiler:
struct AddClosure<'a> {
    total: &'a mut i32,   // mutated  -> &mut
    step: &'a i32,        // read     -> &
}
impl FnMut<(i32,)> for AddClosure<'_> {
    fn call_mut(&mut self, (x,): (i32,)) { *self.total += x * *self.step; }
}

// Edition 2021 disjoint capture:
struct Point { x: i32, y: String }
let mut p = Point { x: 1, y: "a".into() };
let read_x = || p.x;          // captures only p.x
p.y.push('b');                // OK: p.y not borrowed by the closure
read_x();`,
      },
    ],
    points: [
      "`std::mem::size_of_val(&closure)` = size of its captures; non-capturing closures are zero-sized.",
      "Each closure has a distinct type — two identical-looking closures can't go in one `Vec` without `Box<dyn Fn>`.",
      "Closures capturing only `Send` data are `Send`; captures decide `Clone`, `Copy`, `Send`, `Sync` too.",
    ],
  },
  {
    id: "e5",
    level: "Expert",
    subject: "Closures",
    title: "Closures with lifetimes, async closures, and HRTBs",
    summary:
      "Closures that take references are higher-ranked: they must work for any input lifetime. Since Rust 1.85 there are async closures (`async || ...`) with `AsyncFn*` traits.",
    blocks: [
      {
        code: `// Accept any closure that works for every input lifetime
fn apply_to_local<F>(f: F) -> usize
where
    F: for<'a> Fn(&'a str) -> usize,
{
    let local = String::from("temporary");
    f(&local)
}
apply_to_local(|s| s.len());

// Returning a reference from a closure: inference sometimes needs help
fn first_word<'a>(s: &'a str) -> &'a str { s.split(' ').next().unwrap() }
let f = first_word;                          // fn item: correct higher-ranked type
// let f = |s: &str| s.split(' ').next().unwrap();  // may fail: lifetime of return inferred wrong

// Async closures (Rust 1.85+)
async fn run<F: AsyncFn(u32) -> u32>(f: F) -> u32 { f(1).await + f(2).await }
let base = 10;
let fut = run(async |x| x + base);`,
      },
    ],
    points: [
      "Async closures can borrow from their captures across `.await`, unlike `|| async { ... }`.",
      "When a closure's signature fights you, a small named `fn` often resolves lifetime inference.",
    ],
  },
];

// ---------- Code highlighter ----------
const KEYWORDS = new Set([
  "mod", "use", "pub", "as", "crate", "self", "super", "fn", "struct", "enum", "impl",
  "trait", "let", "mut", "in", "extern", "const", "static", "Self", "for", "return",
  "match", "where", "type", "move", "unsafe", "if", "else", "dyn", "while", "async", "await",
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
    const re = /("(?:[^"\\]|\\.)*")|('[A-Za-z_][A-Za-z0-9_]*(?!'))|(#!?\[[^\]]*\])|([A-Za-z_][A-Za-z0-9_]*!?)|(\|)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;
    while ((m = re.exec(codePart)) !== null) {
      if (m.index > last) parts.push(codePart.slice(last, m.index));
      const tok = m[0];
      let color: string = theme.text.primary;
      if (m[1]) color = theme.text.secondary;
      else if (m[2]) color = theme.category.orange;
      else if (m[3]) color = theme.text.tertiary;
      else if (m[5]) color = theme.category.purple;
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
      const isErr = /error|PANIC|panics/.test(comment);
      parts.push(
        <span key={k++} style={{ color: isErr ? theme.category.red : theme.text.tertiary, fontStyle: "italic" }}>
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
  const sideBySide = topic.blocks.length > 1 && topic.blocks.every((b) => b.code.split("\n").length < 22);
  return (
    <Stack gap={10}>
      <Row gap={8} align="center" wrap>
        <span style={{ fontFamily: MONO, fontSize: 12, color: theme.text.tertiary, minWidth: 22 }}>
          {String(index + 1).padStart(2, "0")}
        </span>
        <H3 style={{ margin: 0 }}>
          <Rich text={topic.title} />
        </H3>
        <Pill size="sm">{topic.subject}</Pill>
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

// =====================================================================
// Visualization 1: memory layout
// =====================================================================
type Layout = {
  id: string;
  name: string;
  code: string;
  varName: string;
  size: number;
  fields: { name: string; value: string }[];
  region: string;
  cells: string[];
  ptr: number;
  len: number;
  cap?: number;
  owns: boolean;
  note: string;
};

const HELLO = ["h", "e", "l", "l", "o", "", "", ""];
const LAYOUTS: Layout[] = [
  {
    id: "string",
    name: "String",
    code: 'let mut s = String::with_capacity(8);\ns.push_str("hello");',
    varName: "s: String",
    size: 24,
    fields: [
      { name: "ptr", value: "→ heap[0]" },
      { name: "len", value: "5" },
      { name: "cap", value: "8" },
    ],
    region: "heap (owned by s)",
    cells: HELLO,
    ptr: 0,
    len: 5,
    cap: 8,
    owns: true,
    note: "The String owns its heap buffer and frees it on drop. `len` is bytes in use; `cap` is bytes allocated. Pushing past `cap` reallocates (usually doubling).",
  },
  {
    id: "strref",
    name: "&str into a String",
    code: "let t: &str = &s[1..4];",
    varName: "t: &str",
    size: 16,
    fields: [
      { name: "ptr", value: "→ heap[1]" },
      { name: "len", value: "3" },
    ],
    region: "heap (owned by s — t only borrows)",
    cells: HELLO,
    ptr: 1,
    len: 3,
    owns: false,
    note: "A `&str` is a fat pointer: address + length, no capacity. It points into s's buffer, so s can't be mutated or dropped while t is alive.",
  },
  {
    id: "literal",
    name: "&'static str literal",
    code: 'let lit: &str = "hi there";',
    varName: "lit: &'static str",
    size: 16,
    fields: [
      { name: "ptr", value: "→ rodata[0]" },
      { name: "len", value: "8" },
    ],
    region: "read-only data inside the compiled binary",
    cells: ["h", "i", "␠", "t", "h", "e", "r", "e"],
    ptr: 0,
    len: 8,
    owns: false,
    note: "String literals are stored in the executable. Nothing is allocated or freed at runtime, which is why the reference is valid for 'static.",
  },
  {
    id: "vec",
    name: "Vec<i32>",
    code: "let mut v: Vec<i32> = Vec::with_capacity(4);\nv.extend([10, 20, 30]);",
    varName: "v: Vec<i32>",
    size: 24,
    fields: [
      { name: "ptr", value: "→ heap[0]" },
      { name: "len", value: "3" },
      { name: "cap", value: "4" },
    ],
    region: "heap (owned by v), 4 bytes per element",
    cells: ["10", "20", "30", ""],
    ptr: 0,
    len: 3,
    cap: 4,
    owns: true,
    note: "Same shape as String — String is literally a Vec<u8> with a UTF-8 guarantee.",
  },
  {
    id: "slice",
    name: "&[i32] slice of a Vec",
    code: "let part: &[i32] = &v[1..3];",
    varName: "part: &[i32]",
    size: 16,
    fields: [
      { name: "ptr", value: "→ heap[1]" },
      { name: "len", value: "2" },
    ],
    region: "heap (owned by v — part only borrows)",
    cells: ["10", "20", "30", ""],
    ptr: 1,
    len: 2,
    owns: false,
    note: "`len` counts elements, not bytes. The slice can read (or with &mut, write) elements, but never grow the Vec.",
  },
  {
    id: "boxstr",
    name: "Box<str>",
    code: "let b: Box<str> = s.into_boxed_str();",
    varName: "b: Box<str>",
    size: 16,
    fields: [
      { name: "ptr", value: "→ heap[0]" },
      { name: "len", value: "5" },
    ],
    region: "heap (owned by b, shrunk to fit)",
    cells: ["h", "e", "l", "l", "o"],
    ptr: 0,
    len: 5,
    owns: true,
    note: "An owned but fixed-size string: no capacity field, so 8 bytes smaller than String. Useful for many immutable strings (e.g. keys in a big map).",
  },
];

function MemoryLayoutViz() {
  const theme = useHostTheme();
  const [id, setId] = useCanvasState<string>("layout-id", "string");
  const L = LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];

  return (
    <Stack gap={14}>
      <Row gap={6} wrap>
        {LAYOUTS.map((l) => (
          <Pill key={l.id} active={l.id === L.id} onClick={() => setId(l.id)}>
            {l.name}
          </Pill>
        ))}
      </Row>
      <CodeBlock block={{ code: L.code }} />
      <Grid columns="230px 40px 1fr" gap={0} align="center">
        <div style={{ border: `1px solid ${theme.stroke.secondary}`, borderRadius: 6, overflow: "hidden" }}>
          <div
            style={{
              padding: "5px 10px",
              fontSize: 11,
              color: theme.text.tertiary,
              borderBottom: `1px solid ${theme.stroke.tertiary}`,
              fontFamily: MONO,
            }}
          >
            stack · {L.varName} · {L.size} bytes
          </div>
          {L.fields.map((f) => (
            <div
              key={f.name}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "6px 10px",
                fontFamily: MONO,
                fontSize: 12,
                borderBottom: `1px solid ${theme.stroke.tertiary}`,
              }}
            >
              <span style={{ color: theme.text.secondary }}>{f.name}</span>
              <span style={{ color: f.name === "ptr" ? theme.accent.primary : theme.text.primary }}>{f.value}</span>
            </div>
          ))}
        </div>
        <div style={{ textAlign: "center", color: theme.accent.primary, fontSize: 18 }}>→</div>
        <Stack gap={6}>
          <Text size="small" tone="tertiary">
            {L.region}
          </Text>
          <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
            {L.cells.map((c, i) => {
              const inView = i >= L.ptr && i < L.ptr + L.len;
              const spare = L.cap !== undefined && i >= L.len && i < L.cap;
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <div
                    style={{
                      width: 38,
                      height: 34,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: MONO,
                      fontSize: 13,
                      borderRadius: 4,
                      background: inView ? theme.accent.primary : spare ? "transparent" : theme.fill.secondary,
                      color: inView ? theme.text.onAccent : theme.text.secondary,
                      border: spare ? `1px dashed ${theme.stroke.primary}` : `1px solid transparent`,
                    }}
                  >
                    {c}
                  </div>
                  <span style={{ fontSize: 10, color: theme.text.quaternary, fontFamily: MONO }}>{i}</span>
                </div>
              );
            })}
          </div>
          <Row gap={14} wrap>
            <Row gap={6} align="center">
              <span style={{ width: 10, height: 10, borderRadius: 2, background: theme.accent.primary }} />
              <Text size="small" tone="secondary">
                bytes/elements this value sees (ptr..ptr+len)
              </Text>
            </Row>
            {L.cap !== undefined && (
              <Row gap={6} align="center">
                <span style={{ width: 10, height: 10, borderRadius: 2, border: `1px dashed ${theme.stroke.primary}` }} />
                <Text size="small" tone="secondary">
                  spare capacity
                </Text>
              </Row>
            )}
            {!L.owns && (
              <Row gap={6} align="center">
                <span style={{ width: 10, height: 10, borderRadius: 2, background: theme.fill.secondary }} />
                <Text size="small" tone="secondary">
                  other memory of the owner
                </Text>
              </Row>
            )}
          </Row>
        </Stack>
      </Grid>
      <Callout tone={L.owns ? "info" : "neutral"} title={L.owns ? "Owner" : "Borrowed view"}>
        <Rich text={L.note} />
      </Callout>
    </Stack>
  );
}

// =====================================================================
// Visualization 2: UTF-8 bytes / chars / grapheme clusters
// =====================================================================
type Sample = { label: string; text: string; graphemes: number[] };
const SAMPLES: Sample[] = [
  { label: "hello", text: "hello", graphemes: [1, 1, 1, 1, 1] },
  { label: "héllo", text: "h\u00e9llo", graphemes: [1, 1, 1, 1, 1] },
  { label: "cafe + U+0301", text: "cafe\u0301", graphemes: [1, 1, 1, 2] },
  { label: "Rust 🦀", text: "Rust \u{1F980}", graphemes: [1, 1, 1, 1, 1, 1] },
  { label: "👍🏽 ok", text: "\u{1F44D}\u{1F3FD} ok", graphemes: [2, 1, 1, 1] },
];

function utf8Bytes(cp: number): number[] {
  if (cp < 0x80) return [cp];
  if (cp < 0x800) return [0xc0 | (cp >> 6), 0x80 | (cp & 0x3f)];
  if (cp < 0x10000) return [0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f)];
  return [0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f)];
}

type CharInfo = { ch: string; cp: number; start: number; bytes: number[] };

function Utf8Viz() {
  const theme = useHostTheme();
  const [si, setSi] = useCanvasState<number>("utf8-sample", 1);
  const [a, setA] = useCanvasState<number>("utf8-a", 0);
  const [b, setB] = useCanvasState<number>("utf8-b", 2);
  const sample = SAMPLES[si] ?? SAMPLES[0];

  const chars: CharInfo[] = [];
  let off = 0;
  for (const ch of Array.from(sample.text)) {
    const cp = ch.codePointAt(0) ?? 0;
    const bytes = utf8Bytes(cp);
    chars.push({ ch, cp, start: off, bytes });
    off += bytes.length;
  }
  const total = off;
  const groups: CharInfo[][] = [];
  let ci = 0;
  for (const n of sample.graphemes) {
    groups.push(chars.slice(ci, ci + n));
    ci += n;
  }
  const boundaries = new Set<number>([...chars.map((c) => c.start), total]);
  const lo = Math.min(a, total);
  const hi = Math.min(Math.max(b, lo), total);
  const badIdx = !boundaries.has(lo) ? lo : !boundaries.has(hi) ? hi : -1;
  const inside = badIdx >= 0 ? chars.find((c) => badIdx > c.start && badIdx < c.start + c.bytes.length) : undefined;
  const sliceText = badIdx < 0 ? chars.filter((c) => c.start >= lo && c.start < hi).map((c) => c.ch).join("") : "";

  const pick = (i: number) => {
    setSi(i);
    setA(0);
    setB(1);
  };
  const clamp = (n: number) => Math.max(0, Math.min(total, n));
  const show = (c: CharInfo) =>
    c.cp === 0x20 ? "␠" : c.cp >= 0x300 && c.cp <= 0x36f ? "◌" + c.ch : c.ch;

  return (
    <Stack gap={14}>
      <Row gap={6} wrap>
        {SAMPLES.map((s, i) => (
          <Pill key={s.label} active={i === si} onClick={() => pick(i)}>
            {s.label}
          </Pill>
        ))}
      </Row>

      <Row gap={24} wrap>
        <Stack gap={0}>
          <Text size="small" tone="tertiary">s.len()</Text>
          <span style={{ fontFamily: MONO, fontSize: 18 }}>{total} bytes</span>
        </Stack>
        <Stack gap={0}>
          <Text size="small" tone="tertiary">s.chars().count()</Text>
          <span style={{ fontFamily: MONO, fontSize: 18 }}>{chars.length} chars</span>
        </Stack>
        <Stack gap={0}>
          <Text size="small" tone="tertiary">s.graphemes(true).count()</Text>
          <span style={{ fontFamily: MONO, fontSize: 18 }}>{groups.length} clusters</span>
        </Stack>
      </Row>

      <div style={{ overflowX: "auto" }}>
        <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
          {groups.map((g, gi) => (
            <div
              key={gi}
              style={{ border: `1px solid ${theme.stroke.secondary}`, borderRadius: 6, padding: 4 }}
            >
              <div style={{ textAlign: "center", fontSize: 18, padding: "2px 0 4px" }}>
                {g.map((c) => c.ch).join("") === " " ? "␠" : g.map((c) => c.ch).join("")}
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                {g.map((c) => (
                  <div
                    key={c.start}
                    style={{ background: theme.fill.quaternary, borderRadius: 4, padding: 3 }}
                  >
                    <div style={{ textAlign: "center", fontFamily: MONO, fontSize: 11, color: theme.text.secondary }}>
                      {show(c)} U+{c.cp.toString(16).toUpperCase().padStart(4, "0")}
                    </div>
                    <div style={{ display: "flex", gap: 2, marginTop: 3 }}>
                      {c.bytes.map((byte, bi) => {
                        const idx = c.start + bi;
                        const sel = idx >= lo && idx < hi;
                        return (
                          <div key={bi} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <div
                              style={{
                                width: 30,
                                height: 24,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontFamily: MONO,
                                fontSize: 11,
                                borderRadius: 3,
                                background: sel ? (badIdx >= 0 ? theme.category.red : theme.accent.primary) : theme.fill.secondary,
                                color: sel ? theme.text.onAccent : theme.text.primary,
                              }}
                            >
                              {byte.toString(16).toUpperCase().padStart(2, "0")}
                            </div>
                            <span style={{ fontSize: 10, color: theme.text.quaternary, fontFamily: MONO }}>{idx}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Text size="small" tone="tertiary">
        Outer box = grapheme cluster (what a user sees) · middle = char (Unicode scalar) · cells = UTF-8 bytes with
        byte index.
      </Text>

      <Row gap={16} align="center" wrap>
        <Text size="small" weight="semibold">Slice by byte range:</Text>
        <Row gap={4} align="center">
          <Button variant="secondary" onClick={() => setA(clamp(lo - 1))}>−</Button>
          <span style={{ fontFamily: MONO, minWidth: 70, textAlign: "center" }}>start {lo}</span>
          <Button variant="secondary" onClick={() => setA(clamp(lo + 1))}>+</Button>
        </Row>
        <Row gap={4} align="center">
          <Button variant="secondary" onClick={() => setB(clamp(hi - 1))}>−</Button>
          <span style={{ fontFamily: MONO, minWidth: 70, textAlign: "center" }}>end {hi}</span>
          <Button variant="secondary" onClick={() => setB(clamp(hi + 1))}>+</Button>
        </Row>
      </Row>
      {badIdx >= 0 ? (
        <Callout tone="danger" title={`&s[${lo}..${hi}] panics`}>
          <Rich
            text={`byte index ${badIdx} is not a char boundary; it is inside '${inside ? show(inside) : "?"}' (bytes ${inside ? inside.start : 0}..${inside ? inside.start + inside.bytes.length : 0}). \`s.get(${lo}..${hi})\` would return \`None\` instead.`}
          />
        </Callout>
      ) : (
        <Callout tone="success" title={`&s[${lo}..${hi}] == "${sliceText}"`}>
          <Rich
            text={`Both ends fall on char boundaries, so the slice is valid UTF-8. Valid boundaries here: ${Array.from(boundaries).sort((x, y) => x - y).join(", ")}.`}
          />
        </Callout>
      )}
    </Stack>
  );
}

// =====================================================================
// Visualization 3: lazy iterator pipeline
// =====================================================================
type Ev = { src: number; mapped?: number; pass?: boolean; taken?: number; done?: boolean };
const SOURCE = [1, 2, 3, 4, 5, 6];
const TAKE_N = 2;

function buildEvents(): Ev[] {
  const evs: Ev[] = [];
  let taken = 0;
  for (const x of SOURCE) {
    const m = x * 3;
    const pass = m % 2 === 0;
    const ev: Ev = { src: x, mapped: m, pass };
    if (pass) {
      taken++;
      ev.taken = taken;
      if (taken === TAKE_N) ev.done = true;
    }
    evs.push(ev);
    if (taken === TAKE_N) break;
  }
  return evs;
}
const EVENTS = buildEvents();

function IteratorViz() {
  const theme = useHostTheme();
  const [step, setStep] = useCanvasState<number>("iter-step", 0);
  const shown = EVENTS.slice(0, step);
  const collected = shown.filter((e) => e.pass).map((e) => e.mapped);
  const finished = step >= EVENTS.length;

  const cell = (content: string, tone: "on" | "off" | "drop" | "idle") => (
    <div
      style={{
        padding: "6px 8px",
        borderRadius: 4,
        fontFamily: MONO,
        fontSize: 12,
        textAlign: "center",
        background: tone === "on" ? theme.accent.primary : tone === "drop" ? "transparent" : theme.fill.secondary,
        color: tone === "on" ? theme.text.onAccent : tone === "drop" ? theme.category.red : tone === "idle" ? theme.text.quaternary : theme.text.secondary,
        border: tone === "drop" ? `1px dashed ${theme.category.red}` : "1px solid transparent",
      }}
    >
      {content}
    </div>
  );

  const stages = [".iter()", ".map(|x| x * 3)", ".filter(|x| x % 2 == 0)", `.take(${TAKE_N})`, ".collect()"];

  return (
    <Stack gap={14}>
      <CodeBlock
        block={{
          code: `let out: Vec<i32> = vec![1, 2, 3, 4, 5, 6]
    .iter()
    .map(|x| x * 3)
    .filter(|x| x % 2 == 0)
    .take(2)
    .collect();`,
        }}
      />
      <Row gap={8} align="center">
        <Button onClick={() => setStep(Math.min(EVENTS.length, step + 1))} disabled={finished}>
          {step === 0 ? "Call collect() — pull first item" : "Pull next item"}
        </Button>
        <Button variant="secondary" onClick={() => setStep(0)}>
          Reset
        </Button>
        <Text size="small" tone="tertiary">
          step {step} / {EVENTS.length}
        </Text>
      </Row>

      <Grid columns="repeat(5, 1fr)" gap={6}>
        {stages.map((s) => (
          <div key={s} style={{ fontFamily: MONO, fontSize: 11, color: theme.text.tertiary, textAlign: "center" }}>
            {s}
          </div>
        ))}
        {SOURCE.map((x, i) => {
          const ev = shown[i];
          const untouched = i >= EVENTS.length;
          if (!ev) {
            return [
              <div key={`s${i}`}>{cell(String(x), "idle")}</div>,
              <div key={`m${i}`}>{cell(untouched && finished ? "never called" : "·", "idle")}</div>,
              <div key={`f${i}`}>{cell("·", "idle")}</div>,
              <div key={`t${i}`}>{cell("·", "idle")}</div>,
              <div key={`c${i}`}>{cell("·", "idle")}</div>,
            ];
          }
          return [
            <div key={`s${i}`}>{cell(`&${ev.src}`, "on")}</div>,
            <div key={`m${i}`}>{cell(String(ev.mapped), "on")}</div>,
            <div key={`f${i}`}>{cell(ev.pass ? "pass" : "dropped", ev.pass ? "on" : "drop")}</div>,
            <div key={`t${i}`}>{cell(ev.pass ? `${ev.taken} of ${TAKE_N}` : "—", ev.pass ? "on" : "off")}</div>,
            <div key={`c${i}`}>{cell(ev.pass ? `push ${ev.mapped}` : "—", ev.pass ? "on" : "off")}</div>,
          ];
        })}
      </Grid>

      <Callout tone={finished ? "success" : "info"} title={`out = [${collected.join(", ")}]${finished ? "" : " …"}`}>
        {finished ? (
          <Rich text="`take(2)` got its second item and stopped asking for more, so the pipeline ended. Elements 5 and 6 were never read and the map closure never ran for them — iterators are lazy and work one element at a time, not stage by stage." />
        ) : step === 0 ? (
          <Rich text="Building the chain did nothing. Work starts only when a consumer (`collect`) calls `next()` on the outermost adapter, which calls `next()` on the one inside it, and so on." />
        ) : (
          <Rich text="Each pull runs one element through every stage before the next element is touched. `filter` keeps calling `next()` on `map` until something passes." />
        )}
      </Callout>
    </Stack>
  );
}

// =====================================================================
// Visualization 4: closure desugaring
// =====================================================================
type ClosureCase = {
  id: string;
  name: string;
  code: string;
  desugar: string;
  traits: ("Fn" | "FnMut" | "FnOnce")[];
  size: string;
  calls: string;
  note: string;
};

const CLOSURES: ClosureCase[] = [
  {
    id: "none",
    name: "Captures nothing",
    code: "let add = |x: i32| x + 1;\nadd(1); add(2);",
    desugar: "struct Add;                       // zero-sized\nimpl Fn(i32) -> i32 for Add { ... }",
    traits: ["Fn", "FnMut", "FnOnce"],
    size: "0 bytes",
    calls: "any number of times",
    note: "No captures, so it also coerces to a plain function pointer: `let f: fn(i32) -> i32 = add;`.",
  },
  {
    id: "ref",
    name: "Reads a variable",
    code: 'let name = String::from("Ann");\nlet greet = || println!("hi {name}");\ngreet(); greet();\nprintln!("{name}");   // still usable',
    desugar: "struct Greet<'a> {\n    name: &'a String,             // shared borrow\n}\nimpl Fn() for Greet<'_> { ... }",
    traits: ["Fn", "FnMut", "FnOnce"],
    size: "8 bytes (one reference)",
    calls: "any number of times, even concurrently",
    note: "Captured by shared reference. While `greet` is alive, `name` can be read but not mutated or moved.",
  },
  {
    id: "mut",
    name: "Mutates a variable",
    code: "let mut count = 0;\nlet mut inc = || count += 1;\ninc(); inc();\nprintln!(\"{count}\");   // 2",
    desugar: "struct Inc<'a> {\n    count: &'a mut i32,           // exclusive borrow\n}\nimpl FnMut() for Inc<'_> { ... }",
    traits: ["FnMut", "FnOnce"],
    size: "8 bytes (one &mut)",
    calls: "many times, but needs `let mut` and exclusive access",
    note: "Captured by mutable reference. Calling it needs `&mut self`, so the closure binding must be `mut`, and nothing else may touch `count` until the closure's last use.",
  },
  {
    id: "once",
    name: "Consumes a value",
    code: 'let s = String::from("x");\nlet consume = move || drop(s);\nconsume();\n// consume();   // error[E0382]',
    desugar: "struct Consume {\n    s: String,                    // owned\n}\nimpl FnOnce() for Consume { ... }   // takes self by value",
    traits: ["FnOnce"],
    size: "24 bytes (a whole String)",
    calls: "exactly once",
    note: "The body moves `s` out (into `drop`), so calling the closure consumes it. Only `FnOnce` is implemented.",
  },
  {
    id: "move",
    name: "move, but only reads",
    code: "let v = vec![1, 2, 3];\nlet len = move || v.len();\nlen(); len();\nstd::thread::spawn(len);   // 'static: owns v",
    desugar: "struct Len {\n    v: Vec<i32>,                  // owned because of move\n}\nimpl Fn() -> usize for Len { ... }",
    traits: ["Fn", "FnMut", "FnOnce"],
    size: "24 bytes (a whole Vec)",
    calls: "any number of times",
    note: "`move` decides HOW variables are captured (by value). The body only reads `v`, so it's still `Fn`. Owning its data makes it `'static`, which `thread::spawn` requires.",
  },
];

function ClosureViz() {
  const theme = useHostTheme();
  const [id, setId] = useCanvasState<string>("closure-id", "ref");
  const C = CLOSURES.find((c) => c.id === id) ?? CLOSURES[0];
  const all: ("Fn" | "FnMut" | "FnOnce")[] = ["Fn", "FnMut", "FnOnce"];

  return (
    <Stack gap={14}>
      <Row gap={6} wrap>
        {CLOSURES.map((c) => (
          <Pill key={c.id} active={c.id === C.id} onClick={() => setId(c.id)}>
            {c.name}
          </Pill>
        ))}
      </Row>
      <Grid columns={2} gap={10}>
        <CodeBlock block={{ file: "you write", code: C.code }} />
        <CodeBlock block={{ file: "compiler generates (roughly)", code: C.desugar }} />
      </Grid>
      <Row gap={28} wrap align="start">
        <Stack gap={6}>
          <Text size="small" tone="tertiary">Implements</Text>
          <Row gap={6}>
            {all.map((t) => {
              const on = C.traits.includes(t);
              return (
                <span
                  key={t}
                  style={{
                    fontFamily: MONO,
                    fontSize: 12,
                    padding: "4px 10px",
                    borderRadius: 4,
                    background: on ? theme.accent.primary : "transparent",
                    color: on ? theme.text.onAccent : theme.text.quaternary,
                    border: on ? "1px solid transparent" : `1px dashed ${theme.stroke.secondary}`,
                    textDecoration: on ? "none" : "line-through",
                  }}
                >
                  {t}
                </span>
              );
            })}
          </Row>
        </Stack>
        <Stack gap={6}>
          <Text size="small" tone="tertiary">size_of_val</Text>
          <span style={{ fontFamily: MONO, fontSize: 13 }}>{C.size}</span>
        </Stack>
        <Stack gap={6}>
          <Text size="small" tone="tertiary">Can be called</Text>
          <Text size="small">
            <Rich text={C.calls} />
          </Text>
        </Stack>
      </Row>
      <Callout tone="info">
        <Rich text={C.note} />
      </Callout>
    </Stack>
  );
}

// =====================================================================
// Page
// =====================================================================
const VIZ = [
  { id: "mem", name: "Memory layout", desc: "Where String, &str, Vec, slices, and Box<str> actually point." },
  { id: "utf8", name: "UTF-8 & grapheme clusters", desc: "Bytes vs chars vs user-visible characters, and which slices panic." },
  { id: "iter", name: "Lazy iterator pipeline", desc: "Step through a chain one next() call at a time." },
  { id: "closure", name: "Closure desugaring", desc: "The struct the compiler generates and which Fn traits it gets." },
];

const INTRO =
  "From beginner to expert. These four topics are one story: owned data (`String`, `Vec`) is viewed through slices (`&str`, `&[T]`), walked with iterators, and transformed with closures.";
const MENTAL_MODEL =
  "`String` / `Vec` is the book you own. `&str` / `&[T]` is a sticky note saying 'pages 3 to 7' — cheap to make, useless once the book is gone. An iterator is a reader turning one page at a time, only when asked. A closure is a little instruction card that may carry its own notes (captures).";

export default function TextSlicesIteratorsClosuresGuide() {
  const theme = useHostTheme();
  const [level, setLevel] = useCanvasState<string>("level", "Beginner");
  const [subject, setSubject] = useCanvasState<string>("subject", "All");
  const [viz, setViz] = useCanvasState<string>("viz", "mem");

  const concepts = [
    { kw: "String / &str", title: "Owned vs borrowed text", desc: "Heap buffer you own vs a (ptr, len) view into UTF-8 bytes." },
    { kw: "&[T]", title: "Slice", desc: "A borrowed window into an array or `Vec`. `&str` is a slice of UTF-8." },
    { kw: "Iterator", title: "Lazy sequence", desc: "One method, `next()`. Adapters build, consumers run." },
    { kw: "|x| ...", title: "Closure", desc: "An anonymous fn plus captured variables. `Fn`, `FnMut`, or `FnOnce`." },
  ];

  const visible = TOPICS.filter(
    (t) => (level === "All" || t.level === level) && (subject === "All" || t.subject === subject),
  );

  const convRows: string[][] = [
    ["&str → String", "`s.to_string()`, `String::from(s)`, `s.to_owned()`, `s.into()`"],
    ["String → &str", "`&s`, `s.as_str()`, `&s[..]`"],
    ["&[T] → Vec<T>", "`s.to_vec()`, `s.into()` (T: Clone)"],
    ["Vec<T> → &[T]", "`&v`, `v.as_slice()`, `&v[..]`"],
    ["String → Vec<u8>", "`s.into_bytes()`"],
    ["Vec<u8> → String", "`String::from_utf8(v)?`, `String::from_utf8_lossy(&v)`"],
    ["&str → &[u8]", "`s.as_bytes()`"],
    ["iterator → String", "`chars.collect::<String>()`, `parts.join(\",\")`"],
    ["char → String", "`c.to_string()`, `String::from(c)`"],
    ["String → Box<str>", "`s.into_boxed_str()`"],
  ];

  const iterRows: string[][] = [
    ["map / filter / filter_map", "Transform, keep some, or both at once"],
    ["enumerate / zip / chain", "Add index, pair with another, append another"],
    ["take / skip / take_while / skip_while", "Limit or skip by count or predicate"],
    ["flat_map / flatten", "Expand each item into many"],
    ["rev / step_by / peekable / cloned / copied", "Reorder, stride, look ahead, deref items"],
    ["collect / count / sum / product", "Consumers: build or reduce"],
    ["fold / reduce / try_fold", "General accumulation"],
    ["any / all / find / position / max_by_key", "Search consumers (short-circuit)"],
  ];

  const errRows: string[][] = [
    ["E0277", "`str` / `String` cannot be indexed by `{integer}`", "Use `chars().nth(i)` or byte slicing on char boundaries"],
    ["panic", "byte index N is not a char boundary", "Use `char_indices()` offsets or `s.get(a..b)`"],
    ["E0308", "expected `&str`, found `String`", "Borrow with `&s`; or call `.to_string()` the other way"],
    ["E0382", "use of moved value (after `+` or `move` closure)", "Use `&` / `clone()` / `format!`"],
    ["E0499 / E0502", "Two borrows of the same slice", "`split_at_mut`, finish one borrow first"],
    ["warning", "unused iterator that must be used", "Add a consumer: `collect`, `for_each`, `count`"],
    ["E0282", "type annotations needed for `collect`", "`let v: Vec<_> = ...` or `collect::<Vec<_>>()`"],
    ["E0525", "expected closure that implements `Fn`, but it is `FnOnce`", "Don't move captured values out of the body, or clone inside"],
    ["E0373", "closure may outlive the current function", "Add `move` (and clone what you still need)"],
    ["E0596", "cannot borrow closure as mutable", "Declare it `let mut f = || ...` for `FnMut`"],
  ];

  return (
    <Stack gap={28} style={{ padding: 4, maxWidth: 1100 }}>
      <Stack gap={8}>
        <H1>Rust text, slices, iterators & closures</H1>
        <Text tone="secondary">
          <Rich text={INTRO} />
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

      <Callout tone="info" title="Mental model: a book and bookmarks">
        <Rich text={MENTAL_MODEL} />
      </Callout>

      <Card>
        <CardHeader trailing={<Text size="small" tone="tertiary">{VIZ.find((v) => v.id === viz)?.desc}</Text>}>
          Interactive visualizations
        </CardHeader>
        <CardBody>
          <Stack gap={16}>
            <Row gap={6} wrap>
              {VIZ.map((v) => (
                <Pill key={v.id} active={v.id === viz} onClick={() => setViz(v.id)}>
                  {v.name}
                </Pill>
              ))}
            </Row>
            <Divider />
            {viz === "mem" && <MemoryLayoutViz />}
            {viz === "utf8" && <Utf8Viz />}
            {viz === "iter" && <IteratorViz />}
            {viz === "closure" && <ClosureViz />}
          </Stack>
        </CardBody>
      </Card>

      <Stack gap={14}>
        <Row justify="space-between" align="center" wrap>
          <H2 style={{ margin: 0 }}>Learning path</H2>
          <Row gap={6} wrap>
            {["All", ...LEVELS].map((l) => (
              <Pill key={l} active={level === l} onClick={() => setLevel(l)}>
                {l === "All" ? "All levels" : l}
              </Pill>
            ))}
          </Row>
        </Row>
        <Row gap={6} wrap>
          <Text size="small" tone="tertiary" style={{ marginRight: 4 }}>
            Subject:
          </Text>
          {["All", ...SUBJECTS].map((s) => (
            <Pill key={s} size="sm" active={subject === s} onClick={() => setSubject(s)}>
              {s === "All" ? "All" : `${s} · ${TOPICS.filter((t) => t.subject === s).length}`}
            </Pill>
          ))}
        </Row>
        <Divider />
        {LEVELS.filter((l) => visible.some((t) => t.level === l)).map((l) => (
          <Stack key={l} gap={26}>
            {level === "All" && (
              <Text weight="semibold" tone="tertiary" size="small" style={{ textTransform: "uppercase", letterSpacing: 1 }}>
                {l}
              </Text>
            )}
            {visible
              .filter((t) => t.level === l)
              .map((t) => (
                <TopicView key={t.id} topic={t} index={TOPICS.indexOf(t)} />
              ))}
          </Stack>
        ))}
        {visible.length === 0 && (
          <Text tone="secondary">
            Nothing at this level for that subject — pick another level or subject.
          </Text>
        )}
      </Stack>

      <Divider />

      <H2 style={{ margin: 0 }}>Cheat sheets</H2>
      <Grid columns={2} gap={20}>
        <Stack gap={8}>
          <H3 style={{ margin: 0 }}>Conversions</H3>
          <Table
            headers={["From → to", "How"]}
            rows={convRows.map(([a, b]) => [
              <Code key="a">{a}</Code>,
              <Text key="b" size="small">
                <Rich text={b} />
              </Text>,
            ])}
          />
        </Stack>
        <Stack gap={8}>
          <H3 style={{ margin: 0 }}>Iterator methods</H3>
          <Table
            headers={["Methods", "Purpose"]}
            rows={iterRows.map(([a, b]) => [<Code key="a">{a}</Code>, b])}
          />
        </Stack>
      </Grid>

      <Grid columns={2} gap={20}>
        <Stack gap={8}>
          <H3 style={{ margin: 0 }}>Closure traits</H3>
          <Table
            headers={["Trait", "Body does", "Call takes", "Callable"]}
            rows={[
              [<Code key="1">Fn</Code>, "only reads captures", "&self", "many times"],
              [<Code key="2">FnMut</Code>, "mutates captures", "&mut self", "many times, exclusively"],
              [<Code key="3">FnOnce</Code>, "moves captures out", "self", "once"],
            ]}
          />
        </Stack>
        <Stack gap={8}>
          <H3 style={{ margin: 0 }}>Measuring text</H3>
          <Table
            headers={["Question", "Use"]}
            rows={[
              ["Bytes in memory", <Code key="1">s.len()</Code>],
              ["Unicode scalars", <Code key="2">s.chars().count()</Code>],
              ["User-visible characters", <Code key="3">s.graphemes(true).count()</Code>],
              ["Safe byte offsets", <Code key="4">s.char_indices()</Code>],
              ["Is it ASCII?", <Code key="5">s.is_ascii()</Code>],
            ]}
          />
        </Stack>
      </Grid>

      <Stack gap={8}>
        <H3 style={{ margin: 0 }}>Errors and panics you will meet</H3>
        <Table
          headers={["Code", "Message", "Typical fix"]}
          rows={errRows.map(([code, msg, fix]) => [
            <Code key="c">{code}</Code>,
            <Text key="m" size="small">
              <Rich text={msg} />
            </Text>,
            <Text key="f" size="small">
              <Rich text={fix} />
            </Text>,
          ])}
        />
      </Stack>
    </Stack>
  );
}
